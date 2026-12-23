// DominoX Offline — server Cloudflare Worker + D1
// Pengganti server Supabase lama. Alamat & bentuk permintaan sama dengan Supabase,
// jadi aplikasi cukup mengganti alamat server:
//   POST /rest/v1/rpc/<nama_fungsi>   body JSON berisi parameter p_...
//   POST /functions/v1/dx-theme-ai     gambar hiasan tema (butuh secret GEMINI_API_KEY)
// Binding wajib: D1 dengan nama DB. Tabel dibuat otomatis saat permintaan pertama.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-dxo-sesi",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const err = (message, status = 400) => json({ message }, status);
const ROOM = /^DX[A-Z2-9]{10}$/, CODE = /^[A-Z0-9]{4,16}$/, KEY = /^[A-Za-z0-9]{8,64}$/;
const MAX = 2_000_000; // batas ukuran data per permintaan (byte)

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS rooms (room TEXT PRIMARY KEY, admin TEXT, tid TEXT, name TEXT, snap TEXT, snap_event INTEGER DEFAULT 0, created INTEGER, updated INTEGER)",
  "CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, room TEXT NOT NULL, dev TEXT, payload TEXT NOT NULL, at INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS events_room_id ON events (room, id)",
  "CREATE TABLE IF NOT EXISTS pubs (code TEXT PRIMARY KEY, admin TEXT NOT NULL, name TEXT, data TEXT, at INTEGER, closed INTEGER DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT, pic TEXT, exp INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS reqs (room TEXT NOT NULL, email TEXT NOT NULL, name TEXT, role TEXT, note TEXT, status TEXT NOT NULL, at INTEGER, decided_at INTEGER, decided_role TEXT, PRIMARY KEY (room, email))",
  "CREATE TABLE IF NOT EXISTS team (room TEXT NOT NULL, email TEXT NOT NULL, role TEXT NOT NULL, z INTEGER, tbl TEXT, grp TEXT, name TEXT, at INTEGER, PRIMARY KEY (room, email))",
];
let ready = false;
async function init(db) {
  if (ready) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  for (const a of ["ALTER TABLE rooms ADD COLUMN owner TEXT", "ALTER TABLE events ADD COLUMN who TEXT",
    "ALTER TABLE rooms ADD COLUMN acct TEXT", "CREATE INDEX IF NOT EXISTS rooms_acct ON rooms (acct)", "CREATE INDEX IF NOT EXISTS rooms_owner ON rooms (owner)", "CREATE INDEX IF NOT EXISTS team_email ON team (email)",
    "ALTER TABLE rooms ADD COLUMN deleted INTEGER", "ALTER TABLE pubs ADD COLUMN room TEXT", "ALTER TABLE pubs ADD COLUMN ev INTEGER DEFAULT 0", "ALTER TABLE pubs ADD COLUMN listed INTEGER", "ALTER TABLE pubs ADD COLUMN info TEXT", "ALTER TABLE pubs ADD COLUMN lat INTEGER", "CREATE INDEX IF NOT EXISTS pubs_room ON pubs (room)"]) {
    try { await db.prepare(a).run(); } catch (e) { /* kolom sudah ada */ }
  }
  ready = true;
}
const now = () => Date.now();
const str = (v, n) => String(v ?? "").slice(0, n);

// ---- Tim Panitia (login Google) ----
const ROLES = ["admin", "zona", "skor", "peserta", "wasit", "tv"];
const EMAIL = /^[^@\s]{1,64}@[^@\s]{1,190}\.[a-z]{2,}$/i;
const arr = (v) => (Array.isArray(v) ? v.slice(0, 300).map((x) => String(x).slice(0, 20)) : []);
async function roomOf(db, room) { return await db.prepare("SELECT room,admin,owner,acct,deleted,snap_event FROM rooms WHERE room=?").bind(room).first(); }
async function memberOf(db, room, email) { return email ? await db.prepare("SELECT * FROM team WHERE room=? AND email=?").bind(room, email).first() : null; }
const TRASH = 30 * 864e5; // turnamen yang dihapus bisa dipulihkan selama 30 hari
const GONE = "Turnamen ini sudah dihapus oleh Super Admin.";
// Hak akses akun di ruang: { e } bila ditolak, atau { r, role, m }. role null = ruang lama tanpa Tim Panitia (terbuka dengan kode).
async function access(db, room, S, write) {
  const r = await roomOf(db, room);
  if (r && r.deleted) return { e: err(GONE, 410) };
  if (!r || !r.owner) return { r, role: null };
  if (!S) return { e: err("Turnamen ini dilindungi Tim Panitia: masuk dengan akun Google dulu.", 401) };
  if (S.email === r.owner) return { r, role: "owner" };
  const m = await memberOf(db, room, S.email);
  if (!m) return { e: err("Akun " + S.email + " belum terdaftar di Tim Panitia turnamen ini.", 403) };
  if (write && m.role === "tv") return { e: err("Akun " + S.email + " hanya untuk layar TV (lihat saja).", 403) };
  return { r, role: m.role, m };
}
const BOSS = { owner: 1, admin: 1 };

// ---- Batas wewenang peran (skor, wasit, peserta, zona) pada kiriman perubahan ----
// Aturannya sama dengan aplikasi (OP_ALLOW/audClassM/audClassP di index.html). Bagian yang tidak berwenang DIBUANG
// atau dibuat netral (dianggap "tidak berubah" oleh HP penerima); jenisnya dilaporkan lewat `cut`.
// h32 & kfRh harus menghasilkan nilai yang sama dengan di aplikasi.
function h32(x) { let h = 0x811c9dc5; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + "." + x.length; }
const RES = ["st", "sa", "sb", "w", "sets", "aggA", "aggB", "agg", "ta", "pa", "pb"];
const rh = (m) => h32(JSON.stringify(RES.map((f) => (m && m[f] != null ? m[f] : null))));
const RESULT = new Set(["st", "sa", "sb", "w", "sets", "aggA", "aggB", "agg", "ta"]);
const FIXED = new Set(["round", "no", "a", "b", "group", "a0", "b0", "set", "r", "i", "stage", "zone"]);
const PAY = new Set(["paid", "payM", "paidAt", "paidAmt", "fee", "payNote"]);
const ZONE_T = /^(name|org|date|venue|format|cycle|pts|tables|zones|zg|zname|znames|groups|qual|pub|bank|accNo|accName|feeAmt|expenses|sponsors|flyer|theme|crit|orado)$/;
const when = (m) => Math.max(Number(m.at) || 0, Number(m.calledAt) || 0, m.lv ? Number(m.lv.at) || 0 : 0);
const obj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const diffF = (a, b) => Object.keys({ ...a, ...b }).filter((f) => JSON.stringify(a[f]) !== JSON.stringify(b[f]));
const koAll = (K) => { const a = []; if (obj(K) && Array.isArray(K.rounds)) { K.rounds.forEach((r) => Array.isArray(r) && r.forEach((m) => obj(m) && a.push(m))); if (obj(K.third)) a.push(K.third); } return a; };

