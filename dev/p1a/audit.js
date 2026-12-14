/* ---------------- Audit Log (patch P1a) ----------------
   Riwayat perubahan disimpan di IndexedDB "dominox_audit", TERPISAH dari data turnamen,
   sehingga Undo/restore tidak menghapus riwayat. Setiap catatan diberi hash berantai
   (SHA-256 bila tersedia). Rantai hash hanya MENDETEKSI perubahan/penghapusan catatan;
   orang yang menguasai perangkat tetap bisa menulis ulang seluruh rantai. */
var AUD={ready:null,db:null,q:Promise.resolve(),last:null,prev:null,src:null,err:'',mem:[],MAX:10000,PRUNE:1000,VMAX:2000,CMAX:40};
var AUD_SKIP={timeUp:1};
var AUD_LBL={turnamen_baru:'Turnamen dibuat',turnamen_hapus:'Turnamen dihapus',peserta_tambah:'Peserta ditambah',peserta_hapus:'Peserta dihapus',peserta_ubah:'Data peserta diubah',checkin:'Check-in',pembayaran:'Pembayaran',grup_zona:'Grup/zona diubah',pelanggaran:'Pelanggaran',skor_input:'Skor diisi',skor_ubah:'Skor diubah',hasil_batal:'Hasil dibatalkan',panggil_meja:'Partai dipanggil ke meja',meja_ubah:'Meja diubah',jadwal_buat:'Jadwal dibuat',jadwal_hapus:'Jadwal dihapus',jadwal_ubah:'Jadwal diubah',bagan_buat:'Bagan KO dibuat',bagan_hapus:'Bagan KO dihapus',bagan_ubah:'Bagan KO diubah',klasemen_ubah:'Pengaturan klasemen/undian',konfigurasi_ubah:'Konfigurasi diubah',antrean_ubah:'Antrean diubah',sinkron_ubah:'Pengaturan sinkron',publik_ubah:'Link publik',rekap_ubah:'Rekap musim',undo:'Undo',restore:'Restore',backup:'Backup',terima_file:'Terima file',sinkron_masuk:'Sinkron masuk',sinkron_gabung:'Gabung sinkron',lain:'Perubahan lain'};
var AUD_PRI=['hasil_batal','skor_ubah','skor_input','turnamen_hapus','turnamen_baru','peserta_hapus','peserta_tambah','pelanggaran','grup_zona','peserta_ubah','pembayaran','checkin','bagan_hapus','bagan_buat','jadwal_hapus','jadwal_buat','jadwal_ubah','bagan_ubah','meja_ubah','klasemen_ubah','konfigurasi_ubah','rekap_ubah','sinkron_ubah','publik_ubah','panggil_meja','antrean_ubah','lain'];
function idbReq(r){return new Promise(function(res,rej){r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error);};});}
function idbDone(tx){return new Promise(function(res,rej){tx.oncomplete=function(){res();};tx.onerror=function(){rej(tx.error);};tx.onabort=function(){rej(tx.error||new Error('dibatalkan'));};});}
function audOpen(){if(AUD.ready)return AUD.ready;
 AUD.ready=new Promise(function(res){try{if(!window.indexedDB){AUD.err='IndexedDB tidak tersedia';res(null);return;}
  var r=indexedDB.open('dominox_audit',1);
  r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains('log')){var s=d.createObjectStore('log',{keyPath:'seq'});s.createIndex('id','id',{unique:true});}
   if(!d.objectStoreNames.contains('imp'))d.createObjectStore('imp',{keyPath:'id'});if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'k'});};
  r.onsuccess=function(){AUD.db=r.result;res(AUD.db);};r.onerror=function(){AUD.err=String(r.error&&r.error.message||'IndexedDB gagal dibuka');res(null);};
 }catch(e){AUD.err=e.message||String(e);res(null);}});
 return AUD.ready;}
function audCanon(e){return JSON.stringify([e.seq,e.id,e.at,e.dev,e.actor,e.type,e.module,e.tid,e.ref,e.note,e.src,e.auto,e.n,e.sum,e.changes,e.ph]);}
async function audHashOf(e,alg){var s=audCanon(e);if(alg!=='fnv'){try{if(window.crypto&&crypto.subtle){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return {alg:'sha256',h:Array.from(new Uint8Array(b)).map(function(x){return ('0'+x.toString(16)).slice(-2);}).join('')};}}catch(x){}}
 return {alg:'fnv',h:h32(s)};}
