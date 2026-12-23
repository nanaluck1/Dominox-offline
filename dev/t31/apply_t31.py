# T31: Paket A — login Google pintu utama, PIN & operator per HP dihapus, teks offline diperbarui (di atas T30)
# pakai: python3 apply_t31.py <index-t30> <out-index>
import sys,os,re
src,dst=sys.argv[1:3]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
def CUT(a,b,new=''):
    """buang dari awal a sampai sebelum b"""
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);i=s.index(a);j=s.index(b,i+1);s=s[:i]+new+s[j:]
# ---- hapus PIN & operator per HP ----
CUT("   Operator disimpan PER HP","   Izin diperiksa di save()","   Peran berasal dari Tim Panitia (akun Google); lihat gApply().\n")
CUT("function opList(){","function opScope(o)" if s.index("function opScope(o)")<s.index("function opRangeText") else "function opRangeText")
CUT("function opLock(){","\n/* ---------------- Undo aman (patch P4a)")
R("Ketuk ikon kunci untuk keluar atau ganti PIN.","Ketuk ikon akun di kanan atas untuk ganti akun.")
R("OPS={cur:null,fail:0,until:0,ITER:60000}","OPS={cur:null}")
R("else if(V==='ops')h=vOps();","");R("if(t&&V!=='ops'&&V!=='audit')","if(t&&V!=='audit')");R("if(OPS.cur&&V!=='ops')h=opBanner()+h;","if(OPS.cur)h=opBanner()+h;")
R("try{opBind();}catch(e){}","");R("ops:'Operator',","")
R("if(UNLOCKED)return true;var g=gMode();if(g)return g==='admin';return !pinSet();","var g=gMode();return !g||g==='admin';")
R("if(gm==='admin'&&!UNLOCKED&&gs)","if(gm==='admin'&&gs)")
R("role:pinSet()?(isLocked()?'terkunci':'admin'):'tanpa_pin'","role:gm==='lock'?'terkunci':gs?'admin':'tanpa_akun',email:gs?gs.email:undefined")
R("name:null};}","name:gs?gs.name||gs.email:null};}")
R("tanpa_pin:'Tanpa PIN',","tanpa_pin:'Tanpa PIN',tanpa_akun:'Tanpa akun',")
R("Masukkan PIN admin untuk membuka halaman ini.","Masuk dengan akun Super Admin atau Admin untuk membuka halaman ini.");R(">Masukkan PIN</button>",">Akun saya</button>")
i=s.index(" var h=back+(pinSet()?");j=s.index("PIN admin.</div>')",i)+len("PIN admin.</div>')");s=s[:i]+" var h=back"+s[j:]
def CARD(title):
    """buang satu kartu ( h+=...</h2>...; ) dari vLainAll"""
    global s
    L=s.split('\n');k=[n for n,x in enumerate(L) if x.lstrip().startswith("h+='<div class=\"card\"><h2>") and '</svg>'+title+'</h2>' in x];assert len(k)==1,(title,k);n=k[0]
    assert L[n].rstrip().endswith("</div>';"),L[n][-80:];del L[n];s='\n'.join(L)
