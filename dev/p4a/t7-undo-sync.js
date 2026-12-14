const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FS=require('./fakesync.js');
const FILE=process.env.F||'index-baseline.html',BASE='http://127.0.0.1:8765/';
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const srv=FS();
 const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',acceptDownloads:true});await c.route('**/rest/v1/rpc/*',srv.h);await c.route('**/realtime/**',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(BASE+FILE);await p.waitForTimeout(400);return p;};
 const A=await mk(),B=await mk();
 await act(A,"db.tours.unshift({id:'TZ',name:'Uji Sinkron',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,zones:2,third:true,koSets:'1',parts:[],matches:[],ko:null});db.cur='TZ';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});t.zg={A:0,B:1};D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
 await A.evaluate(()=>window.DX.sendZone(0));await A.waitForTimeout(1500);
 const room=await get(A,"return t.sync&&t.sync.room");console.log('room',room);
 await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',room);await B.click('.dlg [data-s]');await B.waitForTimeout(1000);await B.click('.dlg [data-z=""]');await B.waitForTimeout(1500);
 console.log('B punya turnamen:',await get(B,"return t&&t.name"));
 // A isi skor M0 (bisa di-undo), B isi skor M6 (grup B)
 await act(A,"var m=t.matches.find(m=>m.id==='M0');m.sa=101;m.sb=90;m.st='done';m.at=Date.now();");
 await act(B,"var m=t.matches.find(m=>m.id==='M6');m.sa=120;m.sb=70;m.st='done';m.at=Date.now();");
 await A.evaluate(()=>window.DX.syNow());await B.evaluate(()=>window.DX.syNow());await A.waitForTimeout(1500);await A.evaluate(()=>window.DX.syNow());await A.waitForTimeout(1500);
 const s=async(p,id)=>get(p,"var m=t.matches.find(m=>m.id==='"+id+"');return m.st+' '+m.sa+'-'+m.sb");
 console.log('Sebelum Undo  | A: M0='+await s(A,'M0')+' M6='+await s(A,'M6')+' | B: M0='+await s(B,'M0')+' M6='+await s(B,'M6'));
 // A menekan Undo (membatalkan skor M0 miliknya sendiri)
 await A.click('#undoBtn');await A.waitForTimeout(300);
 console.log('Setelah Undo di A (lokal) | A: M0='+await s(A,'M0')+' M6='+await s(A,'M6'));
 await A.evaluate(()=>window.DX.syNow());await A.waitForTimeout(1500);await B.evaluate(()=>window.DX.syNow());await B.waitForTimeout(1500);
 const r={A0:await s(A,'M0'),A6:await s(A,'M6'),B0:await s(B,'M0'),B6:await s(B,'M6')};
 console.log('Setelah sinkron | A: M0='+r.A0+' M6='+r.A6+' | B: M0='+r.B0+' M6='+r.B6);
 console.log('Kiriman ke server:',JSON.stringify(srv.log.slice(-4)));
 console.log(r.B6.startsWith('done')?'HASIL: skor HP B AMAN':'HASIL: BUG TERBUKTI — skor M6 yang diisi HP B hilang di HP B karena Undo di HP A');
 await b.close();})().catch(e=>{console.error(e);process.exit(1);});