// Isi terbaru di server untuk id tertentu (partai atau peserta): salinan + semua perubahan sesudahnya.
async function current(db, room, snapEv, ids, kind) {
  const out = {}; if (!ids.length) return out;
  const L = JSON.stringify(ids), inEv = kind === "p" ? "(j.path LIKE '$.p[%')" : "(j.path LIKE '$.m[%' OR j.path LIKE '$.k.%')",
    inSn = kind === "p" ? "(j.path LIKE '$.parts[%')" : "(j.path LIKE '$.matches[%' OR j.path LIKE '$.ko%')";
  const [a, b] = await db.batch([
    db.prepare("SELECT j.atom id,json_extract(r.snap,j.path) v FROM rooms r,json_tree(r.snap) j WHERE r.room=? AND r.snap IS NOT NULL AND j.key='id' AND j.atom IN (SELECT value FROM json_each(?)) AND " + inSn).bind(room, L),
    db.prepare("SELECT j.atom id,json_extract(e.payload,j.path) v," + (kind === "p" ? "json_extract(e.payload,'$.pb.\"'||j.atom||'\"')" : "CASE WHEN j.path LIKE '$.m[%' THEN json_extract(e.payload,'$.mb.\"'||j.atom||'\"') ELSE json_extract(e.payload,'$.kb.\"'||j.atom||'\"') END") +
      " base FROM events e,json_tree(e.payload) j WHERE e.room=? AND e.id>? AND j.key='id' AND j.atom IN (SELECT value FROM json_each(?)) AND " + inEv + " ORDER BY e.id").bind(room, snapEv || 0, L),
  ]);
  for (const x of a.results) out[x.id] = JSON.parse(x.v);
  for (const x of b.results) { const v = JSON.parse(x.v); if (out[x.id] && x.base != null && x.base === (kind === "p" ? h32(x.v) : rh(v)) && (kind === "p" || rh(out[x.id]) !== x.base)) continue;
    if (kind !== "p" && out[x.id] && rh(v) === rh(out[x.id]) && when(v) < when(out[x.id])) continue; out[x.id] = v; }
  return out;
}
async function latestT(db, room, snapEv, evPath, snPath) {
  const e = await db.prepare("SELECT json_extract(payload,?1) v FROM events WHERE room=?2 AND id>?3 AND json_extract(payload,'$.lim') IS NULL AND json_extract(payload,?1) IS NOT NULL ORDER BY id DESC LIMIT 1").bind(evPath, room, snapEv || 0).first();
  if (e) return JSON.parse(e.v);
  const r = await db.prepare("SELECT json_extract(snap,?) v FROM rooms WHERE room=?").bind(snPath, room).first();
  return r && r.v != null ? JSON.parse(r.v) : null;
}
async function latestK(db, room, snapEv, key) {
  const z = key.match(/^K:kos:(\d+)$/), p = '$.k."' + key + '"';
  const e = await db.prepare("SELECT json_extract(payload,?1) v,json_type(payload,?1) y FROM events WHERE room=?2 AND id>?3 AND json_type(payload,?1) IS NOT NULL ORDER BY id DESC LIMIT 1").bind(p, room, snapEv || 0).first();
  if (e) return e.v == null ? null : JSON.parse(e.v);
  const r = await db.prepare("SELECT json_extract(snap,?) v FROM rooms WHERE room=?").bind(z ? "$.kos[" + z[1] + "]" : "$." + key.slice(2), room).first();
  return r && r.v != null ? JSON.parse(r.v) : null;
}
async function limitTo(db, room, snapEv, role, mem, pl) {
  const cut = new Set(), bad = (x) => { cut.add(x); return false; };
  if (!obj(pl)) return { pl: { v: 1 }, cut: [] };
  const zona = role === "zona", tables = JSON.parse(mem.tbl || "[]").map(Number), groups = JSON.parse(mem.grp || "[]").map(String);
  let zg = null; if (zona) { const g = await latestT(db, room, snapEv, "$.t.zg", "$.zg"); zg = (x) => obj(g) && g[x] != null && Number(g[x]) === Number(mem.z); }
  const inScope = (m) => (!tables.length && !groups.length) || (m && ((m.tb != null && tables.includes(Number(m.tb))) || (m.group && groups.includes(String(m.group)))));
  // base = isi hasil yang terakhir dilihat pengirim; berbeda dengan server = diisi bersamaan → tetap diteruskan, HP lain menampilkan konflik
  const mayMatch = (cur, m, base) => {
    if (!cur) return bad("jadwal");
    const F = diffF(cur, m); if (!F.length) return true;
    if (zona) return (zg(cur.group) && zg(m.group)) || bad("partai di luar zona");
    if (F.every((f) => f === "lv" || f === "timeUp")) return true;
    if (role === "peserta") return bad("hasil atau meja pertandingan");
    if (F.some((f) => FIXED.has(f))) return bad("jadwal");
    if (!inScope(cur) && !inScope(m)) return bad("partai di luar penugasan");
    if (role === "wasit") {
      const done = cur.st && cur.st !== "pending", raced = base != null && base !== rh(cur);
      if (F.some((f) => RESULT.has(f))) return !done || raced || bad("koreksi skor");
      if (!(F.includes("live") && m.live && !cur.live)) return bad("pindah meja");
    }
    return true;
  };
  pl = { ...pl, lim: role };
  delete pl.mi; // susunan jadwal hanya dari Super Admin / Admin
  if (role !== "peserta") delete pl.w;
  if (Array.isArray(pl.m)) {
    const L = pl.m.filter((m) => obj(m) && typeof m.id === "string"), C = await current(db, room, snapEv, L.map((m) => m.id), "m"), mb = obj(pl.mb) ? pl.mb : {};
    pl.m = L.filter((m) => mayMatch(C[m.id], m, mb[m.id])); if (!pl.m.length) delete pl.m;
  }
  if (obj(pl.k)) {
    const K = {}, kb = obj(pl.kb) ? { ...pl.kb } : {};
    for (const key of Object.keys(pl.k).slice(0, 40)) {
      if (!/^K:(ko|kop|kos:\d{1,2})$/.test(key)) continue;
      const v = pl.k[key];
      if (zona && key === "K:kos:" + mem.z) { K[key] = v; continue; }
      const cur = await latestK(db, room, snapEv, key);
      if (!cur && !v) continue;
      const A = koAll(cur), N = koAll(v), by = {}; A.forEach((m) => { by[m.id] = m; });
      if (!cur || !v || A.length !== N.length || !N.every((m) => by[m.id])) { bad("bagan"); continue; }
      const cand = N.filter((m) => diffF(by[m.id], m).length), C = await current(db, room, snapEv, cand.map((m) => m.id), "m"), rep = {};
      for (const m of cand) {
        const c = C[m.id] || by[m.id];
        if (zona ? !diffF(c, m).length || bad("bagan di luar zona") : mayMatch(c, m, kb[m.id])) continue;
        rep[m.id] = c; kb[m.id] = rh(c);
      }
      const sw = (m) => (m && rep[m.id]) || m;
      K[key] = { ...cur, rounds: v.rounds.map((r) => r.map(sw)) }; if (v.third) K[key].third = sw(v.third);
    }
    if (Object.keys(K).length) { pl.k = K; pl.kb = kb; } else { delete pl.k; delete pl.kb; }
  }
  if (Array.isArray(pl.p)) {
    if (role !== "peserta" && !zona) { const b = obj(pl.pb) ? pl.pb : {}; if (pl.pb && pl.p.some((x) => obj(x) && b[x.id] !== h32(JSON.stringify(x)))) bad("data peserta"); delete pl.p; delete pl.pb; }
    else {
      const pb = obj(pl.pb) ? { ...pl.pb } : {}, L = pl.p.filter((x) => obj(x) && typeof x.id === "string"), ch = L.filter((x) => pb[x.id] !== h32(JSON.stringify(x)));
      const C = await current(db, room, snapEv, ch.map((x) => x.id), "p"), drop = new Set(), rep = {};
      for (const x of ch) {
        const c = C[x.id];
        if (!c) { if (zona) { drop.add(x.id); bad("tambah peserta"); } continue; }
        const F = diffF(c, x); if (!F.length) continue;
        const ok = zona ? zg(c.group) && zg(x.group) || bad("peserta di luar zona")
          : F.includes("dq") ? bad("diskualifikasi peserta") : F.every((f) => f === "group" || f === "zone") ? bad("grup peserta") : true;
        if (!ok) { rep[x.id] = c; pb[x.id] = h32(JSON.stringify(c)); }
      }
      pl.p = L.filter((x) => !drop.has(x.id)).map((x) => rep[x.id] || x);
      const seen = new Set(L.map((x) => x.id));
      for (const id of Object.keys(pb)) if (!seen.has(id)) { delete pb[id]; bad("hapus peserta"); }
      pl.pb = pb;
    }
  }
  if (obj(pl.t)) {
    const keys = Array.isArray(pl.tc) ? pl.tc.map(String) : Object.keys(pl.t);
    pl.tc = zona ? keys.filter((k) => !ZONE_T.test(k)) : [];
    if (!zona) {
      const dn = role !== "peserta", vd = obj(pl.t.violDel) ? pl.t.violDel : {};
      pl.t = { ...pl.t, viol: dn && Array.isArray(pl.t.viol) ? pl.t.viol.filter((v) => obj(v) && v.sanksi === "denda") : [], violDel: dn ? Object.fromEntries(Object.entries(vd).filter(([, x]) => obj(x) && x.s === "denda")) : {} };
    }
  }
  return { pl, cut: [...cut] };
}
const mask = (e) => { const [u, d] = String(e || "").split("@"); return u ? u.slice(0, Math.min(4, u.length)) + "…@" + (d || "") : ""; };
async function reqOf(db, room, email) { return email ? await db.prepare("SELECT role,note,name,status,at,decided_at,decided_role FROM reqs WHERE room=? AND email=?").bind(room, email).first() : null; }
function meOf(r, S, m) {
  if (!r || !r.owner) return { owned: false, email: S ? S.email : null, acct: !!(r && S && r.acct === S.email) };
  const o = { owned: true, owner: r.owner, email: S ? S.email : null, role: null };
  if (S && S.email === r.owner) o.role = "owner";
  else if (m) { o.role = m.role; o.z = m.z; o.tables = JSON.parse(m.tbl || "[]"); o.groups = JSON.parse(m.grp || "[]"); o.name = m.name || ""; }
  return o;
}

