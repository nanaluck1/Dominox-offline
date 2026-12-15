/* ---------------- Pemulihan aman (patch P4c) ----------------
   - Isi backup/file dicek dulu sebelum dipulihkan (bkCheck).
   - Sebelum restore, terima file, gabung sinkron, hapus turnamen, dan kembalikan salinan,
     seluruh data HP disimpan sebagai salinan pengaman di IndexedDB "dominox_safe" (5 terakhir).
   - Setelah data lama dipulihkan, sinkron turnamen itu dimatikan di HP ini agar data lama
     tidak terkirim dan menimpa HP lain; admin bisa menyalakannya lagi. */
var SAFE={ready:null,MAX:5};
function safeOpen(){if(SAFE.ready)return SAFE.ready;SAFE.ready=new Promise(function(res){try{if(!window.indexedDB){res(null);return;}var r=indexedDB.open('dominox_safe',1);
 r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains('snap'))r.result.createObjectStore('snap',{keyPath:'id'});};r.onsuccess=function(){res(r.result);};r.onerror=function(){res(null);};}catch(e){res(null);}});return SAFE.ready;}
function safeSum(D){return (D.tours||[]).map(function(t){var M=t.matches||[];return {name:t.name,p:(t.parts||[]).length,m:M.length,d:M.filter(function(m){return m.st&&m.st!=='pending';}).length};});}
async function safeAll(){var d=await safeOpen();if(!d)return [];var L=await idbReq(d.transaction('snap').objectStore('snap').getAll());return L.sort(function(a,b){return b.at-a.at;});}
async function safeSnap(reason,note){var d=await safeOpen();if(!d)return null;var js=JSON.stringify(db),e={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),reason:reason,note:note||'',dev:devId(),size:js.length,sum:safeSum(db),db:js};
 var tx=d.transaction('snap','readwrite');tx.objectStore('snap').put(e);await idbDone(tx);var L=await safeAll();if(L.length>SAFE.MAX){var tx2=d.transaction('snap','readwrite');L.slice(SAFE.MAX).forEach(function(x){tx2.objectStore('snap').delete(x.id);});await idbDone(tx2);}return e.id;}
/* tunggu maksimal 4 detik; bila gagal, tanya pengguna apakah tetap lanjut */
async function safeSnapT(reason,note){var id=null;try{id=await Promise.race([safeSnap(reason,note),new Promise(function(r){setTimeout(function(){r(null);},4000);})]);}catch(e){id=null;}
 if(id)return true;return await confirmBox('Salinan pengaman tidak bisa dibuat di HP ini (penyimpanan penuh atau tidak didukung). Tetap lanjutkan tanpa salinan pengaman?','Tetap lanjutkan');}
/* pemeriksaan isi backup */
function bkCheck(d,o){var err=[],warn=[],add=function(a,m){if(a.indexOf(m)<0&&a.length<12)a.push(m);};
 if(!d||typeof d!=='object'||!Array.isArray(d.tours)){err.push('Bukan file backup DominoX Offline (daftar turnamen tidak ditemukan).');return {err:err,warn:warn};}
 if(o&&o.v>1)add(warn,'File dibuat oleh versi aplikasi yang lebih baru; sebagian data mungkin tidak dikenali.');
 if(!d.tours.length)add(warn,'Backup tidak berisi turnamen.');
 var tids={};d.tours.forEach(function(t,i){var nm=(t&&t.name)||('Turnamen #'+(i+1));if(!t||typeof t!=='object'||!t.id){add(err,nm+': tidak punya ID.');return;}
  if(tids[t.id])add(err,'ID turnamen ganda: '+nm+'.');tids[t.id]=1;
  if(!Array.isArray(t.parts)){add(err,nm+': daftar peserta rusak.');return;}if(t.matches!=null&&!Array.isArray(t.matches)){add(err,nm+': jadwal rusak.');return;}
  var pid={},noid=0,dup=0;t.parts.forEach(function(p){if(!p||!p.id){noid++;return;}if(pid[p.id])dup++;pid[p.id]=1;});
  if(noid)add(err,nm+': '+noid+' peserta tanpa ID.');if(dup)add(warn,nm+': '+dup+' peserta dengan ID ganda.');
  var mid={},mnoid=0,mdup=0,miss=0,bad=0;(t.matches||[]).forEach(function(m){if(!m||!m.id){mnoid++;return;}if(mid[m.id])mdup++;mid[m.id]=1;if((m.a&&!pid[m.a])||(m.b&&!pid[m.b]))miss++;
   if(m.st&&m.st!=='pending'&&((m.sa!=null&&m.sa!==''&&isNaN(+m.sa))||(m.sb!=null&&m.sb!==''&&isNaN(+m.sb))))bad++;});
  if(mnoid)add(err,nm+': '+mnoid+' partai tanpa ID.');if(mdup)add(err,nm+': '+mdup+' partai dengan ID ganda.');if(miss)add(warn,nm+': '+miss+' partai merujuk peserta yang tidak ada.');if(bad)add(warn,nm+': '+bad+' skor bukan angka.');
  [['Bagan KO',t.ko],['Bagan kedua',t.kop]].concat((Array.isArray(t.kos)?t.kos:[]).map(function(K,z){return ['Bagan zona '+(z+1),K];})).forEach(function(x){if(x[1]&&!Array.isArray(x[1].rounds))add(err,nm+': '+x[0]+' rusak.');});});
 return {err:err,warn:warn};}