async function audMeta(d,k){var m=await idbReq(d.transaction('meta').objectStore('meta').get(k));return m?m.v:null;}
function audWrite(e){AUD.q=AUD.q.then(audOpen).then(async function(d){
  if(!d){AUD.mem.push(e);if(AUD.mem.length>300)AUD.mem.shift();return;}
  if(!AUD.last)AUD.last=(await audMeta(d,'last'))||{seq:0,h:'0'};
  e.seq=AUD.last.seq+1;e.ph=AUD.last.h;var H=await audHashOf(e);e.alg=H.alg;e.h=H.h;
  var tx=d.transaction(['log','meta'],'readwrite');tx.objectStore('log').add(e);tx.objectStore('meta').put({k:'last',v:{seq:e.seq,h:e.h}});await idbDone(tx);
  AUD.last={seq:e.seq,h:e.h};
  var first=(await audMeta(d,'first'))||{seq:0,h:'0'};if(e.seq-first.seq>AUD.MAX)await audPrune(d,first);
 }).catch(function(err){AUD.err=(err&&err.message)||String(err);AUD.last=null;});return AUD.q;}
/* batas penyimpanan: catatan tertua dibuang per 1000, titik awal rantai baru disimpan sebagai jangkar */
async function audPrune(d,first){var cut=first.seq+AUD.PRUNE,e=await idbReq(d.transaction('log').objectStore('log').get(cut));if(!e)return;
 var pr=(await audMeta(d,'pruned'))||0,tx=d.transaction(['log','meta'],'readwrite');tx.objectStore('log').delete(IDBKeyRange.upperBound(cut));
 tx.objectStore('meta').put({k:'first',v:{seq:cut,h:e.h,at:Date.now()}});tx.objectStore('meta').put({k:'pruned',v:pr+(cut-first.seq)});await idbDone(tx);}
function audActor(){var z=null;try{var o=zDev();z=o?o.z:null;}catch(e){}return {role:pinSet()?(isLocked()?'terkunci':'admin'):'tanpa_pin',zone:z,name:null};}
/* ---- potret data per item untuk membandingkan sebelum/sesudah ---- */
function audKo(K,tag,put){if(!K||!K.rounds)return;var meta={};Object.keys(K).forEach(function(k){if(k!=='rounds'&&k!=='third')meta[k]=K[k];});meta.ids=[];
 K.rounds.forEach(function(r){r.forEach(function(m){meta.ids.push(m.id);put('k:'+tag+':'+m.id,m);});});if(K.third){meta.ids.push(K.third.id);put('k:'+tag+':'+K.third.id,K.third);}put('K:'+tag,meta);}
function audSnap(D){var S={};if(!D)return S;var put=function(k,v){S[k]=JSON.stringify(v===undefined?null:v);};
 if(D.seasons)put('S',D.seasons);
 (D.tours||[]).forEach(function(t){var pre='t:'+t.id+'|',P2=function(k,v){put(pre+k,v);};P2('@',1);
  Object.keys(t).forEach(function(k){if(['matches','ko','kop','kos','parts','wait','id'].indexOf(k)<0)P2('T:'+k,t[k]);});
  (t.parts||[]).forEach(function(x){P2('p:'+x.id,x);});(t.matches||[]).forEach(function(m){P2('m:'+m.id,m);});if(t.wait)P2('W',t.wait);
  audKo(t.ko,'ko',P2);audKo(t.kop,'kop',P2);(t.kos||[]).forEach(function(K,z){audKo(K,'kos'+z,P2);});});
 return S;}
function audReset(){try{AUD.prev=audSnap(db);}catch(e){AUD.prev=null;}}
function audCap(v){var s=JSON.stringify(v);return s&&s.length>AUD.VMAX?{_dipotong:true,ukuran:s.length}:v;}
function audFields(b,a){if(b&&a&&typeof b==='object'&&typeof a==='object'&&!Array.isArray(b)&&!Array.isArray(a)){var B={},A={},F=[];
  Object.keys(Object.assign({},b,a)).forEach(function(f){if(JSON.stringify(b[f])!==JSON.stringify(a[f])){F.push(f);B[f]=audCap(b[f]===undefined?null:b[f]);A[f]=audCap(a[f]===undefined?null:a[f]);}});return {f:F,b:B,a:A};}
 return {f:null,b:audCap(b),a:audCap(a)};}
