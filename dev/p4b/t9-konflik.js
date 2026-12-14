const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FS=require('./fakesync.js');
const FILE=process.env.F||'index-baseline.html',BASE='http://127.0.0.1:8765/';const R=[];const EXPECT_FIX=!!process.env.FIX;
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const sync=async(...ps)=>{for(let r=0;r<2;r++)for(const p of ps){await p.evaluate(()=>window.DX.syNow());await p.waitForTimeout(900);}};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const srv=FS();const errs=[];
 const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',acceptDownloads:true});await c.route('**/rest/v1/rpc/*',srv.h);await c.route('**/realtime/**',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await p.waitForTimeout(400);return p;};
 const A=await mk(),B=await mk();
 await act(A,"db.tours.unshift({id:'TZ',name:'Uji Konflik',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,zones:2,third:true,koSets:'1',parts:[],matches:[],ko:null});db.cur='TZ';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});t.zg={A:0,B:1};D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
 await A.evaluate(()=>window.DX.sendZone(0));await A.waitForTimeout(1200);const room=await get(A,"return t.sync.room");
 await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',room);await B.click('.dlg [data-s]');await B.waitForTimeout(1000);await B.click('.dlg [data-z=""]');await B.waitForTimeout(1200);
 const res=(p,id)=>get(p,"var m=t.matches.find(m=>m.id==='"+id+"');return m.st==='pending'?'kosong':m.sa+'-'+m.sb");
 // 1. dua HP mengisi skor BERBEDA untuk partai yang sama sebelum sinkron
 await act(A,"var m=t.matches.find(m=>m.id==='M0');m.sa=101;m.sb=90;m.st='done';m.at=Date.now();");
 await act(B,"var m=t.matches.find(m=>m.id==='M0');m.sa=95;m.sb=101;m.st='done';m.at=Date.now();");
 await sync(A,B);const a0=await res(A,'M0'),b0=await res(B,'M0');console.log('Partai sama, skor beda → A:',a0,'| B:',b0);
 if(!EXPECT_FIX)ok('(baseline) bukti: kedua HP akhirnya BERBEDA tanpa peringatan',a0!==b0,{a0,b0});
 else{const ca=await A.evaluate(()=>window.__dxo.conflicts?window.__dxo.conflicts().length:-1),cb=await B.evaluate(()=>window.__dxo.conflicts?window.__dxo.conflicts().length:-1);
  ok('Konflik terdeteksi di kedua HP, tidak ada nilai yang ditimpa diam-diam',a0==='101-90'&&b0==='95-101'&&ca===1&&cb===1,{a0,b0,ca,cb});
  ok('Peringatan konflik tampil',/konflik skor/i.test(await A.textContent('#view')));
  // A memilih nilai HP lain (95-101)
  await A.click('[data-konf]');await A.waitForTimeout(300);await A.click('.dlg [data-pick="theirs"]');await A.waitForTimeout(500);await sync(A,B);
  const a1=await res(A,'M0'),b1=await res(B,'M0');const c2=[await A.evaluate(()=>window.__dxo.conflicts().length),await B.evaluate(()=>window.__dxo.conflicts().length)];
  ok('Setelah dipilih: kedua HP sama dan konflik hilang di kedua HP',a1==='95-101'&&b1==='95-101'&&c2[0]===0&&c2[1]===0,{a1,b1,c2});
  // pilih HP ini
  await act(A,"var m=t.matches.find(m=>m.id==='M1');m.sa=80;m.sb=101;m.st='done';m.at=Date.now();");await act(B,"var m=t.matches.find(m=>m.id==='M1');m.sa=101;m.sb=70;m.st='done';m.at=Date.now();");
  await sync(A,B);await B.click('[data-konf]');await B.waitForTimeout(300);await B.click('.dlg [data-pick="mine"]');await B.waitForTimeout(500);await sync(B,A);
  const r2=[await res(A,'M1'),await res(B,'M1'),await A.evaluate(()=>window.__dxo.conflicts().length),await B.evaluate(()=>window.__dxo.conflicts().length)];
  ok('Pilih "HP ini" menyebar ke HP lain, konflik selesai',r2[0]==='101-70'&&r2[1]==='101-70'&&r2[2]===0&&r2[3]===0,r2);
 }
 // 2. koreksi biasa (B mengubah skor yang sudah dilihatnya dari A) bukan konflik
 await act(A,"var m=t.matches.find(m=>m.id==='M2');m.sa=101;m.sb=50;m.st='done';m.at=Date.now();");await sync(A,B);
 await act(B,"var m=t.matches.find(m=>m.id==='M2');m.sa=101;m.sb=55;m.at=Date.now();");await sync(B,A);
 const k=[await res(A,'M2'),await res(B,'M2')];ok('Koreksi biasa dari HP lain diterima tanpa konflik',k[0]==='101-55'&&k[1]==='101-55'&&(!EXPECT_FIX||await A.evaluate(()=>window.__dxo.conflicts().length)===0),k);
 // 3. KO: dua HP mengisi partai KO BERBEDA bersamaan
 await act(A,"t.matches.forEach(m=>{if(m.st==='pending'){m.sa=100;m.sb=90;m.st='done';m.at=Date.now();}});D.buildKO(t);");await sync(A,B);
 const hasKo=await get(B,"return !!(t.ko&&t.ko.rounds)");
 await act(A,"var x=t.ko.rounds[0][0];x.sa=101;x.sb=10;x.st='done';x.at=Date.now();");await act(B,"var x=t.ko.rounds[0][1];x.sa=101;x.sb=20;x.st='done';x.at=Date.now();");
 await sync(A,B);const kr=p=>get(p,"return t.ko.rounds[0].slice(0,2).map(x=>x.st==='pending'?'kosong':x.sa+'-'+x.sb).join(' | ')");const ka=await kr(A),kb=await kr(B);console.log('KO → A:',ka,'| B:',kb);
 if(!EXPECT_FIX)ok('(baseline) bukti: skor KO hilang/berbeda',!(ka==='101-10 | 101-20'&&kb==='101-10 | 101-20'),{hasKo,ka,kb});
 else ok('KO: kedua skor tersimpan di kedua HP',ka==='101-10 | 101-20'&&kb==='101-10 | 101-20',{ka,kb});
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
