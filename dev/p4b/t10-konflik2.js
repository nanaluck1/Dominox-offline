const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FS=require('./fakesync.js');const fs=require('fs');
const NEW=process.env.F||'index-p4b-konflik.html',OLD='index-baseline.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const sync=async(...ps)=>{for(let r=0;r<2;r++)for(const p of ps){await p.evaluate(()=>window.DX.syNow());await p.waitForTimeout(900);}};
const res=(p,id)=>get(p,"var m=t.matches.find(m=>m.id==='"+id+"');return m.st==='pending'?'kosong':m.sa+'-'+m.sb");
const nk=p=>p.evaluate(()=>window.__dxo.conflicts?window.__dxo.conflicts().length:-1);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 async function room(fa,fb){const srv=FS();const mk=async f=>{const c=await b.newContext({serviceWorkers:'block',acceptDownloads:true});await c.route('**/rest/v1/rpc/*',srv.h);await c.route('**/realtime/**',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(f+': '+e.message));await p.goto(BASE+f);await p.waitForTimeout(400);return p;};
  const A=await mk(fa),B=await mk(fb);
  await act(A,"db.tours.unshift({id:'TZ',name:'Uji',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,zones:2,third:true,koSets:'1',parts:[],matches:[],ko:null});db.cur='TZ';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});t.zg={A:0,B:1};D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
  await A.evaluate(()=>window.DX.sendZone(0));await A.waitForTimeout(1200);const code=await get(A,"return t.sync.room");
  await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',code);await B.click('.dlg [data-s]');await B.waitForTimeout(1000);await B.click('.dlg [data-z=""]');await B.waitForTimeout(1200);return {A,B};}
 // 1. HP baru + HP lama (2.35) di ruang yang sama
 let {A,B}=await room(NEW,OLD);
 await act(A,"var m=t.matches.find(m=>m.id==='M0');m.sa=101;m.sb=90;m.st='done';m.at=Date.now();");await act(B,"var m=t.matches.find(m=>m.id==='M6');m.sa=80;m.sb=101;m.st='done';m.at=Date.now();");
 await sync(A,B);ok('Campuran HP baru + HP versi lama: skor saling sampai',await res(A,'M6')==='80-101'&&await res(B,'M0')==='101-90',[await res(A,'M6'),await res(B,'M0')]);
 // 2. ruang dibuat dengan versi lama, lalu kedua HP diperbarui
 ({A,B}=await room(OLD,OLD));await act(A,"var m=t.matches.find(m=>m.id==='M1');m.sa=101;m.sb=50;m.st='done';m.at=Date.now();");await sync(A,B);
 await A.goto(BASE+NEW);await B.goto(BASE+NEW);await A.waitForTimeout(500);await B.waitForTimeout(500);await sync(A,B);
 await act(A,"var m=t.matches.find(m=>m.id==='M2');m.sa=101;m.sb=60;m.st='done';m.at=Date.now();");await act(B,"var m=t.matches.find(m=>m.id==='M2');m.sa=70;m.sb=101;m.st='done';m.at=Date.now();");await sync(A,B);
 ok('Ruang lama setelah update: konflik tetap terdeteksi',await nk(A)===1&&await nk(B)===1&&await res(A,'M2')==='101-60'&&await res(B,'M2')==='70-101',[await nk(A),await nk(B)]);
 await act(B,"var m=t.matches.find(m=>m.id==='M1');m.sb=55;m.at=Date.now();");await sync(B,A);ok('Ruang lama setelah update: koreksi biasa tetap diterima',await res(A,'M1')==='101-55'&&await nk(A)===1);
 // 3. KO: partai KO yang SAMA diisi berbeda
 await act(A,"t.matches.forEach(m=>{if(m.st==='pending'){m.sa=100;m.sb=90;m.st='done';m.at=Date.now();}});D.buildKO(t);");await sync(A,B);
 await act(A,"var x=t.ko.rounds[0][0];x.sa=101;x.sb=1;x.st='done';x.at=Date.now();");await act(B,"var x=t.ko.rounds[0][0];x.sa=2;x.sb=101;x.st='done';x.at=Date.now();");await sync(A,B);
 const kv=p=>get(p,"var x=t.ko.rounds[0][0];return x.sa+'-'+x.sb");const kc=async p=>(await p.evaluate(()=>window.__dxo.conflicts())).filter(c=>c.kind==='k').length;
 ok('KO partai sama: konflik terdeteksi, tidak ada yang ditimpa',await kv(A)==='101-1'&&await kv(B)==='2-101'&&await kc(A)===1&&await kc(B)===1,[await kv(A),await kv(B)]);
 await A.click('[data-konf]');await A.waitForTimeout(300);const btns=await A.$$('.dlg [data-pick="mine"]');await btns[btns.length-1].click();await A.waitForTimeout(500);await sync(A,B);
 ok('KO: pilihan HP A menyebar, konflik KO selesai di kedua HP',await kv(B)==='101-1'&&await kc(A)===0&&await kc(B)===0,[await kv(B),await kc(A),await kc(B)]);
 const L=await A.evaluate(()=>window.__dxo.audit.all());ok('Konflik & keputusannya tercatat di Riwayat',L.some(e=>e.type==='konflik_skor')&&L.some(e=>e.type==='konflik_selesai'));
 // 4. Terima file: skor berbeda → konflik, bukan timpa
 const ctx=await b.newContext({serviceWorkers:'block',acceptDownloads:true});const C=await ctx.newPage();C.on('pageerror',e=>errs.push('C: '+e.message));await C.goto(BASE+NEW);await C.waitForTimeout(400);
 await act(C,"db.tours.unshift({id:'TF',name:'File',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,parts:[],matches:[],ko:null});db.cur='TF';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);t.matches.forEach((m,i)=>m.id='F'+i);");
 const other=await C.evaluate(()=>{const t=JSON.parse(JSON.stringify(window.__dxo.db.tours[0]));const m=t.matches[0];m.sa=10;m.sb=101;m.st='done';m.at=Date.now()+5000;const n=t.matches[1];n.sa=101;n.sb=33;n.st='done';n.at=Date.now()+5000;return JSON.stringify({app:'dominox-offline',type:'tour',v:1,tour:t});});
 fs.writeFileSync('/tmp/tf.json',other);await act(C,"var m=t.matches[0];m.sa=101;m.sb=99;m.st='done';m.at=Date.now();");
 const [fc]=await Promise.all([C.waitForEvent('filechooser'),C.evaluate(()=>window.DX.recvTour())]);await fc.setFiles('/tmp/tf.json');await C.waitForTimeout(800);
 await C.click('.dlg [data-m="merge"]');await C.waitForTimeout(800);
 const fr=await get(C,"return [t.matches[0].sa+'-'+t.matches[0].sb,t.matches[1].sa+'-'+t.matches[1].sb]");ok('Terima file: skor beda jadi konflik, skor baru diterima',fr[0]==='101-99'&&fr[1]==='101-33'&&(await nk(C))===1,{fr,k:await nk(C)});
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
