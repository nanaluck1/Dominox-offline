# T25: tampilan publik / peserta
#  - HP yang belum pernah dipakai panitia (tanpa turnamen, tanpa PIN, tanpa operator) membuka halaman "Lihat Turnamen"
#    (kode / link dari panitia, daftar terakhir dilihat) + tombol "Saya panitia"; index.html?c=KODE langsung ke halaman peserta.
#  - Link publik (k.html?c=KODE) kini berisi jadwal, skor LIVE, hasil, klasemen, dan bagan; bisa dipakai untuk semua format.
# python3 dev/t25/apply_t25.py index.html index-t25-publik.html
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)

# ---- data link publik v2 ----
R("function pubData(t){var gs=groupsOf(t),",
r'''/* T25: data link publik v2 — partai (LIVE/hasil/jadwal) & bagan, untuk halaman peserta k.html */
function pubSide(t,id){return id?[pname(t,id),clubOf(t,id)||'']:null;}
function pubM(t,m,a,b,done,label){var live=!done&&a&&b&&isLiveM(m),v=live?lvOf(m):null,w=done?setWinner(m):null,
  sa=done?(m.st==='done'?String(m.sa):(w==='a'?'WO':'–')):'',sb=done?(m.st==='done'?String(m.sb):(w==='b'?'WO':'–')):'';
 return {l:label||'',a:pubSide(t,a),b:pubSide(t,b),s:done?2:live?1:0,sa:sa,sb:sb,w:w==='a'?1:w==='b'?2:0,lv:v?[v.a,v.b,v.s||0,v.wa||0,v.wb||0]:null,
  dt:done&&m.st==='done'&&m.sets?tvScoreTxt(m):(m.st==='wo2'?'WO ganda':''),tb:m.tb||0,at:m.at||0};}
function pubMs(t){var out=[];tvItems(t).forEach(function(x){out.push(pubM(t,x.m,x.a,x.b,x.done,x.label));});return out;}
function pubKO(t){var out=[];try{koList(t).forEach(function(o){var R=resolveKO(t,o.K);if(!R)return;
  var f=function(x){if(!x)return null;if(x.res&&x.res.bye)return {bye:1,a:pubSide(t,x.res.w)};var d=!!x.res&&x.m.st!=='pending',q=pubM(t,x.m,x.a,x.b,d,'');
   if(d&&x.res.w){q.w=x.res.w===x.a?1:x.res.w===x.b?2:0;}if(!x.a&&!x.b)q.e=1;return q;};
  out.push({lb:o.label||'',r:R.rounds.map(function(arr,ri){return {n:roundName(o.K.size,ri+1),m:arr.map(f)};}),th:R.third&&(R.third.a||R.third.b)?f(R.third):null,
   ch:R.champ?pname(t,R.champ):'',ru:R.runner?pname(t,R.runner):'',tw:R.thirdW?pname(t,R.thirdW):''});});}catch(e){}return out;}
function pubData(t){var d=pubData1(t);d.v=2;d.fmt=t.format||'';d.tbs=+t.tables||0;if(t.format==='ko')d.g=[];d.ms=pubMs(t);d.ko=pubKO(t);
 if(JSON.stringify(d).length>350000){var keep=d.ms.filter(function(m){return m.s!==2;}),dn=d.ms.filter(function(m){return m.s===2;}).sort(function(x,y){return y.at-x.at;}).slice(0,150);d.ms=keep.concat(dn);}
 return d;}
function pubData1(t){var gs=t.format==='ko'?[]:groupsOf(t),''')
# link publik untuk semua format (sebelumnya disembunyikan untuk format bagan gugur)
R("function pubCard(t){if(!t||t.format==='ko')return '';var u=pubURL(t),h='<div class=\"card\"><h2>🌐 Link klasemen publik</h2>';",
  "function pubCard(t){if(!t)return '';var u=pubURL(t),h='<div class=\"card\"><h2>🌐 Link publik peserta</h2>';")
