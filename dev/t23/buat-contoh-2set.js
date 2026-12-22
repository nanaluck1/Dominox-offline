const { chromium } = require('/opt/npm-tools/node_modules/playwright');const OUT='/tmp/claude-0/s/219260795495/scratchpad/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const E=[];
 for(const [file,tag] of [['index-sebelum-agg.html','sebelum'],['index-t23-layar.html','sesudah']]){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:1280,height:720},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+file);await p.waitForTimeout(400);
 const info=await p.evaluate(()=>{const D=window.__dxo,db=D.db,N=16;
  db.tours.unshift({id:'TA',name:'Domino Cup 2 Set',format:'gko',cycle:'1',pts:'3-1-0',groups:4,qual:4,third:true,koSets:'2',parts:[],matches:[],ko:null,tables:0,date:'2026-12-22'});db.cur='TA';const t=db.tours[0];
  const P=['Andi / Budi','Cahyo / Dedi','Eko / Fajar','Gilang / Hadi','Imam / Joko','Kurnia / Lukman','Mamat / Nanang','Oki / Putra','Rudi / Slamet','Taufik / Udin','Wawan / Yanto','Zainal / Arif','Bayu / Candra','Dodi / Edi','Feri / Gani','Heru / Iwan'];
  const C=['PB Garuda','Domino Jaya','Kartu Sakti','Balak Enam','PD Merdeka','Sinar Kartu','Gaplek Muda','Domino 45'];
  for(let i=0;i<N;i++)t.parts.push({id:'P'+i,name:P[i],club:C[(i*3)%8],group:'G'+String.fromCharCode(65+Math.floor(i/4))});
  D.genSchedule(t);t.matches.forEach((m,i)=>{m.st='done';m.sa=101;m.sb=40+(i%40);m.at=Date.now()-1e6;});D.buildKO(t);
  // pola hasil: [set1,set2,(set3)]
  const PAT=[[[101,80],[101,95]],[[101,70],[85,101]],[[101,90],[90,101],[101,88]],[[100,100],[101,90]],[[60,101],[101,99]],[[101,99],[99,101],[70,101]],[[101,40],[101,60]],[[90,101],[101,75]]];
  function res(s){let wa=0,wb=0,ta=0,tb=0;[0,1].forEach(i=>{ta+=s[i][0];tb+=s[i][1];if(s[i][0]>s[i][1])wa++;else if(s[i][1]>s[i][0])wb++;});
   if(wa!==wb)return {w:wa>wb?'a':'b',wa,wb,ta,tb};if(ta!==tb)return {w:ta>tb?'a':'b',wa,wb,ta,tb,agg:true};const x=s[2];return {w:x[0]>x[1]?'a':'b',wa:wa+(x[0]>x[1]?1:0),wb:wb+(x[1]>x[0]?1:0),ta,tb};}
  let k=0;const out=[];
  for(let r=0;r<t.ko.rounds.length;r++){const R=D.resolveKO(t);R.rounds[r].forEach((x,i)=>{if(!x.a||!x.b)return;const s=PAT[(k++)%PAT.length].map(z=>z.slice());while(s.length<3)s.push(null);const q=res(s);const m=x.m;
    Object.assign(m,{st:'done',sets:s,sa:q.wa,sb:q.wb,aggA:q.ta,aggB:q.tb,agg:!!q.agg,w:q.w,pa:x.a,pb:x.b,at:Date.now()-1e5+k});out.push(m.sa+'-'+m.sb+(m.agg?' agg':'')+(s[2]?' S3':''));});}
  const R=D.resolveKO(t),th=R.third;if(th&&th.a&&th.b){Object.assign(th.m,{st:'done',sets:[[101,99],[95,101],null],sa:1,sb:1,aggA:196,aggB:200,agg:true,w:'b',pa:th.a,pb:th.b,at:Date.now()});}
  D.save();return out.join(' | ');});
 await p.goto('http://127.0.0.1:8765/'+file+'#tv');await p.waitForTimeout(900);await p.click('[data-tv="pause"]',{force:true});
 for(let i=0;i<40;i++){const tt=await p.textContent('#tv .tv-ttl');if(/^Bagan/.test(tt))break;await p.click('[data-tv="next"]',{force:true});await p.waitForTimeout(120);}
 await p.waitForTimeout(500);await p.screenshot({path:OUT+'agg-'+tag+'.png'});console.log(tag,info);await ctx.close();}
 console.log('err',E);await b.close();})();
