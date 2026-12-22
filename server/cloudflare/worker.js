// DominoX Offline — server Cloudflare Worker + D1
// Pengganti server Supabase lama. Alamat & bentuk permintaan sama dengan Supabase,
// jadi aplikasi cukup mengganti alamat server:
//   POST /rest/v1/rpc/<nama_fungsi>   body JSON berisi parameter p_...
//   POST /functions/v1/dx-theme-ai     gambar hiasan tema (butuh secret GEMINI_API_KEY)
// Binding wajib: D1 dengan nama DB. Tabel dibuat otomatis saat permintaan pertama.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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
];
let ready = false;
async function init(db) {
  if (ready) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  ready = true;
}
const now = () => Date.now();
const str = (v, n) => String(v ?? "").slice(0, n);

const RPC = {
  // HP admin membuat ruang sinkron. Ruang yang sudah ada hanya bisa ditimpa oleh admin yang sama.
  async dxo_room_create(db, p) {
    const room = str(p.p_room, 20), admin = str(p.p_admin, 80);
    if (!ROOM.test(room) || !KEY.test(admin)) return err("Kode ruang tidak valid.");
    const ex = await db.prepare("SELECT admin FROM rooms WHERE room=?").bind(room).first();
    if (ex && ex.admin && ex.admin !== admin) return err("Kode ruang sudah dipakai.", 409);
    await db.prepare("INSERT INTO rooms (room,admin,tid,name,snap,snap_event,created,updated) VALUES (?,?,?,?,?,0,?,?) ON CONFLICT(room) DO UPDATE SET admin=excluded.admin,tid=excluded.tid,name=excluded.name,snap=excluded.snap,updated=excluded.updated")
      .bind(room, admin, str(p.p_tid, 80), str(p.p_name, 200), JSON.stringify(p.p_snap ?? null), now(), now()).run();
    return json(null);
  },
  // HP yang bergabung mengambil salinan turnamen + nomor kejadian terakhir di salinan itu.
  async dxo_room_get(db, p) {
    const room = str(p.p_room, 20);
    if (!ROOM.test(room)) return json([]);
    const r = await db.prepare("SELECT room,name,tid,snap,snap_event FROM rooms WHERE room=?").bind(room).first();
    if (!r || !r.snap) return json([]);
    return json([{ room: r.room, name: r.name, tid: r.tid, snap: JSON.parse(r.snap), snap_event: r.snap_event || 0 }]);
  },
  // Kirim perubahan. Ruang lama (dari server sebelumnya) dibuat otomatis agar sinkron tidak terputus.
  async dxo_push(db, p) {
    const room = str(p.p_room, 20);
    if (!ROOM.test(room)) return err("Kode ruang tidak valid.");
    const payload = JSON.stringify(p.p_payload ?? null);
    if (payload.length > MAX) return err("Data terlalu besar.", 413);
    await db.prepare("INSERT INTO rooms (room,created,updated) VALUES (?,?,?) ON CONFLICT(room) DO UPDATE SET updated=excluded.updated").bind(room, now(), now()).run();
    const r = await db.prepare("INSERT INTO events (room,dev,payload,at) VALUES (?,?,?,?) RETURNING id").bind(room, str(p.p_dev, 80), payload, now()).first();
    return json(r.id);
  },
  // Tarik perubahan setelah nomor tertentu.
  async dxo_pull(db, p) {
    const room = str(p.p_room, 20), after = Math.max(0, Number(p.p_after) || 0), lim = Math.min(500, Math.max(1, Number(p.p_limit) || 300));
    if (!ROOM.test(room)) return json([]);
    const { results } = await db.prepare("SELECT id,dev,payload,at FROM events WHERE room=? AND id>? ORDER BY id LIMIT ?").bind(room, after, lim).all();
    return json(results.map((r) => ({ id: r.id, dev: r.dev, payload: JSON.parse(r.payload), at: new Date(r.at).toISOString() })));
  },
  // Salinan berkala dari HP admin (untuk HP yang baru bergabung). Ruang tanpa admin diambil oleh pengirim pertama.
  async dxo_snap(db, p) {
    const room = str(p.p_room, 20), admin = str(p.p_admin, 80);
    if (!ROOM.test(room) || !KEY.test(admin)) return err("Data tidak valid.");
    const snap = JSON.stringify(p.p_snap ?? null);
    if (snap.length > MAX) return err("Data terlalu besar.", 413);
    const ex = await db.prepare("SELECT admin FROM rooms WHERE room=?").bind(room).first();
    if (ex && ex.admin && ex.admin !== admin) return err("Bukan admin ruang ini.", 403);
    const s = p.p_snap || {};
    await db.prepare("INSERT INTO rooms (room,admin,tid,name,snap,snap_event,created,updated) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(room) DO UPDATE SET admin=excluded.admin,tid=excluded.tid,name=excluded.name,snap=excluded.snap,snap_event=excluded.snap_event,updated=excluded.updated")
      .bind(room, admin, str(s.id, 80), str(s.name, 200), snap, Number(p.p_event) || 0, now(), now()).run();
    return json(null);
  },
  // Link publik peserta.
  async dxo_pub_set(db, p) {
    const code = str(p.p_code, 20), admin = str(p.p_admin, 80);
    if (!CODE.test(code) || !KEY.test(admin)) return err("Kode link tidak valid.");
    const data = JSON.stringify(p.p_data ?? null);
    if (data.length > MAX) return err("Data terlalu besar.", 413);
    const ex = await db.prepare("SELECT admin FROM pubs WHERE code=?").bind(code).first();
    if (ex && ex.admin !== admin) return err("Bukan pemilik link ini.", 403);
    await db.prepare("INSERT INTO pubs (code,admin,name,data,at,closed) VALUES (?,?,?,?,?,0) ON CONFLICT(code) DO UPDATE SET name=excluded.name,data=excluded.data,at=excluded.at,closed=0")
      .bind(code, admin, str(p.p_name, 200), data, now()).run();
    return json(null);
  },
  async dxo_pub_get(db, p) {
    const code = str(p.p_code, 20);
    if (!CODE.test(code)) return json(null);
    const r = await db.prepare("SELECT name,data,at,closed FROM pubs WHERE code=?").bind(code).first();
    if (!r) return json(null);
    if (r.closed) return json({ name: r.name, closed: true, at: r.at });
    return json({ name: r.name, data: JSON.parse(r.data), at: r.at, closed: false });
  },
  async dxo_pub_close(db, p) {
    const code = str(p.p_code, 20), admin = str(p.p_admin, 80);
    const ex = await db.prepare("SELECT admin FROM pubs WHERE code=?").bind(code).first();
    if (!ex) return json(null);
    if (ex.admin !== admin) return err("Bukan pemilik link ini.", 403);
    await db.prepare("UPDATE pubs SET closed=1,data=NULL,at=? WHERE code=?").bind(now(), code).run();
    return json(null);
  },
};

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
      return await fn(env.DB, p || {});
    } catch (e) {
      return err("Kesalahan server: " + String(e && e.message || e).slice(0, 200), 500);
    }
  },
  // Bersih-bersih harian (opsional, aktif bila Cron Trigger dipasang): hapus perubahan > 60 hari.
  async scheduled(ev, env) {
    if (!env.DB) return;
    await init(env.DB);
    await env.DB.prepare("DELETE FROM events WHERE at < ?").bind(now() - 60 * 864e5).run();
  },
};
