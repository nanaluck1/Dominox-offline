const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const ctx=await b.newContext({serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+(process.env.F||'index-p1a-auditcore.html'));await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{const D=window.__dxo;D.db.tours.unshift({id:'X',name:'X',format:'league',parts:[],matches:[]});D.db.cur='X';D.save();
  for(let i=0;i<2100;i++){D.db.tours[0].venue='v'+i;D.save();}await D.audit.flush();
  const full=await D.audit.withLog({db:D.db}),part=await D.audit.withLog({db:D.db},2000),v=await D.audit.verify();
  const s=part.audit.entries;return {full:full.audit.entries.length,part:s.length,partial:part.audit.partial,urut:s.every((e,i)=>!i||e.seq===s[i-1].seq+1),terakhir:s[s.length-1].seq,kbFull:Math.round(JSON.stringify(full).length/1024),kbPart:Math.round(JSON.stringify(part).length/1024),verify:v.ok};});
 console.log(JSON.stringify(r),'errs',errs.length);
 const ok=r.full===2101&&r.part===2000&&r.partial.total===2101&&r.urut&&r.terakhir===2101&&r.verify&&!errs.length;console.log(ok?'PASS Backup Drive membawa 2000 catatan terakhir':'FAIL');await b.close();})();