CARD("PIN admin");CARD("Operator & hak akses")
R("'Suara pemanggil','Wasit','Tema','Tim Panitia','Operator','PIN','Pembaca skor','Mode offline','Tentang'","'Tim Panitia','Suara pemanggil','Wasit','Tema','Pembaca skor','Aplikasi di HP','Tentang'")
CUT("/* ---------------- PIN admin (mode lihat)","var LOCK_I=","/* ---------------- Mode lihat & tombol akun ---------------- */\nfunction isLocked(){return !OPS.cur&&gMode()==='lock';}\n")
CUT("function lockUI(){","function guard(){","""function lockUI(){var s=gSess(),k=isLocked();document.body.classList.toggle('locked',k);var b=document.getElementById('lockBtn');
 if(b){b.innerHTML=s?'<span class="acb">'+esc((s.name||s.email||'?').charAt(0).toUpperCase())+'</span>':k?LOCK_I:USER_I;b.title=s?'Akun: '+s.email+(k?' (mode lihat)':OPS.cur?' · '+OP_ROLES[OPS.cur.role].n:''):'Masuk dengan Google';}
 document.body.classList.toggle('opmode',!!OPS.cur);undoBtn();onBadge();}
""")
i=s.index("UNLOCK_I='");j=s.index("';\n",i)+1
s=s[:i]+"USER_I='<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4 3.6-7 8-7s8 3 8 7\"/></svg>'"+s[j:]
R("🔒 Mode lihat. Ketuk 🔒 di kanan atas dan masukkan PIN admin.","🔒 Mode lihat. Ketuk ikon akun di kanan atas untuk masuk.")
R("if(UNLOCKED||(OPS.cur&&!OPS.cur.g))return null;","");R("if(UNLOCKED||(OPS.cur&&!OPS.cur.g))return;","")
CUT("function gPin(){","DX.gAcct=")
R("'Turnamen ini dilindungi <b>Tim Panitia</b>. Masuk dengan akun Google yang didaftarkan Super Admin.'","g?'Turnamen ini dilindungi <b>Tim Panitia</b>. Masuk dengan akun Google yang didaftarkan Super Admin.':'Masuk dengan Google supaya turnamen tersimpan online dan bisa dibuka di HP lain.'")
R("'</b><br>Peran di turnamen ini: <b>'+esc(g&&g.role?G_ROLES[g.role].n:'tidak terdaftar')+'</b>'","'</b>'+(g?'<br>Peran di turnamen ini: <b>'+esc(g.role?G_ROLES[g.role].n:'tidak terdaftar')+'</b>':'')")
i=s.index("  (pinSet()&&gMode()!=='admin'?");j=s.index("+'<button class=\"ghost\" data-a=\"x\">Tutup",i);s=s[:i]+"  ''"+s[j:]
R("else if(a==='out')DX.gOut();else if(a==='pin')gPin();","else if(a==='out')DX.gOut();")
R("supaya hak akses Anda mengikuti daftar Tim Panitia di semua HP — tanpa berbagi PIN.","supaya turnamen tersimpan online dan hak akses Anda mengikuti daftar Tim Panitia di semua HP.")
R(" PIN tetap bisa dipakai sebagai cadangan di HP ini saat tidak ada sinyal.'","'")
i=s.index("<p class=\"mut\" style=\"margin:10px 0 0;font-size:12px\">PIN admin & operator di masing-masing HP");j=s.index("</p>",i)+4
s=s[:i]+"<p class=\"mut\" style=\"margin:10px 0 0;font-size:12px\">Cukup masuk sekali saat ada sinyal. Setelah itu peran tersimpan di HP dan tetap berlaku tanpa sinyal.</p>"+s[j:]
# Tim Panitia selalu aktif untuk turnamen online → tidak ada lagi tombol menonaktifkan
CUT(" h+='<div class=\"card\"><h2>Nonaktifkan Tim Panitia</h2>"," return h;}");CUT("DX.timOff=","/* ================= T30:")
CUT("function lockTap0(){","DX.lockTap=");CUT("DX.lockTap=","/* tombol pengubah data dikunci","DX.lockTap=function(){DX.gAcct();};\n")
R("localStorage.getItem('dxo_panitia')||localStorage.getItem('dxo_pin')||localStorage.getItem('dxo_ops')","localStorage.getItem('dxo_panitia')")
R("['syJoin','syToggle',","['syToggle',");R("'gdSetup','newTour','saveSet',","'gdSetup','saveSet',");R('body.locked [onclick^="DX.newTour"],','')
R("db.tours.unshift(t);db.cur=t.id;save();close();setView('home');toast('✓ Turnamen dibuat. Mulai dari langkah 1: flyer.',3500);","db.tours.unshift(t);db.cur=t.id;gApply();save();close();setView('home');toast('✓ Turnamen dibuat. Mulai dari langkah 1: flyer.',3500);acSync();")
# ---- pintu masuk ----
R("Buat / kelola turnamen sendiri di HP ini ›</button><p class=\"mut\" style=\"font-size:12px;margin:8px 0 0;text-align:center\">Tanpa akun — data tersimpan di HP ini (bisa diberi PIN).</p>","Buat / kelola turnamen sendiri tanpa akun ›</button><p class=\"mut\" style=\"font-size:12px;margin:8px 0 0;text-align:center\">Data hanya tersimpan di HP ini dan tidak bisa dibuka di HP lain sampai Anda masuk dengan Google.</p>")
R("data-self>Buat / kelola turnamen sendiri di HP ini ›","data-self>Buat / kelola turnamen sendiri ›")
R(" (minta PIN ke penyelenggara bila HP dikunci)","")
R("Untuk Super Admin, admin, operator, wasit, dan layar TV turnamen.</p>","Untuk penyelenggara, admin, operator, wasit, dan layar TV turnamen. Cukup sekali; setelah itu tetap bisa dipakai tanpa sinyal.</p>")
# ---- Tim Panitia otomatis, unggah tidak lagi terhalang diam-diam ----
R("async function syCreate1(t){","async function syCreate1(t){if(!gSess())throw new Error('Masuk dengan Google dulu.');")
R("acMark(room);save(true);wsEnsure();return room;}","acMark(room);save(true);try{await acClaim(room);}catch(e){}wsEnsure();lockUI();return room;}")
R(" /* 1) ambil turnamen akun",""" for(i=0;i<L.length;i++)if(L[i].role==='acct'&&same())try{if((await acClaim(L[i].room)).role==='owner')L[i].role='owner';}catch(e){}
 /* 1) ambil turnamen akun""")
