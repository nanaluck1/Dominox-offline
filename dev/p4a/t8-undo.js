const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-p4a-undoaman.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,250):''));}
const act=(p,s,silent)=>p.evaluate(([s,si])=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save(si);},[s,!!silent]);
const snap=p=>p.evaluate(()=>{const c=v=>Array.isArray(v)?v.map(c):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>(o[k]=c(v[k]),o),{}):v;return JSON.stringify(c({t:window.__dxo.db.tours,s:window.__dxo.db.seasons||null}));});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await p.waitForTimeout(400);
 await act(p,"db.tours.unshift({id:'T1',name:'Uji Undo',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,tables:4,autoCall:true});db.cur='T1';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);");
 const undo=async()=>{await p.click('#undoBtn');await p.waitForTimeout(250);};
 const cases=[
  ['Isi skor',"var m=t.matches[0];m.sa=101;m.sb=90;m.st='done';m.at=Date.now();"],
  ['Ubah skor',"t.matches[0].sa=55;"],
  ['Kosongkan hasil',"var m=t.matches[0];m.sa=null;m.sb=null;m.st='pending';"],
  ['Panggil semua meja',"__CALLALL__"],
  ['Tambah peserta',"t.parts.push({id:'P9',name:'Pasangan 9',group:null});"],
  ['Hapus peserta di tengah (urutan kembali)',"t.parts.splice(2,1);"],
  ['Ubah nama peserta',"t.parts[0].name='Nama Baru';"],
  ['Ubah grup',"t.parts.forEach(p=>p.group=p.group==='A'?'B':'A');"],
  ['Buat ulang jadwal (semua partai diganti)',"D.genSchedule(t);"],
  ['Ubah konfigurasi',"t.venue='GOR';t.timeLimit=30;"],
  ['Hapus kunci konfigurasi',"delete t.venue;"],
  ['Rekap musim',"db.seasons=[{id:'S1',name:'Musim 1'}];"],
  ['Buat bagan KO',"t.matches.forEach(m=>{m.sa=100;m.sb=90;m.st='done';m.at=Date.now();m.live=false;});D.buildKO(t);"],
  ['Isi skor partai KO',"var x=t.ko.rounds[0][0];x.sa=100;x.sb=50;x.st='done';x.at=Date.now();"],
  ['Hapus bagan KO',"t.ko=null;"],
  ['Turnamen baru',"db.tours.push({id:'T2',name:'Kedua',format:'league',parts:[],matches:[]});"],
  ['Hapus turnamen',"db.tours=db.tours.filter(x=>x.id!=='T2');"]];
 for(const [n,code] of cases){const before=await snap(p);if(code==='__CALLALL__')await p.evaluate(()=>window.DX.callAll());else await act(p,code);const mid=await snap(p);await undo();const after=await snap(p);
  ok('Undo: '+n,after===before&&mid!==before,{berubah:mid!==before});await (code==='__CALLALL__'?p.evaluate(()=>window.DX.callAll()):act(p,code));}
 // beberapa langkah berturut-turut
 const base=await snap(p);for(let i=0;i<5;i++)await act(p,"t.matches[1].sa="+(10+i)+";t.parts[1].name='X"+i+"';");for(let i=0;i<5;i++)await undo();ok('Undo 5 langkah berturut-turut kembali ke awal',await snap(p)===base);
 // batas 30
 for(let i=0;i<31;i++)await act(p,"t.org='o"+i+"';");let n=0;while(await p.isVisible('#undoBtn')){await undo();n++;if(n>40)break;}ok('Batas Undo tetap 30 langkah',n===30,n);
 // konflik: data diubah lagi lewat sinkron (save senyap) sesudah aksi
 await act(p,"var m=t.matches[2];m.sa=80;m.sb=70;m.st='done';m.at=Date.now();t.parts[3].name='Lokal';");
 await act(p,"t.matches[2].sa=99;t.matches[2].at=Date.now()+1;",true);
 await undo();const r=await p.evaluate(()=>{const t=window.__dxo.db.tours[0];return {m:t.matches[2].sa,p:t.parts[3].name,toast:document.getElementById('toast').textContent};});
 ok('Konflik: partai yang diubah HP lain tidak disentuh, sisanya tetap dibatalkan',r.m===99&&r.p!=='Lokal'&&/sebagian/.test(r.toast),r);
 const L=await p.evaluate(()=>window.__dxo.audit.all());const u=L.sort((a,b)=>a.seq-b.seq).pop();ok('Undo sebagian tercatat di Riwayat',u.type==='undo'&&/tidak dibatalkan/.test(u.note),u.note);
 await p.reload();await p.waitForTimeout(400);ok('Data setelah Undo tersimpan permanen',await p.evaluate(()=>window.__dxo.db.tours[0].matches[2].sa)===99);
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
