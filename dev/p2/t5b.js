const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const out={};
 for(const f of ['index-baseline.html','index-p2-livecenter.html']){const ctx=await b.newContext({serviceWorkers:'block'});const p=await ctx.newPage();await p.goto('http://127.0.0.1:8765/'+f);await p.waitForTimeout(400);
  await act(p,"db.tours.unshift({id:'T1',name:'Uji Live',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,tables:4,autoCall:true,timeLimit:1});db.cur='T1';for(var i=1;i<=8;i++)t=db.tours[0],t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
  await p.evaluate(()=>window.DX.callAll());await act(p,"var d=t.matches.find(m=>!m.live);d.sa=101;d.sb=50;d.st='done';d.at=Date.now();");
  await p.click('#nav button[data-v="jadwal"]');await p.waitForTimeout(300);const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches.find(m=>m.live).id);
  await p.click('[data-tsc="'+mid+'"]');await p.waitForTimeout(300);await p.fill('.dlg [data-sa]','120');await p.fill('.dlg [data-sb]','80');await p.click('.dlg [data-save]');await p.waitForTimeout(500);
  out[f]=await p.evaluate(()=>window.__dxo.db.tours[0].matches.map(m=>m.id+':'+(m.live?'L'+m.tb:'')+m.st).join(' '));await ctx.close();}
 console.log(out);console.log(out['index-baseline.html']===out['index-p2-livecenter.html']?'SAMA dengan baseline':'BEDA');await b.close();})();
