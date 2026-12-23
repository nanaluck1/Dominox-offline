# T28: akun Google + Tim Panitia (Super Admin = pembuat turnamen), PIN tetap cadangan
# pakai: python3 apply_t28.py <src index.html> <dst> [GOOGLE_CLIENT_ID]
import sys
src,dst=sys.argv[1],sys.argv[2];GCID=sys.argv[3] if len(sys.argv)>3 else ''
assert all(c.isalnum() or c in '-._' for c in GCID)
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)

# ---- hak akses: peran Google ikut menentukan admin / operator / terkunci ----
R("function isAdmin(){return !pinSet()||(UNLOCKED&&!OPS.cur);}",
  "function isAdmin(){if(OPS.cur)return false;if(UNLOCKED)return true;var g=gMode();if(g)return g==='admin';return !pinSet();}")
R("function isLocked(){return pinSet()&&!UNLOCKED&&!OPS.cur;}",
  "function isLocked(){if(OPS.cur||UNLOCKED)return false;var g=gMode();if(g)return g==='lock';return pinSet();}")
R("b.innerHTML=pinSet()?","b.innerHTML=(pinSet()||gOf(cur()))?")
R("function render(){try{thReady(cur());}catch(e){}head();","function render(){try{thReady(cur());}catch(e){}try{gApply();}catch(e){}head();")
R("else if(V==='ops')h=vOps();","else if(V==='ops')h=vOps();else if(V==='tim')h=vTim();")
R("TITLES={ops:'Operator',","TITLES={tim:'Tim Panitia',ops:'Operator',")
# tombol gembok: akun Google dulu bila turnamen dilindungi Tim Panitia
R("DX.lockTap=function(){if(!pinSet()){","function lockTap0(){if(!pinSet()){")
i=s.find("function lockTap0(){");j=s.find("\n",s.find("opLogin(act.find(function(o){return o.id===id;}));",i))
blk=s[i:j]
s=s[:j]+"\nDX.lockTap=function(){if(gOf(cur())&&!UNLOCKED&&!(OPS.cur&&!OPS.cur.g)){DX.gAcct();return;}lockTap0();};"+s[j:]
# ---- audit: catat akun Google pelaku ----
R("function audActor(){var z=null;try{var o=zDev();z=o?o.z:null;}catch(e){}if(typeof OPS!=='undefined'&&OPS.cur)return {role:'op_'+OPS.cur.role,zone:z,name:OPS.cur.name,opId:OPS.cur.id};",
  "function audActor(){var z=null;try{var o=zDev();z=o?o.z:null;}catch(e){}var gs=null,gm=null;try{gs=gSess();gm=gMode();}catch(e){}if(typeof OPS!=='undefined'&&OPS.cur)return {role:'op_'+OPS.cur.role,zone:z,name:OPS.cur.name,opId:OPS.cur.id,email:OPS.cur.g&&gs?gs.email:undefined};if(gm==='admin'&&!UNLOCKED&&gs){var g0=gOf(cur());return {role:'g_'+g0.role,zone:z,name:gs.name||gs.email,email:gs.email};}")
R("tanpa_pin:'Tanpa PIN',","tanpa_pin:'Tanpa PIN',g_owner:'Super Admin',g_admin:'Admin',g_zona:'Admin Zona',")
# ---- server: kirim sesi Google bersama setiap permintaan ----
R("headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args),signal:c.signal});var tx=await r.text();\n  if(!r.ok){var m='';try{m=JSON.parse(tx).message;}catch(e){}",
  "headers:gHdr({apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'}),body:JSON.stringify(args),signal:c.signal});var tx=await r.text();\n  if(!r.ok){var m='';try{m=JSON.parse(tx).message;}catch(e){}if(r.status===401&&gSess()){try{localStorage.removeItem('dxo_gs');}catch(e){}}")
R("try{for(var i=0;i<T.length;i++){var t=T[i];try{kfInitBase(t);syPBase(t);}catch(e){}",
  "try{for(var i=0;i<T.length;i++){var t=T[i];await gTick(t);try{kfInitBase(t);syPBase(t);}catch(e){}")