R("if(ok)AC.list.push({room:rm,name:t.name,tid:t.id,role:'acct',updated:Date.now()});","if(ok){AC.list.push({room:rm,name:t.name,tid:t.id,role:'owner',updated:Date.now()});await acClaim(rm);}")
R(" if(!OPS.cur&&!isLocked())for(i=0;i<T.length;i++){var u="," for(i=0;i<T.length;i++){var u=")
R("Turnamen dari HP lain","Turnamen dari HP lain",0)
R("localStorage.removeItem('dxo_gs');}catch(e){}}throw new Error(m||","localStorage.removeItem('dxo_gs');}catch(e){}toast('Login Google berakhir. Ketuk ikon akun untuk masuk lagi.',6000);lockUI();}throw new Error(m||")
# zona: HP admin zona memakai akun Google
R("Bila ada sinyal, sinkron online menyala otomatis saat Kirim ditekan; tanpa sinyal, hasil diterima lewat <b>Terima hasil zona</b>.')+'</p>'","Masuk dengan Google supaya hasil zona masuk otomatis; tanpa itu, hasil diterima lewat <b>Terima hasil zona</b>.')+'</p>'+(syOn(t)?'<p class=\"mut\" style=\"margin-top:0\">Daftarkan akun Google tiap admin zona di <b>Tim Panitia</b> dengan peran Admin Zona, lalu minta mereka masuk dengan akun itu.</p>':'')")
R("if(!t.sync&&navigator.onLine){try{toast('Menyalakan","if(!t.sync&&gSess()&&navigator.onLine){try{toast('Menyalakan")
R("'<br>Kode gabung","'<br>Kode gabung",0)
# ---- status online ----
R('<i class="tb-off">OFFLINE</i>','<i class="tb-off" id="onPill" role="button" tabindex="0" title="Status sinkron">…</i>')
R(".tb-off{",".tb-off{cursor:pointer;white-space:nowrap}.tb-off.on-ok{background:#2e9e5b;color:#fff}.tb-off.on-wait{background:#f3d27a}.tb-off.on-off{background:#8d8178;color:#fff}.tb-off.on-warn{background:#ffb84d}.acb{display:inline-flex;width:28px;height:28px;border-radius:50%;background:#4285f4;color:#fff;align-items:center;justify-content:center;font:900 15px/1 Inter,sans-serif}.tb-off{")
R("function syBadge(){var t=cur();","function syBadge(){onBadge();var t=cur();")
R("$('lockBtn').onclick=function(){DX.lockTap();};","$('lockBtn').onclick=function(){DX.lockTap();};$('onPill').onclick=function(){F.ls='data';setView('lain');};window.addEventListener('offline',syBadge);window.addEventListener('online',syBadge);")
R("function vHome(t){var h=backupWarn()+","function vHome(t){var h=onBanner()+backupWarn()+")
R("if(!db.tours.length)return '';var t=cur(),fin=false;","var t=cur(),fin=false;if(!db.tours.length||onSafe(t))return '';")
R("try{gApply();}catch(e){}head();","try{gApply();lockUI();}catch(e){}head();")
# ---- nama & teks ----
R("<title>DominoX Offline</title>","<title>DominoX</title>")
R("DominoX Offline · created by Nana</div>","DominoX · created by Nana</div>",2)
R("DominoX Offline'+(PWA.ver?' v'+PWA.ver:'')+' · created by Nana · tanpa server, tanpa login. Turnamen: '","DominoX'+(PWA.ver?' v'+PWA.ver:'')+' · created by Nana<br>Turnamen tersinkron online lewat akun Google, dan tetap bisa dipakai saat tidak ada sinyal.<br>Turnamen di HP ini: '")
i=s.index("Turnamen di HP ini: '");j=s.index("KB.</p>'",i);s=s[:j]+"KB.<br><a href=\"privasi.html\" target=\"_blank\" rel=\"noopener\">Kebijakan Privasi</a></p>'"+s[j+len("KB.</p>'"):]
R("</svg>Mode offline</h2>","</svg>Aplikasi di HP</h2>")
R("Mode offline, pemasangan aplikasi","Pemakaian tanpa sinyal, pemasangan aplikasi")
R("⏳ Menyiapkan mode offline…","⏳ Menyiapkan pemakaian tanpa sinyal…");R("✅ Siap offline — aplikasi bisa dibuka tanpa sinyal.","✅ Aplikasi tetap bisa dibuka tanpa sinyal.");R("⚠️ Mode offline gagal disiapkan.","⚠️ Pemakaian tanpa sinyal gagal disiapkan.")
R("Bukan file backup DominoX Offline","Bukan file backup DominoX",3);R("Bukan file DominoX Offline","Bukan file DominoX")
R("(DominoX Offline). Buka","(DominoX). Buka");R("Buka DominoX Offline →","Buka DominoX →");R("· DominoX Offline</footer>","· DominoX</footer>",2)
R("subTxt='OFFLINE'","subTxt='TURNAMEN'");R('<div class="bm-s">OFFLINE</div>','<div class="bm-s">TURNAMEN</div>');R("+ label OFFLINE.","+ label TURNAMEN.")
# ---- tab Data & backup: yang manual masuk satu lipatan "Cadangan manual" ----
R("  G[ls].sort(function(a,b){return a.o-b.o;}).map(function(x){return x.h;}).join('');}","""  (function(){var L=G[ls].sort(function(a,b){return a.o-b.o;}),man=function(x){return ls==='data'&&/Backup & Pulihkan|Kirim \\/ Terima|Terima dari HP lain|Google Drive|Salinan pengaman/.test(x.h.slice(0,x.h.indexOf('</h2>')));},M=L.filter(man);
   return L.filter(function(x){return !man(x);}).map(function(x){return x.h;}).join('')+(M.length?'<details class="mansec"'+((F.man==null?!gSess():F.man)?' open':'')+' ontoggle="DX.manT(this.open)"><summary>Cadangan manual <small>'+(gSess()?'tidak wajib — data sudah tersinkron otomatis':'backup file, kirim lewat WA, Google Drive')+'</small></summary>'+M.map(function(x){return x.h;}).join('')+'</details>':'');})();}""")