// Siapa boleh mengubah link publik ex. Hasil { room } = ruang yang ditautkan ke link (null bila tidak ada), atau { e }.
async function pubMay(db, ex, admin, room, S) {
  const key = KEY.test(admin), own = !!ex && key && ex.admin === admin;
  const at = ex && ex.room ? ex.room : ROOM.test(room) ? room : null;
  if (at) {
    const g = await access(db, at, S, true);
    // Tanpa kunci: harus Super Admin / Admin, dan link-nya memang sudah ditautkan ke ruang itu oleh pemegang kunci (atau link baru).
    if (g.role && BOSS[g.role] && (!ex || ex.room || own)) return { room: at };
    if (g.e && g.e.status === 410) return g;
    // Link yang sudah ditautkan ke turnamen ber-Tim Panitia mengikuti peran, bukan lagi kunci di HP (akun yang dikeluarkan tidak bisa mengubahnya).
    if ((own && !(ex.room && (g.e || g.role))) || (!ex && key)) return { room: ex ? ex.room : null };
    return { e: err("Hanya Super Admin atau Admin turnamen yang bisa mengubah link ini.", 403) };
  }
  return own || (!ex && key) ? { room: null } : { e: err(ex ? "Bukan pemilik link ini." : "Kode link tidak valid.", ex ? 403 : 400) };
}

