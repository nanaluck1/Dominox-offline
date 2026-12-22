// Uji T20: skor berjalan (m.lv) terkirim ke HP/TV lain lewat sinkron online (server tiruan), fase grup & bagan KO.
// Jalankan dari dev/t20 dengan server statis 127.0.0.1:8765: F=index-t20-live.html node t33-sinkron-live.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FS=require('../t8/fakesync.js');
const FILE=process.env.F||'index-t20-live.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const actS=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save(true);},s);
const sync=async(...ps)=>{for(let r=0;r<2;r++)for(const p of ps){await p.evaluate(()=>window.DX.syNow());await p.waitForTimeout(900);}};
const ALLK="var a=[];[t.ko,t.kop].concat(t.kos||[]).forEach(K=>{if(K&&K.rounds){K.rounds.forEach(r=>r.forEach(x=>a.push(x)));if(K.third)a.push(K.third);}});";
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const srv=FS();const errs=[];
 const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});await c.route('**/rest/v1/rpc/*',srv.h);await c.route('**/realtime/**',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await p.waitForTimeout(400);return p;};
 const A=await mk(),B=await mk();
 await act(A,"db.tours.unshift({id:'TZ',name:'Uji Sinkron Live',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,zones:2,koSets:'1',parts:[],matches:[],ko:null});db.cur='TZ';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});t.zg={A:0,B:1};D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
 await A.evaluate(()=>window.DX.sendZone(0));await W(A,1200);const room=await get(A,"return t.sync&&t.sync.room");ok('HP A membuat ruang sinkron',!!room,room);
 await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',room);await B.click('.dlg [data-s]');await W(B,1000);if(await B.$('.dlg [data-z=""]')){await B.click('.dlg [data-z=""]');await W(B,1200);}
 await sync(A,B);ok('HP B menerima turnamen',(await get(B,"return t.matches.length"))>0);
 // grup: skor berjalan dari A sampai ke B
 await actS(A,"t.matches[0].lv={a:20,b:11,n:3,at:Date.now()};");await sync(A,B);
 let v=await get(B,"return t.matches[0].lv||null");ok('Grup: skor berjalan A → B (20–11)',v&&v.a===20&&v.b===11,v);
 await actS(A,"t.matches[0].lv={a:33,b:11,n:4,at:Date.now()};");await sync(A,B);
 v=await get(B,"return t.matches[0].lv||null");ok('Grup: pembaruan berikutnya ikut (33–11)',v&&v.a===33,v);
 await act(A,"var m=t.matches[0];m.st='done';m.sa=40;m.sb=11;m.at=Date.now();delete m.lv;");await sync(A,B);
 v=await get(B,"var m=t.matches[0];return {st:m.st,sa:m.sa,lv:m.lv||null}");ok('Grup: hasil akhir sampai, skor berjalan hilang',v.st==='done'&&v.sa===40&&!v.lv,v);
 // KO
 await act(A,"t.matches.forEach(m=>{if(m.st==='pending'){m.sa=20;m.sb=10;m.st='done';m.at=Date.now();}});D.buildKO(t);");await sync(A,B);
 const kid=await get(A,ALLK+"var x=a.find(m=>m.st==='pending');return x&&x.id");ok('KO dibuat dan ada partai menunggu',!!kid,kid);
 ok('HP B menerima bagan',!!(await get(B,ALLK+"return a.find(m=>m.id==='"+kid+"')?1:0")));
 await actS(A,ALLK+"a.find(m=>m.id==='"+kid+"').lv={a:12,b:7,n:2,at:Date.now()};");await sync(A,B);
 v=await get(B,ALLK+"var m=a.find(m=>m.id==='"+kid+"');return m&&m.lv||null");ok('KO: skor berjalan A → B (12–7)',v&&v.a===12&&v.b===7,v);
 await actS(A,ALLK+"a.find(m=>m.id==='"+kid+"').lv={a:30,b:7,n:3,at:Date.now()};");await sync(A,B);
 v=await get(B,ALLK+"var m=a.find(m=>m.id==='"+kid+"');return m&&m.lv||null");ok('KO: pembaruan berikutnya ikut (30–7)',v&&v.a===30,v);
 ok('Tidak ada konflik sinkron tercatat',(await get(B,"return (t.kf||[]).length"))===0&&(await get(A,"return (t.kf||[]).length"))===0);
 ok('Tidak ada error JS',errs.length===0,errs);
 await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
