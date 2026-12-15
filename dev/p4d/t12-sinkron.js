const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FS=require('./fakesync.js');
const FILE=process.env.F||'index-p4d-sinkron.html',BASE='http://127.0.0.1:8765/';const R=[];const BL=!!process.env.BL;
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const sync=async(...ps)=>{for(let r=0;r<2;r++)for(const p of ps){await p.evaluate(()=>window.DX.syNow());await p.waitForTimeout(900);}};
const part=(p,id)=>get(p,"var x=t.parts.find(p=>p.id==='"+id+"');return x?((x.here?'H':'-')+(x.paid?'B':'-')+':'+x.name):'TIDAK ADA'");
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const srv=FS();const errs=[];
 const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780},deviceScaleFactor:2});await c.route('**/rest/v1/rpc/*',srv.h);await c.route('**/realtime/**',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await p.waitForTimeout(400);return p;};
 const A=await mk(),B=await mk();
 if(!BL){await A.evaluate(()=>localStorage.setItem('dxo_devname','HP Utama'));await B.evaluate(()=>localStorage.setItem('dxo_devname','HP Zona 2'));}
 await act(A,"db.tours.unshift({id:'TZ',name:'Uji Sinkron',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,zones:2,parts:[],matches:[],ko:null,hereOn:true});db.cur='TZ';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});t.zg={A:0,B:1};D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
 await A.evaluate(()=>window.DX.sendZone(0));await A.waitForTimeout(1200);const code=await get(A,"return t.sync.room");
 await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',code);await B.click('.dlg [data-s]');await B.waitForTimeout(1000);await B.click('.dlg [data-z=""]');await B.waitForTimeout(1200);
 // peserta bersamaan
 await act(A,"var x=t.parts.find(p=>p.id==='P1');x.here=true;x.hereAt=Date.now();");await act(B,"var x=t.parts.find(p=>p.id==='P2');x.paid=true;x.paidAt=Date.now();");await sync(A,B);
 const r1=[await part(A,'P1'),await part(A,'P2'),await part(B,'P1'),await part(B,'P2')];
 if(BL){ok('(baseline) bukti: check-in/bayar bersamaan saling menghapus',!(r1[0][0]==='H'&&r1[1][1]==='B'&&r1[2][0]==='H'&&r1[3][1]==='B'),r1);}
 else{ok('Check-in di HP A + bayar di HP B bersamaan: keduanya ada di kedua HP',r1[0][0]==='H'&&r1[1][1]==='B'&&r1[2][0]==='H'&&r1[3][1]==='B',r1);
  await act(A,"var x=t.parts.find(p=>p.id==='P3');x.here=true;x.hereAt=Date.now();");await act(B,"var x=t.parts.find(p=>p.id==='P3');x.paid=true;x.paidAt=Date.now();");await sync(A,B);
  const r2=[await part(A,'P3'),await part(B,'P3')];ok('Peserta yang sama: check-in (A) dan bayar (B) digabung',r2[0].startsWith('HB')&&r2[1].startsWith('HB'),r2);
  await act(A,"t.parts=t.parts.filter(p=>p.id!=='P4');");await act(B,"var x=t.parts.find(p=>p.id==='P5');x.paid=true;x.paidAt=Date.now();");await sync(A,B);
  const r3=[await part(A,'P4'),await part(B,'P4'),await part(A,'P5')];ok('Hapus peserta di A + bayar di B: hapus menyebar, bayar sampai',r3[0]==='TIDAK ADA'&&r3[1]==='TIDAK ADA'&&r3[2][1]==='B',r3);
  await act(A,"t.parts.push({id:'P9',name:'Pasangan 9',group:'A'});");await act(B,"var x=t.parts.find(p=>p.id==='P6');x.name='Nama Baru 6';");await sync(A,B);
  const r4=[await part(B,'P9'),await part(A,'P6')];ok('Tambah peserta di A + ubah nama di B: keduanya sampai',r4[0]!=='TIDAK ADA'&&/Nama Baru 6/.test(r4[1]),r4);
  // status & riwayat
  await A.evaluate(()=>window.DX.go('lain'));await A.waitForTimeout(200);await A.click('[data-ls="data"]');await A.waitForTimeout(500);
  const card=await A.textContent('#view');ok('Kartu Status HP & Sinkron: nama HP, waktu simpan, HP lain bernama',/HP Utama/.test(card)&&/Terakhir tersimpan di HP/.test(card)&&/HP Zona 2/.test(card),card.slice(card.indexOf('Status HP'),card.indexOf('Status HP')+300));
  ok('Data kedua HP dinilai SAMA',/SAMA/.test(card));
  const H=await A.evaluate(()=>JSON.parse(localStorage.getItem('dxo_syhist')||'[]'));ok('Riwayat sinkron mencatat kirim & terima dari HP bernama',H.some(e=>e.dir==='out')&&H.some(e=>e.dir==='in'&&e.dn==='HP Zona 2'),H.slice(0,3));
  // beda data karena konflik → peringatan
  await act(A,"var m=t.matches.find(m=>m.id==='M0');m.sa=101;m.sb=1;m.st='done';m.at=Date.now();");await act(B,"var m=t.matches.find(m=>m.id==='M0');m.sa=2;m.sb=101;m.st='done';m.at=Date.now();");await sync(A,B);
  await B.evaluate(()=>window.DX.syNow());await B.waitForTimeout(900);await A.evaluate(()=>window.DX.syNow());await A.waitForTimeout(900);
  const st=await A.evaluate(()=>{const t=window.__dxo.db.tours[0];return document.querySelector('[data-systat]')?document.querySelector('[data-systat]').textContent:'';});
  await A.evaluate(()=>window.DX.go('lain'));await A.waitForTimeout(200);await A.click('[data-ls="data"]');await A.waitForTimeout(500);const card2=await A.textContent('#view');
  ok('Data berbeda antar-HP diperingatkan',/BEDA/.test(card2)&&/berbeda dengan HP Zona 2/.test(card2),card2.slice(card2.indexOf('Status HP'),card2.indexOf('Status HP')+400));
  await A.screenshot({path:'/home/claude/patch/test/p4d-status.png',fullPage:false});
  const kl=await A.evaluate(()=>window.__dxo.conflicts().map(c=>c.src));ok('Sumber konflik memakai nama HP',kl.includes('HP Zona 2'),kl);
 }
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