R("catch(e){toast('⚠ Gagal gabung: '+(e.message||e),5000);}}",
  "catch(e){var M0=e.message||String(e);if(/akun Google/.test(M0)&&!gSess()){toast('Turnamen ini dilindungi Tim Panitia — masuk dengan Google dulu.',4000);gLogin(function(){syJoinCode(c);});return;}toast('⚠ Gagal gabung: '+M0,5000);}}")
R("render();toast('✓ Tergabung · '+R.name);syKick(200);}","render();toast('✓ Tergabung · '+R.name);syKick(200);gRefresh(R).catch(function(){});}")
# ---- kartu di Lainnya → Pengaturan ----
R("'Wasit','Tema','Operator',","'Wasit','Tema','Tim Panitia','Operator',")
R(" h+=syCard(t);\n"," h+=syCard(t);\n h+=gCard(t);\n")

G=r'''
/* ================= T28: akun Google & Tim Panitia ================= */
var GCID='__GCID__';/* Google OAuth Client ID (Web) untuk https://nanaluck1.github.io */
var G_ROLES={owner:{n:'Super Admin',d:'Semua hak admin + mengatur Tim Panitia (siapa boleh apa).'},admin:{n:'Admin',d:'Semua hak admin turnamen: skor, peserta, bagan, pengaturan. Tidak bisa mengatur Tim Panitia.'},zona:{n:'Admin Zona',d:'Admin untuk satu zona.'},skor:{n:'Operator Skor',d:OP_ROLES.skor.d},peserta:{n:'Operator Peserta',d:OP_ROLES.peserta.d},wasit:{n:'Wasit',d:OP_ROLES.wasit.d},tv:{n:'Layar TV',d:'Hanya melihat (laptop/TV), tidak bisa mengubah.'}};
function gSess(){try{var o=JSON.parse(localStorage.getItem('dxo_gs')||'null');return o&&o.token?o:null;}catch(e){return null;}}
function gHdr(h){var s=gSess();if(s)h['x-dxo-sesi']=s.token;return h;}
function gInfo(room){try{return JSON.parse(localStorage.getItem('dxo_gr_'+room)||'null');}catch(e){return null;}}
function gInfoSet(room,o){try{localStorage.setItem('dxo_gr_'+room,JSON.stringify(o));}catch(e){}}
/* peran perangkat ini di turnamen t (null = turnamen tanpa Tim Panitia) */
function gOf(t){if(!t||!t.sync||!t.sync.room)return null;var i=gInfo(t.sync.room);if(!i||!i.owned)return null;var s=gSess();if(!s||i.email!==s.email)return {owned:true,owner:i.owner,role:null};return i;}
function gMode(){if(UNLOCKED||(OPS.cur&&!OPS.cur.g))return null;var g=gOf(cur());if(!g)return null;var r=g.role;return r==='owner'||r==='admin'||r==='zona'?'admin':(r==='skor'||r==='peserta'||r==='wasit')?'op':'lock';}
function gNums(a){return (a||[]).map(Number).filter(function(x){return x>0;}).sort(function(a,b){return a-b;});}
function gApply(){if(UNLOCKED||(OPS.cur&&!OPS.cur.g))return;var t=cur(),g=gOf(t),m=gMode(),s=gSess();
 if(m==='op'){var o={id:'g:'+s.email,g:1,name:g.name||s.name||s.email,role:g.role,tables:gNums(g.tables),groups:(g.groups||[]).slice(),active:true};if(!OPS.cur||JSON.stringify(OPS.cur)!==JSON.stringify(o))OPS.cur=o;}
 else if(OPS.cur&&OPS.cur.g)OPS.cur=null;
 if(g&&g.role==='zona'&&g.z!=null&&t){var z=zDev();if(!z||z.tid!==t.id||z.z!==g.z){try{localStorage.setItem(ZKEY,JSON.stringify({tid:t.id,z:g.z}));}catch(e){}}}
 document.body.classList.toggle('opmode',!!OPS.cur);document.body.classList.toggle('locked',isLocked());}
async function gRefresh(t){if(!t||!t.sync)return null;var room=t.sync.room,old=gInfo(room)||{},r=await rpc('dxo_me',{p_room:room});if(!r)return null;r.at=Date.now();gInfoSet(room,r);SY.gAt=SY.gAt||{};SY.gAt[room]=Date.now();
 var k=function(x){return JSON.stringify([!!x.owned,x.owner||null,x.role||null,x.email||null,x.z==null?null:x.z,x.tables||[],x.groups||[]]);};
 if(k(old)!==k(r)){var c=cur();if(c&&c.id===t.id&&r.owned&&r.email&&old.role!==r.role)toast(r.role?'👤 Peran Anda di turnamen ini: '+G_ROLES[r.role].n:'🚫 Akun '+r.email+' tidak terdaftar di Tim Panitia turnamen ini',4500);render();}return r;}
async function gTick(t){SY.gAt=SY.gAt||{};var room=t.sync.room;if(Date.now()-(SY.gAt[room]||0)<60000)return;SY.gAt[room]=Date.now();try{await gRefresh(t);}catch(e){}}
var GSI=null;function gsiLoad(){if(window.google&&google.accounts&&google.accounts.id)return Promise.resolve();if(GSI)return GSI;GSI=new Promise(function(res,rej){var x=document.createElement('script');x.src='https://accounts.google.com/gsi/client';x.async=true;x.onload=function(){res();};x.onerror=function(){GSI=null;rej(new Error('gsi'));};document.head.appendChild(x);});return GSI;}
function gLogin(cb){if(!navigator.onLine){toast('Butuh sinyal untuk masuk dengan Google.');return;}
 if(localStorage.getItem('dxo_g_uji')){dialog('<h3 style="margin:0 0 8px">Masuk (mode uji)</h3><input id="gU" type="email" placeholder="email@gmail.com"><div class="row" style="margin-top:10px"><button class="ghost grow" data-c>Batal</button><button class="grow" data-y>Masuk</button></div>',function(b,close){b.querySelector('[data-c]').onclick=close;b.querySelector('[data-y]').onclick=function(){var e=b.querySelector('#gU').value.trim();close();gAuth('uji:'+e,cb);};});return;}
 if(!GCID){toast('Login Google belum disiapkan (Client ID belum diisi).',4000);return;}
 dialog('<h3 style="margin:0 0 6px">Masuk dengan Google</h3><p class="mut" style="margin-top:0">Pakai akun Gmail yang didaftarkan Super Admin di Tim Panitia.</p><div id="gBtn" style="min-height:46px;display:flex;justify-content:center;align-items:center"><span class="mut">Memuat…</span></div><button class="ghost" style="width:100%;margin-top:12px" data-c>Batal</button>',function(b,close){b.querySelector('[data-c]').onclick=close;
  gsiLoad().then(function(){google.accounts.id.initialize({client_id:GCID,callback:function(r){close();gAuth(r.credential,cb);},auto_select:false,cancel_on_tap_outside:true,ux_mode:'popup'});var el=b.querySelector('#gBtn');el.innerHTML='';google.accounts.id.renderButton(el,{theme:'filled_blue',size:'large',shape:'pill',text:'signin_with',locale:'id',width:260});})
  .catch(function(){var el=b.querySelector('#gBtn');if(el)el.innerHTML='<span class="mut">Gagal memuat Google. Periksa sinyal lalu coba lagi.</span>';});});}
async function gAuth(cred,cb){toast('Memeriksa akun…');try{var r=await fetch(API_URL+'/auth/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential:cred})}),j={};try{j=await r.json();}catch(e){}if(!r.ok)throw new Error(j.message||('HTTP '+r.status));
 localStorage.setItem('dxo_gs',JSON.stringify({token:j.token,email:j.email,name:j.name||'',pic:j.pic||'',at:Date.now()}));
 try{audEvent('google_masuk','Masuk dengan Google: '+j.email,{module:'akun'});}catch(e){}
 toast('✓ Masuk sebagai '+j.email,3500);var t=cur();if(t&&t.sync){try{await gRefresh(t);}catch(e){}}render();if(cb)cb();}catch(e){toast('⚠ Gagal masuk: '+(e.message||e),5000);}}
DX.gLogin=function(){gLogin();};
DX.gOut=async function(){var s=gSess();if(!s)return;if(!(await confirmBox('Keluar dari akun Google '+s.email+'? Di turnamen yang dilindungi Tim Panitia, HP ini kembali ke mode lihat.','Keluar')))return;
 try{await fetch(API_URL+'/auth/logout',{method:'POST',headers:{'x-dxo-sesi':s.token}});}catch(e){}try{localStorage.removeItem('dxo_gs');}catch(e){}try{google.accounts.id.disableAutoSelect();}catch(e){}
 if(OPS.cur&&OPS.cur.g)OPS.cur=null;try{audEvent('google_keluar','Keluar dari akun Google: '+s.email,{module:'akun'});}catch(e){}toast('Keluar dari akun Google');render();lockUI();};
function gPin(){if(OPS.cur&&OPS.cur.g)OPS.cur=null;var act=opList().filter(function(o){return o.active;});if(!act.length){adminLogin();return;}
 dialog('<h3 style="margin:0 0 8px">Masuk dengan PIN</h3><div style="display:grid;gap:8px"><button data-who="">Admin utama</button>'+act.map(function(o){return '<button class="sec" data-who="'+esc(o.id)+'">'+esc(o.name)+' · '+esc(OP_ROLES[o.role].n)+'</button>';}).join('')+'<button class="ghost" data-c>Batal</button></div>',
  function(b,close){b.querySelector('[data-c]').onclick=close;[].forEach.call(b.querySelectorAll('[data-who]'),function(x){x.onclick=function(){close();var id=x.dataset.who;if(!id)adminLogin();else opLogin(act.find(function(o){return o.id===id;}));};});});}
DX.gAcct=function(){var t=cur(),g=gOf(t),s=gSess();
 dialog('<h3 style="margin:0 0 6px">Akun & hak akses</h3><p class="mut" style="margin-top:0">'+(s?'Masuk sebagai <b>'+esc(s.email)+'</b><br>Peran di turnamen ini: <b>'+esc(g&&g.role?G_ROLES[g.role].n:'tidak terdaftar')+'</b>':'Turnamen ini dilindungi <b>Tim Panitia</b>. Masuk dengan akun Google yang didaftarkan Super Admin.')+'</p><div style="display:grid;gap:8px">'+
  (s?'<button class="sec" data-a="sw">Ganti akun Google</button><button class="ghost" data-a="out">Keluar dari akun Google</button>':'<button data-a="in">Masuk dengan Google</button>')+
  (pinSet()&&gMode()!=='admin'?'<button class="ghost" data-a="pin">Pakai PIN (cadangan tanpa sinyal)</button>':'')+'<button class="ghost" data-a="x">Tutup</button></div>',
  function(b,close){[].forEach.call(b.querySelectorAll('[data-a]'),function(x){x.onclick=function(){close();var a=x.dataset.a;if(a==='in'||a==='sw')gLogin();else if(a==='out')DX.gOut();else if(a==='pin')gPin();};});});};
function gAvatar(s){return '<span style="flex:none;width:38px;height:38px;border-radius:50%;background:#4285f4;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:17px">'+esc((s.name||s.email||'?').charAt(0).toUpperCase())+'</span>';}
function gCard(t){var s=gSess(),h='<div class="card"><h2>👑 Tim Panitia & akun Google</h2>';
 h+=s?'<div class="it" style="align-items:center;gap:10px;margin-bottom:10px">'+gAvatar(s)+'<div class="nm grow" style="min-width:0"><b>'+esc(s.name||s.email)+'</b><span class="mut" style="font-size:12px">'+esc(s.email)+'</span></div><button class="sm ghost" onclick="DX.gOut()">Keluar</button></div>'
  :'<p class="mut" style="margin-top:0">Masuk dengan akun Google supaya hak akses Anda mengikuti daftar Tim Panitia di semua HP — tanpa berbagi PIN.</p><button style="width:100%;margin-bottom:10px" onclick="DX.gLogin()">Masuk dengan Google</button>';
 if(!t)return h+'<p class="mut" style="margin:0">Buka sebuah turnamen untuk mengatur Tim Panitia-nya.</p></div>';
 var info=t.sync?gInfo(t.sync.room):null,g=gOf(t);
 if(g){h+='<p class="mut" style="margin:0 0 10px">Turnamen ini dilindungi Tim Panitia. Super Admin: <b>'+esc(g.owner)+'</b>'+(s?'<br>Peran Anda: <b>'+esc(g.role?G_ROLES[g.role].n:'tidak terdaftar')+'</b>':'')+'</p>';
  if(g.role==='owner')h+='<button style="width:100%" onclick="DX.go(\'tim\')">Kelola Tim Panitia</button>';
  else if(!s)h+='<p class="mut" style="margin:0">Masuk dengan akun Google yang terdaftar untuk bisa mengubah data.</p>';}
 else if(t.sync&&!localStorage.getItem('dxo_adm_'+t.sync.room))h+='<p class="mut" style="margin:0">Tim Panitia hanya bisa diaktifkan dari HP pembuat turnamen (admin utama).</p>';
 else if(isAdmin())h+='<p class="mut" style="margin:0 0 10px">Aktifkan supaya hanya akun Google yang Anda daftarkan yang bisa melihat dan mengubah turnamen ini di HP lain, sesuai perannya (Admin, Admin Zona, Operator Skor, Operator Peserta, Wasit, Layar TV). Akun Anda menjadi <b>Super Admin</b>. PIN tetap bisa dipakai sebagai cadangan di HP ini saat tidak ada sinyal.'+(t.sync?'':' Sinkron online ikut dinyalakan.')+'</p><button style="width:100%" onclick="DX.gClaim()">Aktifkan Tim Panitia</button>';
 return h+'</div>';}
DX.gClaim=async function(){var t=cur();if(!t)return;if(!navigator.onLine){toast('Butuh sinyal untuk mengaktifkan Tim Panitia.');return;}
 if(!gSess()){gLogin(function(){DX.gClaim();});return;}
 if(!(await confirmBox('Aktifkan Tim Panitia untuk "'+t.name+'"? Akun '+gSess().email+' menjadi Super Admin. HP panitia lain harus masuk dengan akun Google yang Anda daftarkan untuk bisa melihat atau mengubah turnamen ini.','Aktifkan')))return;
 try{if(!t.sync){toast('Menyalakan sinkron online…');await syCreate(t);}
  var r=await rpc('dxo_room_claim',{p_room:t.sync.room,p_admin:localStorage.getItem('dxo_adm_'+t.sync.room)});r.at=Date.now();gInfoSet(t.sync.room,r);
  try{audEvent('tim_aktif','Tim Panitia diaktifkan · Super Admin '+r.owner,{module:'akun'});}catch(e){}
  toast('👑 Tim Panitia aktif · Anda Super Admin',3500);TIM.room=null;setView('tim');}catch(e){toast('⚠ Gagal: '+(e.message||e),5000);}};
/* ---- menu Kelola Tim Panitia (khusus Super Admin) ---- */
var TIM={room:null,list:null,busy:false,err:''};
function timScope(t,m){if(m.role==='zona')return m.z==null?'':(isZ(t)?zName(t,m.z):'Zona '+(m.z+1));if(m.role==='skor'||m.role==='wasit'){var a=[],T=gNums(m.tables);if(T.length)a.push('Meja '+opRangeText(T));if(m.groups&&m.groups.length)a.push('Grup '+m.groups.join(', '));return a.length?a.join(' · '):'Semua meja';}return '';}
async function timLoad(){var t=cur();if(!t||!t.sync)return;TIM.busy=true;TIM.err='';try{TIM.list=await rpc('dxo_team_list',{p_room:t.sync.room})||[];TIM.room=t.sync.room;}catch(e){TIM.err=e.message||String(e);if(!TIM.list)TIM.list=[];}TIM.busy=false;if(V==='tim')render();}
DX.timLoad=function(){TIM.list=null;render();timLoad();};
function vTim(){var back='<button class="ghost" style="margin-bottom:10px" onclick="DX.go(\'lain\')">← Lainnya</button>',t=cur(),g=gOf(t);
 if(!t||!g||g.role!=='owner')return back+'<div class="card empty"><b>👑 Hanya Super Admin</b>Menu ini untuk akun Google pembuat turnamen setelah Tim Panitia diaktifkan (☰ Lainnya → Pengaturan → Tim Panitia).</div>';
 var room=t.sync.room;if(TIM.room!==room){TIM.room=room;TIM.list=null;}if(TIM.list===null&&!TIM.busy)setTimeout(timLoad,0);
 var L=TIM.list||[],h=back+'<div class="card"><h2>👑 Tim Panitia</h2><p class="mut" style="margin-top:0">Super Admin: <b>'+esc(g.owner)+'</b> (Anda). Anggota cukup masuk dengan akun Google di HP-nya lalu gabung dengan kode <b>'+esc(room)+'</b> (☰ Lainnya → Data & backup → Sinkron online → Gabung dengan kode). Perubahan peran berlaku di HP mereka dalam ±1 menit. Akun yang tidak terdaftar tidak bisa melihat atau mengubah turnamen ini.</p>'+
  (TIM.err?'<p style="color:#c0392b;margin:0 0 8px">⚠ '+esc(TIM.err)+'</p>':'')+
  (TIM.list===null?'<p class="mut">Memuat…</p>':L.length?'<div class="list">'+L.map(function(m,i){var sc=timScope(t,m);return '<div class="it" style="align-items:flex-start"><div class="nm grow" style="min-width:0"><b>'+esc(m.name||m.email)+'</b><span class="mut" style="font-size:12px">'+esc(m.email)+' · '+esc((G_ROLES[m.role]||{n:m.role}).n)+(sc?' · '+esc(sc):'')+'</span></div><button class="sm sec" onclick="DX.timEdit('+i+')">Ubah</button></div>';}).join('')+'</div>':'<p class="mut">Belum ada anggota. Tambahkan email Gmail panitia lain.</p>')+
  '<button style="width:100%;margin-top:10px" onclick="DX.timEdit(-1)">+ Tambah anggota</button><button class="ghost" style="width:100%;margin-top:8px" onclick="DX.timLoad()">Muat ulang</button></div>';
 h+='<div class="card"><h2>Peran</h2><div class="list">'+Object.keys(G_ROLES).map(function(k){return '<div class="it" style="align-items:flex-start"><div class="nm grow"><b>'+esc(G_ROLES[k].n)+'</b><span class="mut" style="font-size:12px">'+esc(G_ROLES[k].d)+'</span></div></div>';}).join('')+'</div><p class="mut" style="margin:10px 0 0;font-size:12px">PIN admin & operator di masing-masing HP tetap bisa dipakai sebagai cadangan saat tidak ada sinyal; perubahannya terkirim setelah HP itu masuk dengan akun Google yang terdaftar.</p></div>';
 h+='<div class="card"><h2>Nonaktifkan Tim Panitia</h2><p class="mut" style="margin-top:0">Turnamen kembali terbuka untuk siapa pun yang tahu kode gabung, seperti sebelumnya. Daftar anggota tetap tersimpan bila diaktifkan lagi.</p><button class="ghost" style="width:100%" onclick="DX.timOff()">Nonaktifkan</button></div>';
 return h;}
function timRange(v){var o=[];String(v||'').split(/[,\s]+/).forEach(function(p){var m=p.match(/^(\d+)(?:[-–](\d+))?$/);if(!m)return;var a=+m[1],b=m[2]?+m[2]:a;if(b<a){var x=a;a=b;b=x;}for(var k=a;k<=b&&o.length<300;k++)if(o.indexOf(k)<0)o.push(k);});return o.sort(function(a,b){return a-b;});}
DX.timEdit=function(i){var t=cur(),m=i>=0&&TIM.list?TIM.list[i]:null,ZN=isZ(t)?zCount(t):0;
 var roles=Object.keys(G_ROLES).filter(function(k){return k!=='owner'&&(k!=='zona'||ZN);});
 var lab=function(x){return '<label class="mut" style="display:block;margin:10px 0 4px;font-size:13px">'+x+'</label>';};
 dialog('<h3 style="margin:0 0 4px">'+(m?'Ubah anggota':'Tambah anggota')+'</h3>'+lab('Email Google (Gmail)')+'<input id="tmE" type="email" autocapitalize="off" placeholder="nama@gmail.com" value="'+esc(m?m.email:'')+'"'+(m?' readonly':'')+'>'+
  lab('Nama (opsional)')+'<input id="tmN" maxlength="60" value="'+esc(m?m.name:'')+'">'+lab('Peran')+'<select id="tmR">'+roles.map(function(k){return '<option value="'+k+'"'+(m&&m.role===k?' selected':'')+'>'+esc(G_ROLES[k].n)+'</option>';}).join('')+'</select>'+
  '<div id="tmZw">'+lab('Zona')+'<select id="tmZ">'+Array.from({length:ZN},function(_,z){return '<option value="'+z+'"'+(m&&m.z===z?' selected':'')+'>'+esc(zName(t,z))+'</option>';}).join('')+'</select></div>'+
  '<div id="tmTw">'+lab('Meja (kosong = semua meja)')+'<input id="tmT" inputmode="numeric" placeholder="mis. 1-5, 8" value="'+esc(m?opRangeText(gNums(m.tables)):'')+'">'+lab('Grup (opsional)')+'<input id="tmG" placeholder="mis. A, B" value="'+esc(m&&m.groups?m.groups.join(', '):'')+'"></div>'+
  '<p id="tmD" class="mut" style="font-size:12px;margin:8px 0 0"></p><div class="row" style="margin-top:14px">'+(m?'<button class="ghost" data-del>Hapus</button>':'')+'<button class="ghost grow" data-c>Batal</button><button class="grow" data-s>Simpan</button></div>',
  function(b,close){var q=function(s){return b.querySelector(s);},upd=function(){var r=q('#tmR').value;q('#tmZw').style.display=r==='zona'?'':'none';q('#tmTw').style.display=r==='skor'||r==='wasit'?'':'none';q('#tmD').textContent=G_ROLES[r].d;};q('#tmR').onchange=upd;upd();
   q('[data-c]').onclick=close;
   if(m)q('[data-del]').onclick=async function(){if(!(await confirmBox('Hapus '+m.email+' dari Tim Panitia? HP-nya langsung tidak bisa melihat atau mengubah turnamen ini.','Hapus')))return;close();try{await rpc('dxo_team_del',{p_room:t.sync.room,p_email:m.email});try{audEvent('tim_hapus','Tim Panitia: hapus '+m.email,{module:'akun'});}catch(e){}toast('Dihapus: '+m.email);}catch(e){toast('⚠ '+(e.message||e),5000);}DX.timLoad();};
   q('[data-s]').onclick=async function(){var e=q('#tmE').value.trim().toLowerCase(),r=q('#tmR').value;if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(e)){toast('Email tidak valid.');return;}
    var a={p_room:t.sync.room,p_email:e,p_role:r,p_name:q('#tmN').value.trim(),p_z:r==='zona'?+q('#tmZ').value:null,p_tables:r==='skor'||r==='wasit'?timRange(q('#tmT').value):[],p_groups:r==='skor'||r==='wasit'?q('#tmG').value.split(/[,\s]+/).map(function(x){return x.trim().toUpperCase();}).filter(Boolean):[]};
    q('[data-s]').disabled=true;try{await rpc('dxo_team_set',a);try{audEvent('tim_atur','Tim Panitia: '+e+' → '+G_ROLES[r].n,{module:'akun'});}catch(x){}close();toast('✓ Tersimpan: '+e+' · '+G_ROLES[r].n,3000);DX.timLoad();}catch(x){q('[data-s]').disabled=false;toast('⚠ '+(x.message||x),5000);}};});};
DX.timOff=async function(){var t=cur();if(!t||!t.sync)return;if(!(await confirmBox('Nonaktifkan Tim Panitia? Siapa pun yang tahu kode gabung bisa ikut lagi seperti sebelumnya.','Nonaktifkan')))return;
 try{await rpc('dxo_room_release',{p_room:t.sync.room});await gRefresh(t);try{audEvent('tim_nonaktif','Tim Panitia dinonaktifkan',{module:'akun'});}catch(e){}toast('Tim Panitia dinonaktifkan');setView('lain');}catch(e){toast('⚠ '+(e.message||e),5000);}};
'''.replace('__GCID__',GCID)
R("function lockTap0(){",G.strip("\n")+"\nfunction lockTap0(){")
R("window.__dxo={","window.__dxo={gRefresh:function(){return gRefresh(cur());},")
open(dst,'w',encoding='utf-8').write(s)
print('ok',dst)