var AUD_RES={st:1,sa:1,sb:1,w:1,sets:1,aggA:1,aggB:1,agg:1,ta:1};
function audClassM(bo,ao,F){var has=function(o){return F.some(function(f){return o[f];});};
 if(has(AUD_RES)){if(bo.st&&bo.st!=='pending'&&ao.st==='pending')return 'hasil_batal';if((!bo.st||bo.st==='pending')&&ao.st&&ao.st!=='pending')return 'skor_input';return 'skor_ubah';}
 if(F.indexOf('live')>=0&&ao.live&&!bo.live)return 'panggil_meja';
 if(F.indexOf('tb')>=0||F.indexOf('live')>=0)return 'meja_ubah';
 if(has({round:1,no:1,a:1,b:1,group:1,a0:1,b0:1,set:1,r:1,i:1}))return 'jadwal_ubah';
 return 'meja_ubah';}
function audClassP(F){var only=function(o){return F.every(function(f){return o[f];});};
 if(only({here:1,hereAt:1}))return 'checkin';if(only({paid:1,payM:1,paidAt:1,paidAmt:1,fee:1,payNote:1}))return 'pembayaran';if(only({group:1,zone:1}))return 'grup_zona';if(F.indexOf('dq')>=0)return 'pelanggaran';return 'peserta_ubah';}
function audClassT(k){if(k==='viol')return 'pelanggaran';if(/^(expenses|feeAmt|bank|accNo|accName)$/.test(k))return 'pembayaran';if(/^(crit|lots|lotLog|kocok|kocokLog|stCols|pts)$/.test(k))return 'klasemen_ubah';
 if(/^(refs|tables|tableMap|tableMapManual|tableMode|tableBorrow|autoCall)$/.test(k))return 'meja_ubah';if(/^(roundTimes|startTime|roundMins|cycle)$/.test(k))return 'jadwal_ubah';if(/^(zones|zg|groups|zname|znames)$/.test(k))return 'grup_zona';
 if(/^(sync|zsync)$/.test(k))return 'sinkron_ubah';if(k==='pub')return 'publik_ubah';return 'konfigurasi_ubah';}
var AUD_MOD={turnamen_baru:'turnamen',turnamen_hapus:'turnamen',peserta_tambah:'peserta',peserta_hapus:'peserta',peserta_ubah:'peserta',checkin:'peserta',pembayaran:'pembayaran',grup_zona:'grup',pelanggaran:'pelanggaran',skor_input:'skor',skor_ubah:'skor',hasil_batal:'skor',panggil_meja:'meja',meja_ubah:'meja',jadwal_buat:'jadwal',jadwal_hapus:'jadwal',jadwal_ubah:'jadwal',bagan_buat:'bagan',bagan_hapus:'bagan',bagan_ubah:'bagan',klasemen_ubah:'klasemen',konfigurasi_ubah:'konfigurasi',antrean_ubah:'antrean',sinkron_ubah:'sinkron',publik_ubah:'publik',rekap_ubah:'rekap',lain:'lain'};
function audTourOf(tid){return (db.tours||[]).find(function(x){return x.id===tid;})||null;}
function audChange(c,A,B){var k=c.k,bar=k.indexOf('|'),tid=bar>0?k.slice(2,bar):null,sub=bar>0?k.slice(bar+1):k,kind=sub.charAt(0),bo=c.op==='add'?null:JSON.parse(A[k]),ao=c.op==='del'?null:JSON.parse(B[k]),D=audFields(bo,ao),type='lain',ref=sub.indexOf(':')>0?sub.slice(sub.indexOf(':')+1):null,ctx=null,t=tid?audTourOf(tid):null;
 if(D.f&&D.f.length&&D.f.every(function(f){return AUD_SKIP[f];}))return null;
 if(sub==='@')type=c.op==='add'?'turnamen_baru':c.op==='del'?'turnamen_hapus':'lain';
 else if(kind==='T')type=audClassT(ref);
 else if(kind==='p'){type=c.op==='add'?'peserta_tambah':c.op==='del'?'peserta_hapus':audClassP(D.f||[]);var pp=ao||bo;ctx={nama:pp&&pp.name};}
 else if(kind==='m'||kind==='k'){var mm=ao||bo;type=c.op==='add'?'jadwal_buat':c.op==='del'?'jadwal_hapus':audClassM(bo,ao,D.f||[]);
  if(kind==='k'&&c.op!=='upd')type=c.op==='add'?'bagan_buat':'bagan_hapus';if(kind==='k')ref=ref.split(':').pop();
  var ia=mm.a||mm.pa||mm.a0,ib=mm.b||mm.pb||mm.b0;ctx={A:t&&ia?pname(t,ia):null,B:t&&ib?pname(t,ib):null,s0:bo?[bo.sa,bo.sb,bo.st]:null,s1:ao?[ao.sa,ao.sb,ao.st]:null,label:kind==='m'?('R'+mm.round+(mm.group?' Grup '+mm.group:'')+(mm.set?' Set '+mm.set:'')):('KO '+sub.split(':')[1]+(mm.r?' babak '+mm.r:'')+(mm.i!=null?' partai '+(mm.i+1):''))};}
 else if(kind==='K'){type=c.op==='add'?'bagan_buat':c.op==='del'?'bagan_hapus':'bagan_ubah';}
 else if(kind==='W')type='antrean_ubah';else if(sub==='S')type='rekap_ubah';
 var o={k:k,op:c.op,type:type,tid:tid,ref:ref,b:D.b,a:D.a};if(D.f)o.f=D.f;if(ctx)o.ctx=ctx;return o;}