R("Satu link untuk semua peserta & penonton: klasemen lengkap semua grup, bisa cari nama pasangan, dan diperbarui otomatis selama HP ini ada sinyal. QR-nya ikut tercetak di gambar klasemen.</p><button class=\"adm\" style=\"width:100%\" onclick=\"DX.pubOn()\">Publikasikan klasemen</button>",
  "Satu link untuk semua peserta & penonton: skor LIVE, hasil, jadwal, klasemen dan bagan — bisa cari nama pasangan, dan diperbarui otomatis selama HP ini ada sinyal. QR-nya ikut tercetak di gambar klasemen.</p><button class=\"adm\" style=\"width:100%\" onclick=\"DX.pubOn()\">Buat link publik</button>")
R("toast('✓ Link klasemen aktif');","toast('✓ Link publik aktif');")
R("var tx='📊 Klasemen '+(t.name||'turnamen')+' (diperbarui otomatis, bisa cari nama):\\n'+u;",
  "var tx='📊 '+(t.name||'Turnamen')+' — skor LIVE, hasil, jadwal, klasemen & bagan (diperbarui otomatis, bisa cari nama):\\n'+u;")

# ---- halaman pengunjung ----
VIS=r'''
/* T25: halaman pengunjung — HP yang belum pernah dipakai panitia langsung melihat turnamen, bukan layar panitia */
function visCode(v){v=String(v||'').trim();var m=v.match(/[?&]c=([A-Za-z0-9]+)/);if(m)v=m[1];v=v.toUpperCase().replace(/[^A-Z0-9]/g,'');return v.length>=4&&v.length<=16?v:'';}
function visURL(c){return new URL('k.html',location.href).href.split('?')[0].split('#')[0]+'?c='+c;}
function visFresh(){try{if(!/^https?:$/.test(location.protocol)||(/^(localhost|127\.)/.test(location.hostname)&&!localStorage.getItem('dxo_vis_uji')))return false;
 if(localStorage.getItem('dxo_panitia')||localStorage.getItem('dxo_pin')||localStorage.getItem('dxo_ops'))return false;}catch(e){return false;}
 return !(db&&db.tours&&db.tours.length)&&!location.hash;}
function visRecent(){try{var a=JSON.parse(localStorage.getItem('dxo_vis')||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function visShow(){var el=document.createElement('div');el.id='vis';var R=visRecent().filter(function(r){return r&&visCode(r.c);});
 el.innerHTML='<div class="vis-in"><div class="vis-lg">'+logoSVG(56)+'</div><h1>Lihat Turnamen</h1><p class="vis-p">Skor LIVE, hasil, jadwal, klasemen dan bagan turnamen — langsung dari panitia.</p>'+
  (R.length?'<div class="vis-l">Terakhir dilihat</div>'+R.slice(0,5).map(function(r){return '<button class="vis-r" data-c="'+esc(visCode(r.c))+'"><b>'+esc(r.n||'Turnamen')+'</b><span>Kode '+esc(visCode(r.c))+' ›</span></button>';}).join(''):'')+
  '<div class="vis-l">Kode atau link dari panitia</div><input id="visC" placeholder="mis. K7RM2QXA" autocomplete="off" autocapitalize="characters" spellcheck="false"><div id="visE" class="vis-e"></div><button id="visGo" class="vis-go">Lihat turnamen</button>'+
  '<p class="vis-t">📷 Punya QR dari panitia? Arahkan kamera HP ke QR-nya, halaman turnamen langsung terbuka.</p></div>'+
  '<button id="visAdm" class="vis-adm">Saya panitia / penyelenggara ›</button>';
 document.body.appendChild(el);document.body.classList.add('vismode');
 var go=function(){var c=visCode($('visC').value);if(!c){$('visE').textContent='Kode tidak dikenali. Kode berisi huruf dan angka, mis. K7RM2QXA — atau tempel link dari panitia.';return;}location.href=visURL(c);};
 $('visGo').onclick=go;$('visC').onkeydown=function(e){if(e.key==='Enter')go();};
 [].forEach.call(el.querySelectorAll('[data-c]'),function(b){b.onclick=function(){location.href=visURL(b.dataset.c);};});
 $('visAdm').onclick=function(){try{localStorage.setItem('dxo_panitia','1');}catch(e){}el.remove();document.body.classList.remove('vismode');render();};}
'''
R("\n/* ---------------- Mulai ---------------- */\n",VIS+"\n/* ---------------- Mulai ---------------- */\n(function(){try{var c=visCode(new URLSearchParams(location.search).get('c')||'');if(c)location.replace(visURL(c));}catch(e){}})();\n")
R("lockUI();setView(cur()?'jadwal':'home');\nif(location.hash==='#tv')tvEnter();",
  "lockUI();setView(cur()?'jadwal':'home');\nif(location.hash==='#tv')tvEnter();\nelse if(visFresh())visShow();")
