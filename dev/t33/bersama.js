/* ================= T33: hapus untuk semua HP, tempat sampah 30 hari, penolakan server ================= */
function acUnmark(room){var o=acSeen();delete o[room];try{localStorage.setItem('dxo_acseen',JSON.stringify(o));}catch(e){}}
function syDrop(t){db.tours=db.tours.filter(function(x){return x.id!==t.id;});if(db.cur===t.id)db.cur=db.tours[0]?db.tours[0].id:null;}
function syForget(room){acUnmark(room);delete SY.sig[room];['dxo_sig_','dxo_lastcf_','dxo_gr_'].forEach(function(k){try{localStorage.removeItem(k+room);}catch(e){}});}
async function safeQuiet(reason,note){try{return await Promise.race([safeSnap(reason,note),new Promise(function(r){setTimeout(function(){r(null);},4000);})]);}catch(e){return null;}}
/* server menjawab "sudah dihapus": keluarkan dari HP ini, salinan pengaman dibuat dulu */
async function syGone(t){var room=t.sync.room,was=db.cur===t.id;
 if(!(await safeQuiet('hapus_turnamen','Dihapus oleh Super Admin: '+t.name))){try{localStorage.setItem('dxo_syoff_'+room,'1');}catch(e){}
  toast('Turnamen "'+t.name+'" sudah dihapus Super Admin. Data di HP ini dibiarkan karena salinan pengaman tidak bisa dibuat; sinkronnya dimatikan.',9000);return;}
 syDrop(t);syForget(room);audSrc('turnamen_hapus','Turnamen dihapus Super Admin dari semua HP: '+t.name+' · kode '+room,{module:'sinkron',tid:t.id});save(true);
 if(was){[].forEach.call(document.querySelectorAll('.dlg'),function(d){d.remove();});V='home';}
 lockUI();if(TV.on)tvDraw(true);else if(!document.querySelector('.dlg'))render();
 toast('🗑️ "'+t.name+'" dihapus oleh Super Admin untuk semua HP. Salinannya ada di Data & backup → Cadangan manual → Salinan pengaman.',9000,true);toast.lockUntil=Date.now()+5000;}
/* server membuang perubahan di luar wewenang: isi HP dikembalikan ke isi server */
async function syReset(t,cut){var room=t.sync.room,g=await rpc('dxo_room_get',{p_room:room});g=g&&g[0];if(!g||!g.snap||!g.snap.id)return t;
 await safeQuiet('gabung_sinkron','Sebelum dikembalikan ke isi server: '+t.name);var i=db.tours.findIndex(function(x){return x.id===t.id;});if(i<0)return t;
 var S=g.snap;S.sync=t.sync;db.tours[i]=S;sigInit(S);syLast(room,g.snap_event||0);SY.replay=SY.replay||{};SY.replay[room]=1;SY.redraw=1;
 toast('🚫 Ditolak server: '+cut.join(', ')+' tidak termasuk wewenang peran Anda. Data dikembalikan ke isi server.',8000,true);toast.lockUntil=Date.now()+4000;return S;}
DX.delTour=async function(){var t=cur();if(!t)return;var g=gOf(t),on=!!(t.sync&&t.sync.room),own=on&&g&&g.role==='owner';
 var how=!own?(await confirmBox('Hapus turnamen "'+t.name+'" dari HP ini?'+(on?' Turnamen tetap ada di server dan di HP panitia lain. Hanya Super Admin yang bisa menghapusnya untuk semua HP.':' Turnamen ini belum tersimpan online.'),'Hapus')?'hp':null):
  await new Promise(function(res){var d=dialog('<h3 style="margin:0 0 6px">Hapus "'+esc(t.name)+'"</h3><button style="width:100%" data-all>Hapus di semua HP</button><p class="mut" style="margin:4px 0 12px;font-size:13px">Hilang dari HP semua panitia dan link publiknya ditutup. Bisa dipulihkan selama 30 hari.</p><button class="ghost" style="width:100%" data-hp>Hapus dari HP ini saja</button><p class="mut" style="margin:4px 0 12px;font-size:13px">Tetap ada di server dan di HP panitia lain.</p><button class="ghost" style="width:100%" data-c>Batal</button>',function(b,close){
   [['[data-all]','all'],['[data-hp]','hp'],['[data-c]',null]].forEach(function(x){b.querySelector(x[0]).onclick=function(){close();res(x[1]);};});});d.addEventListener('click',function(e){if(e.target===d)res(null);});});
 if(!how||!db.tours.some(function(x){return x.id===t.id;}))return;
 if(how==='all'&&!navigator.onLine){toast('Butuh sinyal untuk menghapus di semua HP.',4000);return;}
 if(!(await safeSnapT('hapus_turnamen','Sebelum hapus turnamen: '+t.name)))return;
 if(how==='all'){try{if(syOn(t))await syPush(t);}catch(e){}
  try{await rpc('dxo_room_del',{p_room:t.sync.room});}catch(e){toast('⚠ Belum terhapus: '+(e.message||e),6000);return;}}
 syDrop(t);if(how==='all')syForget(t.sync.room);save();lockUI();render();
 toast(how==='all'?'Dihapus di semua HP. Bisa dipulihkan 30 hari lewat Data & backup → Sinkron online → Tempat sampah.':'Turnamen dihapus dari HP ini.'+(on?' Bisa diambil lagi lewat Data & backup → Sinkron online.':' Bisa dikembalikan lewat Data & backup → Salinan pengaman.'),6500);if(on)acSync();};
async function trLoad(){try{AC.trash=await rpc('dxo_my_trash',{})||[];}catch(e){}}
function trCard(){var L=AC.trash||[];if(!L.length)return '';
 return '<p class="mut" style="margin:0 0 6px">🗑️ Tempat sampah (dihapus permanen setelah 30 hari):</p><div class="list" style="margin-bottom:10px">'+L.map(function(r){var d=Math.max(1,Math.ceil((r.until-Date.now())/864e5));
  return '<div class="it"><div class="nm grow"><b>'+esc(r.name||r.room)+'</b><span class="mut" style="font-size:12px">sisa '+d+' hari</span></div><button class="sm sec" onclick="DX.trBack(\''+esc(r.room)+'\')">Pulihkan</button></div>';}).join('')+'</div>';}
DX.trBack=async function(room){var r=(AC.trash||[]).find(function(x){return x.room===room;});if(!r)return;if(!navigator.onLine){toast('Tidak ada sinyal.');return;}
 try{await rpc('dxo_room_restore',{p_room:room});AC.trash=AC.trash.filter(function(x){return x.room!==room;});await acFetch(r);toast('✓ Dipulihkan: '+(r.name||room)+'. HP panitia lain mengambilnya lagi otomatis.',5000);syKick(200);acSync();}catch(e){toast('⚠ '+(e.message||e),5000);}render();};
