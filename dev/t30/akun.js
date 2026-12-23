/* ================= T30: sinkron otomatis lewat akun Google =================
   Setelah masuk Google: turnamen yang belum selesai di HP ini diunggah otomatis, dan semua turnamen milik akun
   (atau tempat akun terdaftar di Tim Panitia) diambil otomatis. Data tetap tersimpan di HP; tanpa sinyal tetap jalan.
   dxo_acseen : kode ruang yang pernah ada di HP ini → tidak diambil ulang otomatis setelah dihapus dari HP. */
var AC={list:null,busy:null,err:'',at:0,tried:{}};
function acOn(){return !!gSess()&&!localStorage.getItem('dxo_acoff');}
function acSeen(){try{return JSON.parse(localStorage.getItem('dxo_acseen')||'{}')||{};}catch(e){return {};}}
function acMark(room){var o=acSeen();if(o[room])return;o[room]=1;try{localStorage.setItem('dxo_acseen',JSON.stringify(o));}catch(e){}}
function acMine(room){return !!(AC.list||[]).some(function(r){return r.room===room;});}
function acDone(t){try{var L=koList(t);if(L.length){var K=t.ko||(isZ(t)?null:t.kop);if(!K)return false;var R=resolveKO(t,K);return !!(R&&R.champ);}return t.format==='league'&&groupStageDone(t);}catch(e){return false;}}
/* ambil satu turnamen dari server; true = ada data baru di HP */
async function acFetch(r){var g=await rpc('dxo_room_get',{p_room:r.room});g=g&&g[0];if(!g||!g.snap||!g.snap.id)return false;var S=g.snap;S.sync={room:r.room,at:Date.now()};
 if(db.tours.some(function(x){return x.sync&&x.sync.room===r.room;}))return false;
 var L=db.tours.find(function(x){return x.id===S.id;});if(L&&L.sync)return false;
 if(L){if(!(await safeSnapT('gabung_sinkron','Sebelum digabung dengan data akun: '+L.name)))return false;
  L=db.tours.find(function(x){return x.id===S.id;});if(!L||L.sync)return false;
  L.sync={room:r.room,at:Date.now()};sigInit(S);mergeTour(L,S);}
 else{sigInit(S);db.tours.push(S);if(!cur())db.cur=S.id;}
 syLast(r.room,g.snap_event||0);acMark(r.room);try{localStorage.removeItem('dxo_syoff_'+r.room);}catch(e){}
 audSrc('sinkron_gabung','Turnamen dari akun Google: '+(S.name||'')+' · kode '+r.room,{module:'sinkron'});save(true);
 try{await gRefresh(db.tours.find(function(x){return x.id===S.id;}));}catch(e){}return true;}
function acSync(){if(AC.busy)return AC.busy;if(!acOn()||!navigator.onLine||SY.tvwin)return Promise.resolve(0);
 AC.busy=acRun().catch(function(e){AC.err=e.message||String(e);return 0;}).then(function(n){AC.busy=null;return n;});return AC.busy;}
async function acRun(){var me=gSess().email,L=await rpc('dxo_my_rooms',{})||[],got=0,up=0,bad='',i,same=function(){var s=gSess();return !!s&&s.email===me;};
 if(!same())return 0;AC.list=L;AC.at=Date.now();AC.err='';db.tours.forEach(function(t){if(t.sync&&t.sync.room)acMark(t.sync.room);});
 /* 1) ambil turnamen akun yang belum pernah ada di HP ini */
 for(i=0;i<L.length;i++){if(!same())return got;if(acSeen()[L[i].room])continue;try{if(await acFetch(L[i]))got++;}catch(e){bad=e.message||String(e);}}
 /* 2) turnamen yang sudah tersinkron sebelum login: catat ke akun ini (hanya HP pembuat) */
 var T=db.tours.slice();
 for(i=0;i<T.length;i++){var t=T[i],rm=t.sync&&t.sync.room,A=rm&&localStorage.getItem('dxo_adm_'+rm),k=me+'|'+rm;if(!A||acMine(rm)||AC.tried[k]||!same())continue;
  try{var ok=await rpc('dxo_room_link',{p_room:rm,p_admin:A});AC.tried[k]=1;if(ok)AC.list.push({room:rm,name:t.name,tid:t.id,role:'acct',updated:Date.now()});}catch(e){}}
 /* 3) unggah turnamen HP ini yang belum tersinkron dan belum selesai */
 if(!OPS.cur&&!isLocked())for(i=0;i<T.length;i++){var u=db.tours.find(function(x){return x.id===T[i].id;}),z=zDev();
  if(!u||u.sync||acDone(u)||(z&&z.tid===u.id)||L.some(function(r){return r.tid===u.id;})||!same())continue;
  try{var c=await syCreate(u);AC.list.push({room:c,name:u.name,tid:u.id,role:'acct',updated:Date.now()});up++;}catch(e){bad=e.message||String(e);}}
 AC.err=bad;if(got||up){toast('☁️ '+[got?got+' turnamen diambil dari akun':'',up?up+' turnamen diunggah ke akun':''].filter(Boolean).join(' · '),4000);syKick(200);
  var ae=document.activeElement;if(!document.querySelector('.dlg')&&!TV.on&&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))render();}
 return got+up;}