function bkSumHTML(d,chk){var S=safeSum(d),p=0,m=0,dn=0;S.forEach(function(x){p+=x.p;m+=x.m;dn+=x.d;});
 return '<p style="margin:0 0 8px;font-size:13.5px">'+S.length+' turnamen · '+p+' peserta · '+m+' partai ('+dn+' sudah ada hasil)</p>'+(chk&&chk.warn.length?'<div class="warn" style="margin:0 0 8px;font-size:12.5px">⚠ '+chk.warn.map(esc).join('<br>⚠ ')+'</div>':'');}
function bkErr(chk,title){dialog('<h3 style="margin:0 0 6px">'+esc(title||'File tidak bisa dipulihkan')+'</h3><p class="mut" style="margin-top:0">Data di HP ini tidak diubah. Masalah yang ditemukan:</p><div class="warn" style="font-size:13px">'+chk.err.map(esc).join('<br>')+'</div><button style="width:100%;margin-top:10px" data-c>Tutup</button>',function(b,close){b.querySelector('[data-c]').onclick=close;});}
/* matikan sinkron turnamen yang baru dipulihkan dari data lama */
function safeSyncOff(tours){var n=[];(tours||[]).forEach(function(t){if(t&&t.sync&&t.sync.room&&!localStorage.getItem('dxo_syoff_'+t.sync.room)){try{localStorage.setItem('dxo_syoff_'+t.sync.room,'1');}catch(e){}n.push(t.name);}});return n;}
function safeSyncMsg(n){return n.length?' Sinkron online untuk '+n.join(', ')+' dimatikan di HP ini agar data lama tidak menimpa HP lain; nyalakan lagi di Lainnya → Data & backup bila memang ingin mengirim.':'';}
var SAFE_R={restore:'Sebelum restore',terima_file:'Sebelum terima file',gabung_sinkron:'Sebelum gabung sinkron',hapus_turnamen:'Sebelum hapus turnamen',kembalikan:'Sebelum kembalikan salinan'};
function safeCard(){return '<div class="card"><h2><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>Salinan pengaman</h2><p class="mut" style="margin-top:0">Dibuat otomatis sebelum restore, terima file, gabung sinkron, dan hapus turnamen (5 terakhir, hanya di HP ini). Pakai bila restore ternyata salah file.</p><div id="safeList"><p class="mut">Memuat…</p></div></div>';}
async function safeFill(){var el=$('safeList');if(!el)return;var L=await safeAll();if(!$('safeList'))return;
 el.innerHTML=L.length?'<div class="list">'+L.map(function(e){var p=0,m=0,dn=0;(e.sum||[]).forEach(function(x){p+=x.p;m+=x.m;dn+=x.d;});return '<div class="it" style="align-items:flex-start"><div class="nm grow" style="min-width:0"><b>'+esc(SAFE_R[e.reason]||e.reason)+'</b><span class="mut" style="font-size:12px">'+audTime(e.at).slice(0,16)+' · '+(e.sum||[]).length+' turnamen · '+p+' peserta · '+dn+'/'+m+' hasil'+(e.note?'<br>'+esc(e.note):'')+'</span></div><div style="display:grid;gap:6px"><button class="sm sec" data-safer="'+esc(e.id)+'">Kembalikan</button><button class="sm ghost" data-safed="'+esc(e.id)+'">Unduh</button></div></div>';}).join('')+'</div>':'<p class="mut" style="margin:0">Belum ada salinan pengaman.</p>';
 [].forEach.call(el.querySelectorAll('[data-safer]'),function(b){b.onclick=function(){safeRestore(b.dataset.safer);};});
 [].forEach.call(el.querySelectorAll('[data-safed]'),function(b){b.onclick=async function(){var e=(await safeAll()).find(function(x){return x.id===b.dataset.safed;});if(!e)return;dl(new Blob(['{"app":"dominox-offline","v":1,"at":"'+new Date(e.at).toISOString()+'","db":'+e.db+'}'],{type:'application/json'}),'dominox-salinan-'+stamp()+'.json');};});}
async function safeRestore(id){if(guard()||(typeof opDeny==='function'&&opDeny('safeRestore')))return;var e=(await safeAll()).find(function(x){return x.id===id;});if(!e)return;
 if(!(await confirmBox('Kembalikan SEMUA data di HP ini ke kondisi '+audTime(e.at).slice(0,16)+' ('+(SAFE_R[e.reason]||e.reason)+')? Data saat ini disimpan dulu sebagai salinan pengaman.','Kembalikan')))return;
 var D;try{D=JSON.parse(e.db);}catch(x){toast('Salinan rusak.');return;}var chk=bkCheck(D);if(chk.err.length){bkErr(chk,'Salinan tidak bisa dipakai');return;}
 if(!(await safeSnapT('kembalikan','Kondisi sebelum mengembalikan salinan '+audTime(e.at).slice(0,16))))return;
 db={v:1,tours:D.tours,cur:D.cur||null,seasons:D.seasons||[]};if(!cur())db.cur=db.tours[0]?db.tours[0].id:null;var off=safeSyncOff(db.tours);
 audSrc('restore','Kembalikan salinan pengaman '+audTime(e.at).slice(0,16)+' ('+(SAFE_R[e.reason]||e.reason)+')');save();render();
 toast('✓ Data dikembalikan ke '+audTime(e.at).slice(0,16)+'.'+safeSyncMsg(off),off.length?9000:4000);}
