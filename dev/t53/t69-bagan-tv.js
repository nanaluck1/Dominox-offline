// T53: setelah undian bagan live selesai, layar TV pindah ke bagan. Server statis 127.0.0.1:8765 di akar repo.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++;};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:1280,height:720}})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.clock.install();await p.goto('http://127.0.0.1:8765/index.html');await p.clock.runFor(800);
 for(const mode of ['manual','semua','otomatis']){
  await p.evaluate(()=>{const D=window.__dxo,db=D.db;const t={id:'T'+Date.now(),name:'Uji Undian',format:'ko',cycle:'1',pts:'3-1-0',groups:1,qual:2,parts:[],matches:[],ko:null};for(let i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'A'+i,p2:'B'+i});db.tours.unshift(t);db.cur=t.id;D.save();D.render();window.DX.liveDraw();});
  await p.clock.runFor(500);await p.getByRole('button',{name:'Mulai',exact:true}).click();await p.clock.runFor(500);
  await p.evaluate(()=>{location.hash='tv';});await p.clock.runFor(500);
  const title=()=>p.textContent('#tv .tv-ttl'),br=()=>p.$$eval('#tv .tv-br img',e=>e.length);
  if(mode==='manual'){for(let i=0;i<3;i++)await p.evaluate(()=>window.DX.ldNext());await p.clock.runFor(6000);ok('manual: belum lengkap, tetap layar undian',/Undian Bagan · 3\/4/.test(await title()));await p.evaluate(()=>window.DX.ldNext());}
  if(mode==='semua')await p.evaluate(()=>window.DX.ldAll());
  if(mode==='otomatis'){await p.evaluate(()=>window.DX.ldAuto());await p.clock.runFor(12000);}
  if(mode!=='otomatis'){await p.clock.runFor(2000);ok(mode+': partai terakhir masih tampil 2 dtk',/4\/4/.test(await title()));}
  await p.clock.runFor(5000);ok(mode+': bagan tampil otomatis',await br()===1&&/^Bagan/.test(await title()));
  await p.clock.runFor(30000);ok(mode+': tetap bagan setelah 30 dtk',await br()===1&&/^Bagan/.test(await title()));
  if(mode==='semua'){await p.screenshot({path:'/tmp/bagan-tv.png'});}
  await p.evaluate(()=>{window.DX.ldEnd();location.hash='';});await p.clock.runFor(800);
 }
 ok('tanpa error JS',!errs.length);if(errs.length)console.log(errs);await b.close();process.exit(bad?1:0);})();