// Ringkasan untuk daftar: s 0 belum mulai · 1 berjalan · 2 selesai; d tanggal, v tempat, o penyelenggara, n pasangan, lv sedang main, dn/tt partai, ch juara
function pubInfo(o) {
  if (!obj(o)) return null;
  const num = (v, m) => Math.max(0, Math.min(m, Number(v) | 0));
  return JSON.stringify({ s: num(o.s, 2), d: str(o.d, 40), v: str(o.v, 80), o: str(o.o, 80), n: num(o.n, 9999), lv: num(o.lv, 9999), dn: num(o.dn, 99999), tt: num(o.tt, 99999), ch: str(o.ch, 100) });
}

const RPC = {
  // HP admin membuat ruang sinkron. Ruang yang sudah ada hanya bisa ditimpa oleh admin yang sama.
  // Bila sudah masuk Google, turnamen dicatat sebagai milik akun itu (acct) — hanya untuk daftar akun, tidak mengunci akses.
  async dxo_room_create(db, p, S) {
    const room = str(p.p_room, 20), admin = str(p.p_admin, 80);
    if (!ROOM.test(room) || !KEY.test(admin)) return err("Kode ruang tidak valid.");
    const ex = await db.prepare("SELECT admin,owner,deleted FROM rooms WHERE room=?").bind(room).first();
    if (ex && ex.deleted) return err(GONE, 410);
    if (ex && ((ex.admin && ex.admin !== admin) || ex.owner)) return err("Kode ruang sudah dipakai.", 409);
    const snap = JSON.stringify(p.p_snap ?? null);
    if (snap.length > MAX) return err("Data terlalu besar.", 413);
    await db.prepare("INSERT INTO rooms (room,admin,tid,name,snap,snap_event,created,updated,acct) VALUES (?,?,?,?,?,0,?,?,?) ON CONFLICT(room) DO UPDATE SET acct=COALESCE(rooms.acct,excluded.acct),admin=excluded.admin,tid=excluded.tid,name=excluded.name,snap=excluded.snap,updated=excluded.updated")
      .bind(room, admin, str(p.p_tid, 80), str(p.p_name, 200), snap, now(), now(), S ? S.email : null).run();
    return json(null);
  },
  // HP yang bergabung mengambil salinan turnamen + nomor kejadian terakhir di salinan itu.
  async dxo_room_get(db, p, S) {
    const room = str(p.p_room, 20);
    if (!ROOM.test(room)) return json([]);
    const g = await access(db, room, S, false); if (g.e) return g.e;
    const r = await db.prepare("SELECT room,name,tid,snap,snap_event FROM rooms WHERE room=?").bind(room).first();
    if (!r || !r.snap) return json([]);
    return json([{ room: r.room, name: r.name, tid: r.tid, snap: JSON.parse(r.snap), snap_event: r.snap_event || 0 }]);
  },
  // Kirim perubahan. Ruang lama (dari server sebelumnya) dibuat otomatis agar sinkron tidak terputus.
  async dxo_push(db, p, S) {
    const room = str(p.p_room, 20);
    if (!ROOM.test(room)) return err("Kode ruang tidak valid.");
    const g = await access(db, room, S, true); if (g.e) return g.e;
    let payload = JSON.stringify(p.p_payload ?? null), cut = [];
    if (payload.length > MAX) return err("Data terlalu besar.", 413);
    if (g.role && !BOSS[g.role]) { const x = await limitTo(db, room, g.r.snap_event, g.role, g.m, p.p_payload); payload = JSON.stringify(x.pl); cut = x.cut; }
    await db.prepare("INSERT INTO rooms (room,created,updated) VALUES (?,?,?) ON CONFLICT(room) DO UPDATE SET updated=excluded.updated").bind(room, now(), now()).run();
    const r = await db.prepare("INSERT INTO events (room,dev,payload,at,who) VALUES (?,?,?,?,?) RETURNING id").bind(room, str(p.p_dev, 80), payload, now(), S ? S.email : null).first();
    return json(Number(p.p_v) >= 2 ? { id: r.id, cut } : r.id);
  },
  // Tarik perubahan setelah nomor tertentu.
  async dxo_pull(db, p, S) {
    const room = str(p.p_room, 20), after = Math.max(0, Number(p.p_after) || 0), lim = Math.min(500, Math.max(1, Number(p.p_limit) || 300));
    if (!ROOM.test(room)) return json([]);
    const g = await access(db, room, S, false); if (g.e) return g.e;
    const { results } = await db.prepare("SELECT id,dev,payload,at FROM events WHERE room=? AND id>? ORDER BY id LIMIT ?").bind(room, after, lim).all();
    return json(results.map((r) => ({ id: r.id, dev: r.dev, payload: JSON.parse(r.payload), at: new Date(r.at).toISOString() })));
  },
  // Salinan berkala (untuk HP yang baru bergabung). Boleh dikirim HP pembuat (kunci admin), akun pemilik turnamen,
  // atau anggota Tim Panitia berperan Admin — supaya salinan tetap baru walau HP pembuat hilang.
  async dxo_snap(db, p, S) {
    const room = str(p.p_room, 20), admin = str(p.p_admin, 80), ev = Math.max(0, Number(p.p_event) || 0);
    if (!ROOM.test(room)) return err("Data tidak valid.");
    const g = await access(db, room, S, true); if (g.e) return g.e;
    const snap = JSON.stringify(p.p_snap ?? null);
    if (snap === "null") return err("Data tidak valid.");
    if (snap.length > MAX) return err("Data terlalu besar.", 413);
    const ex = g.r, key = KEY.test(admin);
    const ok = g.role ? !!BOSS[g.role] : (key && (!ex || !ex.admin || ex.admin === admin)) || !!(ex && S && ex.acct === S.email);
    if (!ok) return err("Bukan admin ruang ini.", 403);
    const s = p.p_snap;
    // Salinan yang lebih lama tidak boleh menimpa salinan yang lebih baru.
    await db.prepare("INSERT INTO rooms (room,admin,tid,name,snap,snap_event,created,updated) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(room) DO UPDATE SET admin=COALESCE(rooms.admin,excluded.admin),tid=excluded.tid,name=excluded.name,snap=excluded.snap,snap_event=excluded.snap_event,updated=excluded.updated WHERE excluded.snap_event>=COALESCE(rooms.snap_event,0)")
      .bind(room, key ? admin : null, str(s.id, 80), str(s.name, 200), snap, ev, now(), now()).run();
    return json(null);
  },
  // Daftar turnamen akun ini: miliknya sendiri atau tempat ia terdaftar di Tim Panitia.
  async dxo_my_rooms(db, p, S) {
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    const { results } = await db.prepare("SELECT r.room,r.name,r.tid,r.updated,CASE WHEN r.owner IS NULL THEN 'acct' WHEN r.owner=?1 THEN 'owner' ELSE (SELECT role FROM team t WHERE t.room=r.room AND t.email=?1) END role FROM rooms r WHERE r.snap IS NOT NULL AND r.deleted IS NULL AND (r.owner=?1 OR (r.owner IS NULL AND r.acct=?1) OR (r.owner IS NOT NULL AND r.room IN (SELECT room FROM team WHERE email=?1))) ORDER BY r.updated DESC LIMIT 100").bind(S.email).all();
    return json(results);
  },
  // Hapus turnamen untuk semua HP. Hanya Super Admin (atau pembuat, bila Tim Panitia belum aktif). Bisa dipulihkan 30 hari.
  async dxo_room_del(db, p, S) {
    const room = str(p.p_room, 20);
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    const r = await roomOf(db, room);
    if (!r) return json(null);
    if ((r.owner || r.acct) !== S.email) return err("Hanya Super Admin yang bisa menghapus turnamen untuk semua HP.", 403);
    if (!r.deleted) await db.prepare("UPDATE rooms SET deleted=?,updated=? WHERE room=?").bind(now(), now(), room).run();
    return json(null);
  },
  async dxo_room_restore(db, p, S) {
    const room = str(p.p_room, 20);
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    const r = await db.prepare("SELECT owner,acct,deleted,snap IS NOT NULL ada FROM rooms WHERE room=?").bind(room).first();
    if (!r || (r.owner || r.acct) !== S.email) return err("Hanya Super Admin yang bisa memulihkan turnamen ini.", 403);
    if (!r.ada) return err("Turnamen ini sudah dihapus permanen.", 404);
    await db.prepare("UPDATE rooms SET deleted=NULL,updated=? WHERE room=?").bind(now(), room).run();
    return json(null);
  },
  async dxo_my_trash(db, p, S) {
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    const { results } = await db.prepare("SELECT room,name,tid,deleted FROM rooms WHERE deleted>? AND snap IS NOT NULL AND (owner=?2 OR (owner IS NULL AND acct=?2)) ORDER BY deleted DESC LIMIT 100".replace("deleted>?", "deleted>?1")).bind(now() - TRASH, S.email).all();
    return json(results.map((r) => ({ ...r, until: r.deleted + TRASH })));
  },
  // Turnamen yang sudah tersinkron sebelum login: dicatat ke akun HP pembuatnya. false = sudah milik akun lain.
  async dxo_room_link(db, p, S) {
    const room = str(p.p_room, 20), admin = str(p.p_admin, 80);
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    if (!ROOM.test(room) || !KEY.test(admin)) return err("Data tidak valid.");
    const r = await roomOf(db, room);
    if (!r || r.admin !== admin) return err("Bukan admin ruang ini.", 403);
    if ((r.acct && r.acct !== S.email) || (r.owner && r.owner !== S.email)) return json(false);
    await db.prepare("UPDATE rooms SET acct=? WHERE room=? AND acct IS NULL").bind(S.email, room).run();
    return json(true);
  },
  // Peran akun ini di turnamen (dipakai HP untuk menentukan hak akses).
  async dxo_me(db, p, S) {
    const room = str(p.p_room, 20);
    if (!ROOM.test(room)) return err("Kode ruang tidak valid.");
    const r = await roomOf(db, room);
    if (r && r.deleted) return err(GONE, 410);
    const o = meOf(r, S, S && r && r.owner ? await memberOf(db, room, S.email) : null);
    if (o.role === "owner") o.pending = (await db.prepare("SELECT count(*) n FROM reqs WHERE room=? AND status='pending'").bind(room).first()).n;
    else if (o.owned && S && !o.role) o.req = await reqOf(db, room, S.email);
    return json(o);
  },
  // HP pembuat turnamen (pemegang kunci admin) mengaktifkan Tim Panitia; akunnya menjadi Super Admin.
  async dxo_room_claim(db, p, S) {
    const room = str(p.p_room, 20), admin = str(p.p_admin, 80);
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    if (!ROOM.test(room)) return err("Data tidak valid.");
    const r = await roomOf(db, room);
    if (r && r.deleted) return err(GONE, 410);
    if (!r || !((KEY.test(admin) && r.admin === admin) || (r.acct && r.acct === S.email))) return err("Hanya HP pembuat turnamen (admin utama) yang bisa mengaktifkan Tim Panitia.", 403);
    if (r.owner && r.owner !== S.email) return err("Tim Panitia sudah dimiliki akun lain.", 409);
    await db.prepare("UPDATE rooms SET owner=?,updated=? WHERE room=?").bind(S.email, now(), room).run();
    return json(meOf({ owner: S.email }, S, null));
  },
  // Super Admin menonaktifkan Tim Panitia (turnamen kembali terbuka dengan kode).
  async dxo_room_release(db, p, S) {
    const room = str(p.p_room, 20), r = await roomOf(db, room);
    if (!r || !r.owner) return json(null);
    if (!S || S.email !== r.owner) return err("Hanya Super Admin.", 403);
    await db.prepare("UPDATE rooms SET owner=NULL,updated=? WHERE room=?").bind(now(), room).run();
    return json(null);
  },
  async dxo_team_list(db, p, S) {
    const room = str(p.p_room, 20), r = await roomOf(db, room);
    if (!r || !r.owner) return json([]);
    if (!S || S.email !== r.owner) return err("Hanya Super Admin.", 403);
    const { results } = await db.prepare("SELECT email,role,z,tbl,grp,name,at FROM team WHERE room=? ORDER BY at").bind(room).all();
    return json(results.map((m) => ({ email: m.email, role: m.role, z: m.z, tables: JSON.parse(m.tbl || "[]"), groups: JSON.parse(m.grp || "[]"), name: m.name || "", at: m.at })));
  },
  async dxo_team_set(db, p, S) {
    const room = str(p.p_room, 20), r = await roomOf(db, room);
    if (!r || !r.owner) return err("Tim Panitia belum aktif.");
    if (!S || S.email !== r.owner) return err("Hanya Super Admin.", 403);
    const email = str(p.p_email, 254).trim().toLowerCase(), role = str(p.p_role, 10);
    if (!EMAIL.test(email)) return err("Email tidak valid.");
    if (email === r.owner) return err("Itu akun Super Admin sendiri.");
    if (!ROLES.includes(role)) return err("Peran tidak dikenal.");
    const n = await db.prepare("SELECT count(*) n FROM team WHERE room=?").bind(room).first();
    const ex = await memberOf(db, room, email);
    if (!ex && n.n >= 200) return err("Maksimal 200 anggota.");
    await db.prepare("INSERT INTO team (room,email,role,z,tbl,grp,name,at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(room,email) DO UPDATE SET role=excluded.role,z=excluded.z,tbl=excluded.tbl,grp=excluded.grp,name=excluded.name")
      .bind(room, email, role, p.p_z == null || p.p_z === "" ? null : Number(p.p_z) | 0, JSON.stringify(arr(p.p_tables)), JSON.stringify(arr(p.p_groups)), str(p.p_name, 60), now()).run();
    return json(null);
  },
  async dxo_team_del(db, p, S) {
    const room = str(p.p_room, 20), r = await roomOf(db, room);
    if (!r || !r.owner) return json(null);
    if (!S || S.email !== r.owner) return err("Hanya Super Admin.", 403);
    await db.prepare("DELETE FROM team WHERE room=? AND email=?").bind(room, str(p.p_email, 254).toLowerCase()).run();
    return json(null);
  },
  // ---- Pengajuan akses (akun Google yang belum terdaftar) ----
  async dxo_req_info(db, p, S) {
    const room = str(p.p_room, 20).toUpperCase();
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    if (!ROOM.test(room)) return err("Kode turnamen tidak valid.");
    const r = await db.prepare("SELECT room,name,owner FROM rooms WHERE room=? AND deleted IS NULL").bind(room).first();
    if (!r) return err("Kode turnamen tidak ditemukan.", 404);
    const o = meOf(r, S, r.owner ? await memberOf(db, room, S.email) : null);
    return json({ room, name: r.name || "", owned: !!r.owner, owner: r.owner ? mask(r.owner) : null, role: o.role || null, req: r.owner && !o.role ? await reqOf(db, room, S.email) : null });
  },
  async dxo_req_send(db, p, S) {
    const room = str(p.p_room, 20).toUpperCase(), role = str(p.p_role, 10);
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    const r = await roomOf(db, room);
    if (!r || r.deleted) return err("Kode turnamen tidak ditemukan.", 404);
    if (!r.owner) return err("Turnamen ini belum memakai Tim Panitia. Minta kode gabung langsung ke penyelenggara.", 409);
    if (S.email === r.owner || await memberOf(db, room, S.email)) return err("Akun Anda sudah terdaftar di Tim Panitia.", 409);
    if (!ROLES.includes(role)) return err("Peran tidak dikenal.");
    const n = await db.prepare("SELECT count(*) n FROM reqs WHERE room=? AND status='pending'").bind(room).first();
    const ex = await reqOf(db, room, S.email);
    if ((!ex || ex.status !== "pending") && n.n >= 100) return err("Terlalu banyak pengajuan menunggu di turnamen ini. Hubungi panitia.", 429);
    if (ex && ex.status === "rejected" && now() - (ex.decided_at || 0) < 10 * 60e3) return err("Pengajuan Anda baru saja ditolak. Coba lagi nanti atau hubungi panitia.", 429);
    await db.prepare("INSERT INTO reqs (room,email,name,role,note,status,at) VALUES (?,?,?,?,?,'pending',?) ON CONFLICT(room,email) DO UPDATE SET name=excluded.name,role=excluded.role,note=excluded.note,status='pending',at=excluded.at,decided_at=NULL,decided_role=NULL")
      .bind(room, S.email, str(p.p_name, 60) || S.name || "", role, str(p.p_note, 200), now()).run();
    return json(await reqOf(db, room, S.email));
  },
  async dxo_req_cancel(db, p, S) {
    const room = str(p.p_room, 20).toUpperCase();
    if (!S) return err("Masuk dengan akun Google dulu.", 401);
    await db.prepare("UPDATE reqs SET status='cancelled',decided_at=? WHERE room=? AND email=? AND status='pending'").bind(now(), room, S.email).run();
    return json(null);
  },
  async dxo_req_list(db, p, S) {
    const room = str(p.p_room, 20), r = await roomOf(db, room);
    if (!r || !r.owner) return json([]);
    if (!S || S.email !== r.owner) return err("Hanya Super Admin.", 403);
    const { results } = await db.prepare("SELECT email,name,role,note,at FROM reqs WHERE room=? AND status='pending' ORDER BY at").bind(room).all();
    return json(results);
  },
  async dxo_req_decide(db, p, S) {
    const room = str(p.p_room, 20), r = await roomOf(db, room);
    if (!r || !r.owner) return err("Tim Panitia belum aktif.");
    if (!S || S.email !== r.owner) return err("Hanya Super Admin.", 403);
    const email = str(p.p_email, 254).toLowerCase(), q = await reqOf(db, room, email);
    if (!q || q.status !== "pending") return err("Pengajuan tidak ditemukan atau sudah diputuskan.", 404);
    if (!p.p_ok) { await db.prepare("UPDATE reqs SET status='rejected',decided_at=? WHERE room=? AND email=?").bind(now(), room, email).run(); return json(null); }
    const role = str(p.p_role || q.role, 10);
    if (!ROLES.includes(role)) return err("Peran tidak dikenal.");
    await db.batch([
      db.prepare("INSERT INTO team (room,email,role,z,tbl,grp,name,at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(room,email) DO UPDATE SET role=excluded.role,z=excluded.z,tbl=excluded.tbl,grp=excluded.grp,name=excluded.name")
        .bind(room, email, role, p.p_z == null || p.p_z === "" ? null : Number(p.p_z) | 0, JSON.stringify(arr(p.p_tables)), JSON.stringify(arr(p.p_groups)), q.name || "", now()),
      db.prepare("UPDATE reqs SET status='approved',decided_at=?,decided_role=? WHERE room=? AND email=?").bind(now(), role, room, email),
    ]);
    return json(null);
  },
  // Link publik peserta. Boleh diperbarui HP pembuat link (kunci), atau Super Admin / Admin turnamen dari HP mana pun.
  // p_event = nomor perubahan terakhir yang sudah dimuat HP pengirim: data yang lebih lama tidak menimpa yang lebih baru.
  async dxo_pub_set(db, p, S) {
    const code = str(p.p_code, 20), admin = str(p.p_admin, 80), room = str(p.p_room, 20), ev = Math.max(0, Number(p.p_event) || 0);
    if (!CODE.test(code)) return err("Kode link tidak valid.");
    const data = JSON.stringify(p.p_data ?? null);
    if (data.length > MAX) return err("Data terlalu besar.", 413);
    const ex = await db.prepare("SELECT admin,room,ev,closed,listed,lat FROM pubs WHERE code=?").bind(code).first(), a = await pubMay(db, ex, admin, room, S);
    if (a.e) return a.e;
    // Tampil/tersembunyi/ditutup hanya berubah lewat tombol (p_act). Pembaruan skor rutin tidak pernah mengubahnya: HP yang belum
    // menerima perubahan itu mengikuti jawaban server (lat = waktu server saat tombol terakhir ditekan).
    const act = !!p.p_act || !ex, t = now(), old = !!ex && !ex.closed && !!a.room && ex.room === a.room && ev < (ex.ev || 0);
    if (ex && ex.closed && !act) return json({ on: false, list: !!ex.listed, lat: ex.lat || 0 });
    const listed = act ? (p.p_list ? 1 : 0) : ex.listed, lat = act ? t : ex.lat, st = { on: true, list: !!listed, lat: lat || 0, old };
    if (old) { if (act) await db.prepare("UPDATE pubs SET listed=?,lat=? WHERE code=?").bind(listed, lat, code).run(); return json(st); }
    await db.prepare("INSERT INTO pubs (code,admin,name,data,at,closed,room,ev,listed,info,lat) VALUES (?,?,?,?,?,0,?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET listed=excluded.listed,lat=excluded.lat,info=COALESCE(excluded.info,pubs.info),name=excluded.name,data=excluded.data,at=excluded.at,closed=0,room=COALESCE(excluded.room,pubs.room),ev=excluded.ev")
      .bind(code, ex ? ex.admin : KEY.test(admin) ? admin : rndHex(16), str(p.p_name, 200), data, t, a.room, ev, listed, pubInfo(p.p_info), lat).run();
    return json(st);
  },
  // Daftar turnamen untuk peserta (tanpa login): hanya yang ditampilkan panitia, terhubung ke turnamen ber-Super Admin, dan tidak dihapus.
  // Paling banyak 20 per akun supaya satu akun tidak bisa memenuhi daftar.
  async dxo_pub_list(db) {
    const { results } = await db.prepare("SELECT code,name,info,at FROM (SELECT p.code,p.name,p.info,max(p.at) at,row_number() OVER (PARTITION BY r.owner ORDER BY max(p.at) DESC) n FROM pubs p JOIN rooms r ON r.room=p.room WHERE p.listed=1 AND p.closed=0 AND json_extract(p.info,'$.n')>0 AND r.deleted IS NULL AND r.owner IS NOT NULL GROUP BY p.room) WHERE n<=20 ORDER BY at DESC LIMIT 100").all();
    return json(results.map((r) => ({ code: r.code, name: r.name || "", at: r.at, ...JSON.parse(r.info || "{}") })));
  },
  async dxo_pub_get(db, p) {
    const code = str(p.p_code, 20);
    if (!CODE.test(code)) return json(null);
    const r = await db.prepare("SELECT name,data,at,closed,(SELECT deleted FROM rooms WHERE rooms.room=pubs.room) del FROM pubs WHERE code=?").bind(code).first();
    if (!r) return json(null);
    if (r.closed || r.del) return json({ name: r.name, closed: true, at: r.at });
    if (p.p_at && Number(p.p_at) === r.at) return json({ same: true, at: r.at });
    return json({ name: r.name, data: JSON.parse(r.data), at: r.at, closed: false });
  },
  async dxo_pub_close(db, p, S) {
    const code = str(p.p_code, 20), admin = str(p.p_admin, 80);
    const ex = await db.prepare("SELECT admin,room FROM pubs WHERE code=?").bind(code).first();
    if (!ex) return json(null);
    const a = await pubMay(db, ex, admin, str(p.p_room, 20), S); if (a.e) return a.e;
    await db.prepare("UPDATE pubs SET closed=1,data=NULL,at=?1,lat=?1 WHERE code=?2").bind(now(), code).run();
    return json({ on: false, lat: (await db.prepare("SELECT lat FROM pubs WHERE code=?").bind(code).first()).lat });
  },
};