function audNote(type,c,n,src){var s=(src&&src.note)?src.note:(AUD_LBL[type]||type);
 if(c&&!(src&&src.note)){var x=c.ctx||{};if(x.A||x.B)s+=' · '+(x.label?x.label+': ':'')+(x.A||'?')+' vs '+(x.B||'?');else if(x.nama)s+=' · '+x.nama;else if(c.ref&&c.k.indexOf('|T:')>0)s+=' · '+c.ref;
  var sk=function(v){return v?(v[2]&&v[2]!=='done'&&v[2]!=='pending'?v[2].toUpperCase():(v[0]!=null?v[0]:'-')+'–'+(v[1]!=null?v[1]:'-')):'-';};
  if(/^(skor|hasil)/.test(type)&&x.s1)s+=' · '+(x.s0&&x.s0[2]&&x.s0[2]!=='pending'?sk(x.s0)+' → ':'')+(x.s1[2]==='pending'?'kosong':sk(x.s1));}
 if(n>1)s+=' (+'+(n-1)+' perubahan terkait)';return s;}
function audTrack(silent){if(!AUD.prev){audReset();return;}var src=AUD.src;AUD.src=null;
 try{var B=audSnap(db),A=AUD.prev,raw=[];Object.keys(B).forEach(function(k){if(!(k in A))raw.push({k:k,op:'add'});else if(A[k]!==B[k])raw.push({k:k,op:'upd'});});Object.keys(A).forEach(function(k){if(!(k in B))raw.push({k:k,op:'del'});});
  AUD.prev=B;
  /* turnamen dibuat/dihapus: cukup satu ringkasan, bukan semua isinya */
  var whole={};raw.forEach(function(c){if(/\|@$/.test(c.k)&&c.op!=='upd')whole[c.k.split('|')[0]]=c.op;});
  var ch=[];raw.forEach(function(c){var tk=c.k.split('|')[0];if(whole[tk]&&!/\|@$/.test(c.k))return;var x=audChange(c,A,B);if(x)ch.push(x);});
  if(!ch.length&&!(src&&src.force))return;
  var sum={};ch.forEach(function(c){sum[c.type]=(sum[c.type]||0)+1;});
  var pri=null;for(var i=0;i<AUD_PRI.length&&!pri;i++)for(var j=0;j<ch.length;j++)if(ch[j].type===AUD_PRI[i]){pri=ch[j];break;}
  if(pri&&pri.type==='turnamen_baru'||pri&&pri.type==='turnamen_hapus'){var nk=pri.k.split('|')[0]+'|T:name',nv=B[nk]||A[nk];pri.ctx={nama:nv?JSON.parse(nv):null};}
  var type=src?src.type:(pri?pri.type:'lain'),e={id:uid(),at:Date.now(),dev:devId(),actor:audActor(),type:type,module:src?(src.module||'data'):(AUD_MOD[type]||'lain'),tid:pri?pri.tid:(src&&src.tid||null),ref:pri?pri.ref:null,
   note:audNote(src?type:(pri?pri.type:'lain'),pri,ch.length,src),src:src?src.type:null,auto:!!(silent&&!src),n:ch.length,sum:sum,changes:ch.length>AUD.CMAX?ch.slice(0,AUD.CMAX):ch};
  audWrite(e);}catch(err){AUD.err='audit: '+(err&&err.message||err);audReset();}}