function acCard(){var s=gSess(),h='<div class="card"><h2><span id="acCard">☁️ Sinkron online · akun Google</span></h2>';
 if(!s)return h+'<p class="mut" style="margin-top:0">Masuk dengan Google supaya turnamen di HP ini otomatis tersimpan online dan muncul juga di HP lain yang memakai akun yang sama.</p><button style="width:100%" onclick="DX.gLogin()">Masuk dengan Google</button></div>';
 var on=acOn(),L=(AC.list||[]).filter(function(r){return !db.tours.some(function(t){return t.sync&&t.sync.room===r.room;});});
 h+='<p class="mut" style="margin-top:0">'+(on?'Sinkron otomatis <b>menyala</b> untuk '+esc(s.email)+'. Turnamen yang belum selesai diunggah sendiri; tanpa sinyal data tetap aman di HP dan dikirim saat sinyal kembali.':'Sinkron otomatis <b>dimatikan</b> di HP ini. Turnamen baru tidak diunggah.')+'</p>'+
  (AC.err?'<p style="color:#c0392b;margin:0 0 8px">⚠ '+esc(AC.err)+'</p>':'')+
  (L.length?'<p class="mut" style="margin:0 0 6px">Ada di akun, tidak ada di HP ini:</p><div class="list" style="margin-bottom:10px">'+L.map(function(r){return '<div class="it"><div class="nm grow"><b>'+esc(r.name||r.room)+'</b><span class="mut" style="font-size:12px">'+esc(r.room)+'</span></div><button class="sm sec" onclick="DX.acGet(\''+esc(r.room)+'\')">Ambil</button></div>';}).join('')+'</div>':'')+
  '<div class="row">'+(on?'<button class="ghost grow" onclick="DX.acNow()">Periksa sekarang</button>':'')+'<button class="ghost grow" onclick="DX.acToggle()">'+(on?'Matikan otomatis':'Nyalakan otomatis')+'</button></div>';
 return h+'</div>';}
DX.acNow=function(){if(!navigator.onLine){toast('Tidak ada sinyal.');return;}toast('Memeriksa akun…');return acSync().then(function(n){if(!n)toast(AC.err?'⚠ '+AC.err:'✓ Semua turnamen sudah sinkron');render();});};
DX.acToggle=function(){try{if(localStorage.getItem('dxo_acoff'))localStorage.removeItem('dxo_acoff');else localStorage.setItem('dxo_acoff','1');}catch(e){}render();if(acOn())acSync();};
DX.acGet=async function(room){var r=(AC.list||[]).find(function(x){return x.room===room;});if(!r)return;if(!navigator.onLine){toast('Tidak ada sinyal.');return;}
 try{toast(await acFetch(r)?'✓ Diambil: '+(r.name||room):'Turnamen ini sudah ada di HP.');render();syKick(200);}catch(e){toast('⚠ '+(e.message||e),5000);}};
setTimeout(acSync,1500);setInterval(acSync,300000);window.addEventListener('online',function(){setTimeout(acSync,1000);});