// ---- Login Google ----
async function sessOf(db, req) {
  const t = req.headers.get("x-dxo-sesi");
  if (!t || !/^[a-f0-9]{48}$/.test(t)) return null;
  const s = await db.prepare("SELECT email,name,exp FROM sessions WHERE token=?").bind(t).first();
  return s && s.exp > now() ? s : null;
}
const rndHex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
async function authGoogle(req, env) {
  let b; try { b = await req.json(); } catch { return err("Data tidak valid."); }
  const cred = String(b && b.credential || "");
  let email = "", name = "", pic = "";
  if (env.TEST_GOOGLE === "1" && cred.startsWith("uji:")) { email = cred.slice(4); name = email.split("@")[0]; }
  else {
    if (!env.GOOGLE_CLIENT_ID) return err("Login Google belum disiapkan di server (GOOGLE_CLIENT_ID).", 503);
    if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(cred)) return err("Token Google tidak valid.", 401);
    const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(cred));
    if (!r.ok) return err("Login Google ditolak.", 401);
    const t = await r.json();
    if (t.aud !== env.GOOGLE_CLIENT_ID || !["accounts.google.com", "https://accounts.google.com"].includes(t.iss) || String(t.email_verified) !== "true" || Number(t.exp) * 1000 < now())
      return err("Login Google ditolak.", 401);
    email = t.email; name = t.name || ""; pic = t.picture || "";
  }
  email = String(email).trim().toLowerCase();
  if (!EMAIL.test(email)) return err("Email tidak valid.", 401);
  const token = rndHex(24);
  await env.DB.prepare("INSERT INTO sessions (token,email,name,pic,exp) VALUES (?,?,?,?,?)").bind(token, email, str(name, 80), str(pic, 300), now() + 60 * 864e5).run();
  return json({ token, email, name, pic });
}