/* aksi tanpa perubahan data (backup, dll.) */
function audEvent(type,note,extra){var e={id:uid(),at:Date.now(),dev:devId(),actor:audActor(),type:type,module:(extra&&extra.module)||'data',tid:(extra&&extra.tid)||null,ref:null,note:note||AUD_LBL[type]||type,src:type,auto:!!(extra&&extra.auto),n:0,sum:{},changes:[]};audWrite(e);}
function audSrc(type,note,o){AUD.src=Object.assign({type:type,note:note||null,force:true},o||{});}
async function audAll(store){var d=await audOpen();if(!d)return store==='log'?AUD.mem.slice():[];return idbReq(d.transaction(store).objectStore(store).getAll());}
async function audVerify(){await AUD.q;var d=await audOpen();if(!d)return {ok:false,err:AUD.err||'IndexedDB tidak tersedia',count:AUD.mem.length};
 var first=(await audMeta(d,'first'))||{seq:0,h:'0'},last=(await audMeta(d,'last'))||{seq:0,h:'0'},all=await audAll('log'),ps=first.seq,ph=first.h,bad=[];
 all.sort(function(a,b){return a.seq-b.seq;});
 for(var i=0;i<all.length;i++){var e=all[i];if(e.seq!==ps+1)bad.push({seq:e.seq,why:'ada '+(e.seq-ps-1)+' catatan hilang sebelum ini'});if(e.ph!==ph)bad.push({seq:e.seq,why:'rantai hash tidak cocok'});
  var H=await audHashOf(e,e.alg);if(H.h!==e.h)bad.push({seq:e.seq,why:'isi catatan berubah'});ps=e.seq;ph=e.h;}
 if(last.seq!==ps)bad.push({seq:last.seq,why:'catatan terakhir hilang'});
 return {ok:!bad.length,count:all.length,from:first.seq+1,to:ps,pruned:(await audMeta(d,'pruned'))||0,bad:bad,note:'Deteksi perubahan saja; bukan jaminan tidak bisa dimanipulasi.'};}
async function audExport(){var log=await audAll('log'),imp=await audAll('imp'),d=await audOpen(),first=d?await audMeta(d,'first'):null;return {v:1,dev:devId(),first:first,entries:log,imported:imp};}
async function audImport(A){if(!A||!Array.isArray(A.entries))return 0;var d=await audOpen();if(!d)return 0;var mine=await audAll('log'),have={};mine.forEach(function(e){have[e.id]=1;});
 var list=A.entries.concat(A.imported||[]).filter(function(e){return e&&e.id&&!have[e.id];}),tx=d.transaction('imp','readwrite'),st=tx.objectStore('imp');
 list.forEach(function(e){var x=Object.assign({},e);x.impAt=Date.now();x.impFrom=A.dev||null;st.put(x);});await idbDone(tx);return list.length;}
/* lim: hanya N catatan terakhir (dipakai backup Google Drive otomatis/manual agar ukuran file tetap kecil) */
async function audWithLog(o,lim){try{var a=await Promise.race([audExport(),new Promise(function(r){setTimeout(function(){r(null);},2500);})]);
 if(a&&lim&&a.entries.length>lim){a.entries.sort(function(x,y){return x.seq-y.seq;});a.partial={total:a.entries.length,kept:lim};a.entries=a.entries.slice(-lim);a.imported=[];}
 else if(a&&lim){a.imported=[];}if(a)o.audit=a;}catch(e){}return o;}
audOpen();