CSS=r'''body.vismode{overflow:hidden}
#vis{position:fixed;inset:0;z-index:300;overflow:auto;background:linear-gradient(165deg,#861b25,#3a0a10 75%);color:#fff;display:flex;flex-direction:column;align-items:center;padding:28px 18px 18px;font-family:Inter,system-ui,sans-serif}
#vis .vis-in{width:100%;max-width:440px;margin:auto 0}
#vis .vis-lg{display:flex;justify-content:center;margin-bottom:10px}#vis .vis-lg svg{width:64px;height:64px}
#vis h1{font-family:var(--cond);font-size:38px;letter-spacing:1px;text-transform:uppercase;text-align:center;margin:0}
#vis .vis-p{text-align:center;opacity:.85;margin:6px 0 22px;font-size:14.5px;line-height:1.45}
#vis .vis-l{font-size:11.5px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;opacity:.75;margin:16px 2px 8px}
#vis .vis-r{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:14px;padding:13px 14px;margin-bottom:8px;font:inherit;text-align:left;cursor:pointer}
#vis .vis-r b{font-size:15.5px}#vis .vis-r span{font-size:12.5px;opacity:.75;white-space:nowrap}
#vis input{width:100%;box-sizing:border-box;font:700 20px/1 Inter,system-ui,sans-serif;letter-spacing:2px;text-transform:uppercase;text-align:center;padding:15px 12px;border-radius:14px;border:0;background:#fff;color:#2b070b}
#vis .vis-go{width:100%;margin-top:10px;padding:15px;border:0;border-radius:14px;background:#d9a52b;color:#2b070b;font:900 17px Inter,system-ui,sans-serif;letter-spacing:.5px;cursor:pointer}
#vis .vis-e{color:#ffd166;font-size:13px;min-height:0;margin-top:6px}
#vis .vis-t{text-align:center;font-size:13.5px;opacity:.85;margin:18px 0 0;line-height:1.45}
#vis .vis-adm{margin-top:26px;background:none;border:0;color:#fff;opacity:.7;font:600 13.5px Inter,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:8px}
'''
R("\n</style>\n","\n"+CSS+"</style>\n")
# format gugur langsung: kartu link publik juga tampil di Klasemen & Bagan KO
R("Tidak ada klasemen. Lihat hasil & juara di 🥇 Bagan KO.<div style=\"margin-top:12px\"><button onclick=\"DX.go(\\'ko\\')\">Buka Bagan KO</button></div></div>';",
  "Tidak ada klasemen. Lihat hasil & juara di 🥇 Bagan KO.<div style=\"margin-top:12px\"><button onclick=\"DX.go(\\'ko\\')\">Buka Bagan KO</button></div></div>'+pubCard(t);")
R(" var h='';\n if(isZ(t)){var k=koKey(t),"," var h=t.format==='ko'?pubCard(t):'';\n if(isZ(t)){var k=koKey(t),")
# pemenang KO yang ditentukan agregat / set penentu: pakai m.w (setWinner hanya membandingkan jumlah set → 1–1 dianggap seri)
R("function tvRes(t,x){var m=x.m,w=setWinner(m),","function mWin(m){return m.st==='done'&&(m.w==='a'||m.w==='b')?m.w:setWinner(m);}\nfunction tvRes(t,x){var m=x.m,w=mWin(m),")
R("v=live?lvOf(m):null,w=done?setWinner(m):null,","v=live?lvOf(m):null,w=done?mWin(m):null,")
# layar TV: nomor meja tampil untuk partai yang sudah dipanggil, bukan hanya yang LIVE
R("lb=L?[m.live&&m.tb?'Meja '+m.tb:'',","lb=L?[m.tb?'Meja '+m.tb:'',")
R(":(d?'Selesai':(m.set?'Set '+m.set:''));\n return '<div class=\"rw'",":(d?'Selesai':[m.tb?'▶ Meja '+m.tb:'',m.set?'Set '+m.set:''].filter(Boolean).join(' · '));\n return '<div class=\"rw'")
open(dst,'w',encoding='utf-8').write(s);print('ok',dst)