// Gambar hiasan tema (sama dengan fungsi dx-theme-ai lama).
async function themeAI(req, env) {
  const key = env.GEMINI_API_KEY;
  if (!key) return json({ error: "GEMINI_API_KEY belum dipasang di Cloudflare (Worker → Settings → Variables and Secrets)." }, 503);
  let b;
  try { b = await req.json(); } catch { return json({ error: "Data tidak valid." }, 400); }
  const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f]/g, " ").slice(0, n).trim();
  const hex = (s) => (/^#[0-9a-f]{6}$/i.test(String(s)) ? String(s) : "");
  const name = clean(b.name, 60), style = clean(b.style, 200), c1 = hex(b.c1), c2 = hex(b.c2);
  const mode = b.mode === "gelap" ? "dark" : "light";
  const logo = typeof b.logo === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(b.logo) && b.logo.length < 400_000 ? b.logo : "";
  const prompt = [
    "Create a wide decorative banner background for a domino tournament standings graphic.",
    `Sponsor / organizer: ${name || "a local sponsor"}.`,
    c1 ? `Main brand color ${c1}${c2 ? `, accent color ${c2}` : ""}.` : "",
    `Overall look: ${mode === "dark" ? "deep, dark, rich background" : "bright, clean, mostly light background"}, modern sports broadcast style.`,
    style ? `Theme idea from the organizer: ${style}.` : "",
    logo ? "Use the attached logo only as a color and mood reference; do NOT reproduce the logo itself." : "",
    "Abstract shapes, light streaks, subtle domino tile motifs at the left and right edges; keep the CENTER calm and empty for text that will be added later.",
    "Absolutely no text, no letters, no numbers, no logos, no watermarks, no people.",
  ].filter(Boolean).join(" ");
  const parts = [{ text: prompt }];
  if (logo) { const m = logo.match(/^data:(image\/\w+);base64,(.*)$/); parts.push({ inline_data: { mime_type: m[1], data: m[2] } }); }
  const model = env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-lite-image";
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "21:9" } } }),
    });
    const d = await r.json();
    if (!r.ok) return json({ error: "Gemini menolak: " + clean(d?.error?.message || r.status, 200) }, 502);
    const p = (d?.candidates?.[0]?.content?.parts || []).find((x) => x.inlineData || x.inline_data);
    const img = p && (p.inlineData || p.inline_data);
    if (!img?.data) return json({ error: "Gemini tidak mengirim gambar. Coba lagi atau ubah ide tema." }, 502);
    return json({ image: `data:${img.mimeType || img.mime_type || "image/png"};base64,${img.data}` });
  } catch (e) {
    return json({ error: "Gagal menghubungi Gemini: " + clean(e.message, 120) }, 502);
  }
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) return json({ ok: true, app: "dominox-offline", time: now() });
    if (req.method !== "POST") return err("Gunakan POST.", 405);
    if (url.pathname === "/functions/v1/dx-theme-ai") return themeAI(req, env);
    if (url.pathname === "/auth/google" || url.pathname === "/auth/logout") {
      if (!env.DB) return err("Database D1 belum dihubungkan (binding DB).", 500);
      try {
        await init(env.DB);
        if (url.pathname === "/auth/google") return await authGoogle(req, env);
        const t = req.headers.get("x-dxo-sesi");
        if (t) await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(t).run();
        return json(null);
      } catch (e) { return err("Kesalahan server: " + String(e && e.message || e).slice(0, 200), 500); }
    }
    const m = url.pathname.match(/^\/rest\/v1\/rpc\/([a-z_]+)$/);
    const fn = m && RPC[m[1]];
    if (!fn) return err("Fungsi tidak dikenal.", 404);
    if (!env.DB) return err("Database D1 belum dihubungkan (binding DB).", 500);
    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX + 100_000) return err("Data terlalu besar.", 413);
    let p;
    try { p = await req.json(); } catch { return err("Data tidak valid."); }
    try {
      await init(env.DB);
      return await fn(env.DB, p || {}, await sessOf(env.DB, req));
    } catch (e) {
      return err("Kesalahan server: " + String(e && e.message || e).slice(0, 200), 500);
    }
  },
  // Bersih-bersih harian (opsional, aktif bila Cron Trigger dipasang): hapus perubahan > 60 hari
  // yang SUDAH termuat di salinan lengkap (snap_event). Yang belum termuat tidak pernah dihapus.
  async scheduled(ev, env) {
    if (!env.DB) return;
    await init(env.DB);
    await env.DB.prepare("DELETE FROM events WHERE at < ? AND id <= COALESCE((SELECT snap_event FROM rooms WHERE rooms.room=events.room),0)").bind(now() - 60 * 864e5).run();
    await env.DB.prepare("DELETE FROM sessions WHERE exp < ?").bind(now()).run();
    // Turnamen yang dihapus > 30 hari: isi, tim, pengajuan, dan link publiknya dihapus permanen. Kode ruang disimpan (kosong)
    // supaya HP yang lama tidak dibuka tidak menghidupkannya lagi.
    const old = now() - TRASH, W = "IN (SELECT room FROM rooms WHERE deleted < ? AND snap IS NOT NULL)";
    await env.DB.batch([..."events team reqs pubs".split(" ").map((t) => env.DB.prepare("DELETE FROM " + t + " WHERE room " + W).bind(old)),
      env.DB.prepare("UPDATE rooms SET admin=NULL,name=NULL,tid=NULL,snap=NULL,acct=NULL,owner=NULL WHERE deleted < ? AND snap IS NOT NULL").bind(old)]);
  },
};