R(".tb-off{cursor",".mansec>summary{cursor:pointer;font-weight:800;padding:14px 16px;border:1px dashed var(--gd);border-radius:14px;margin-bottom:12px}.mansec>summary small{display:block;font-weight:500;color:var(--mut);margin-top:2px}.tb-off{cursor")
R("Semua data hanya ada di perangkat ini. Backup rutin ke file, simpan di Google Drive atau kirim ke WA sendiri.","Simpan semua turnamen di HP ini ke satu file. Turnamen yang sudah tersinkron tetap aman tanpa ini; komunitas, Rekap Musim, dan riwayat belum online, jadi backup sesekali masih berguna.")
R("sebagai file lewat WA, Bluetooth, atau Quick Share. Panitia lain cukup ketuk <b>Terima</b>. Bisa bolak-balik: hasil dari kedua HP <b>digabung</b>, yang diisi paling akhir dipakai.</p>","sebagai file lewat WA, Bluetooth, atau Quick Share. Hanya diperlukan bila di lokasi tidak ada internet sama sekali. Hasil dari kedua HP <b>digabung</b>.</p>")
i=s.index("'<p class=\"leg\">Tips 2 operator:");j=s.index("</p></div>';",i);s=s[:i]+"'</div>';"+s[j+len("</p></div>';"):]
# zona: kirim/terima file hanya saat turnamen belum online
R("return '<div class=\"card\"><h2>Kirim ke admin zona</h2><p class=\"mut\" style=\"margin-top:0\">Kirim turnamen ke HP tiap admin zona. HP itu otomatis terkunci ke zonanya.'","return '<div class=\"card\"><h2>'+(syOn(t)?'Sinkron admin zona':'Kirim ke admin zona')+'</h2><p class=\"mut\" style=\"margin-top:0\">'+(syOn(t)?'':'Kirim turnamen ke HP tiap admin zona. HP itu otomatis terkunci ke zonanya.')") if "<h2>Kirim ke admin zona</h2>" in s else None
R("</span></div><button class=\"sm sec adm\" onclick=\"DX.sendZone('+z+')\">Kirim</button></div>';}).join('')+'</div><button class=\"ghost\" style=\"width:100%;margin-top:8px\" onclick=\"DX.recvTour()\">📥 Terima hasil zona</button></div>';}","</span></div>'+(syOn(t)?'':'<button class=\"sm sec adm\" onclick=\"DX.sendZone('+z+')\">Kirim</button>')+'</div>';}).join('')+'</div>'+(syOn(t)?'':'<button class=\"ghost\" style=\"width:100%;margin-top:8px\" onclick=\"DX.recvTour()\">📥 Terima hasil zona</button>')+'</div>';}")
# ---- satu kartu sinkron (akun + status) dan satu kartu undangan (kode + QR) ----
CUT("function syCard(t){","DX.syCopy=","""function syCard(t){if(!t)return '';var h='<div class="card"><h2>Undang panitia & layar TV</h2>';
 if(t.sync)h+='<p class="mut" style="margin-top:0">Daftarkan akun Google mereka di <b>Tim Panitia</b>: turnamen muncul sendiri setelah mereka masuk. Yang belum terdaftar bisa memakai kode ini untuk mengajukan akses.</p>'+
  '<div style="text-align:center;margin:6px 0 10px"><div style="display:inline-block;background:#fff;padding:8px;border-radius:12px">'+qrSVG('DXS:'+t.sync.room,38)+'</div><div style="font:900 22px/1.2 var(--cond);letter-spacing:2px;margin-top:6px">'+esc(t.sync.room)+'</div></div>'+
  '<div class="row"><button class="sec grow" onclick="DX.syCopy()">Salin kode</button><button class="ghost grow" onclick="DX.syJoin()">Gabung dengan kode</button></div></div>';
 else h+='<p class="mut" style="margin-top:0">Kode undangan muncul setelah turnamen ini tersimpan online.</p><button class="ghost" style="width:100%" onclick="DX.syJoin()">Gabung ke turnamen lain dengan kode</button></div>';return h;}
""")
R("|Riwayat|Salinan/.test(tt)?'data'","|Riwayat|Salinan|Undang/.test(tt)?'data'")
R("'Sinkron online','Kirim',","'Sinkron online','Undang','Kirim',")
R("  (AC.err?'<p style=\"color:#c0392b;margin:0 0 8px\">⚠ '+esc(AC.err)+'</p>':'')+","  onCardStat()+")
R("return acSync().then(function(n){if(!n)","SY.due={};syRun();return acSync().then(function(n){if(!n)")
J=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'online.js'),encoding='utf-8').read()
i=s.index("/* ================= T29: Login panitia");s=s[:i]+J+s[i:]
for w in ('pinSet','UNLOCKED','askPin','pinHash','opList','opLogin','adminLogin','opSave','vOps','opBind','OFF_I','UNLOCK_I','timOff','pinSetup','lockTap0'):
    assert not re.search(r'\b'+w+r'\b',s),('sisa',w,s[s.index(w)-80:s.index(w)+60])
open(dst,'w',encoding='utf-8').write(s)
