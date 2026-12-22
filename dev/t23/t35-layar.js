// Uji T23: layar TV tanpa logo DominoX & titik halaman, ada "HAL n/N", logo penyelenggara + sponsor di kepala layar.
// Jalankan dari dev/t23: F=index-t23-layar.html [SHOT=folder/] node t35-layar.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const OUT=process.env.SHOT;const FILE=process.env.F||'index-t23-layar.html';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const E=[];const res=[];
 for(const lg of [false,true]){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:1280,height:720},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>E.push(e.message));
  await p.goto('http://127.0.0.1:8765/'+FILE);await p.waitForTimeout(400);
  await p.evaluate(lg=>{const D=window.__dxo,db=D.db,N=32;const mk=(w,h,bg,fg,tx)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font='bold '+(h*.38)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(tx,w/2,h/2);return c.toDataURL('image/png');};
   db.tours.unshift({id:'TB',name:'Orado 32',format:'gko',cycle:'1',pts:'3-1-0',groups:8,qual:4,third:true,koSets:'bo3',orado:{on:true},parts:[],matches:[],ko:null,tables:0,date:'2026-12-22'});db.cur='TB';const t=db.tours[0];
   if(lg){t.imgStyle='tema';t.theme={c1:'#8e1b22',c2:'#ffffff',img:mk(240,160,'#ffffff','#8e1b22','PANITIA')};t.sponsors=[{id:'s1',img:mk(300,120,'#1d3e8a','#ffffff','SPONSOR A')},{id:'s2',img:mk(300,120,'#f2b705','#111111','SPONSOR B')}];}
   const nm=['Hdhd','Sydu','Suus','Ysd','Fhc','Hs','Syd','Sgs','Hd','Hdd','Dy','Haha','Hsy','Dgd','Budi','Ali','Rudi','Joko','Eko','Anto','Dedi','Rian','Yudi','Agus'];
   for(let i=0;i<N;i++)t.parts.push({id:'P'+i,name:nm[i%24]+(i>=24?i:'')+' / '+nm[(i*7+3)%24],group:'G'+String.fromCharCode(65+Math.floor(i/4))});
   D.genSchedule(t);t.matches.forEach(m=>{m.st='done';m.sa=101;m.sb=40;m.at=Date.now()-1e6;});D.buildKO(t);const r0=t.ko.rounds[0];r0[0].st='done';r0[0].sa=2;r0[0].sb=1;r0[0].at=Date.now();r0[1].lv={a:63,b:48,s:2,wa:1,wb:0,n:7,at:Date.now()};D.save();},lg);
  await p.goto('http://127.0.0.1:8765/'+FILE+'#tv');await p.waitForTimeout(900);await p.click('[data-tv="pause"]',{force:true});
  const n=await p.evaluate(()=>document.querySelectorAll('#tv .tv-body').length);
  for(let i=0;i<40;i++){const tt=await p.textContent('#tv .tv-ttl');if(/^Bagan/.test(tt))break;await p.click('[data-tv="next"]',{force:true});await p.waitForTimeout(120);}
  await p.waitForTimeout(400);
  const r=await p.evaluate(()=>({ck:!!document.querySelector('#tv #tvCk'),pg:(document.querySelector('#tv .tv-pg')||{}).textContent,brand:!!document.querySelector('#tv .tvb,#tv .brandmark'),dots:!!document.querySelector('#tv .dots'),lg:!!document.querySelector('#tv .tv-top .tv-lg'),sp:document.querySelectorAll('#tv .tv-top .tvsp img').length,img:(()=>{const i=document.querySelector('#tv .tv-br img');const r=i.getBoundingClientRect();return {nw:i.naturalWidth,nh:i.naturalHeight,w:Math.round(r.width),h:Math.round(r.height)};})()}));
  r.px1080=(33*Math.min(r.img.w/r.img.nw,r.img.h/r.img.nh)).toFixed(1);res.push(r);console.log(lg?'dengan logo':'tanpa logo',JSON.stringify(r));
  if(OUT)await p.screenshot({path:OUT+(lg?'logo':'polos')+'.png'});await ctx.close();}
 const ck=await Promise.resolve(0);const ok=[!res[0].ck&&!res[1].ck,res[0].pg&&/^Layar \d+ dari \d+$/.test(res[0].pg),!res[0].brand&&!res[1].brand,!res[0].dots,!res[0].lg&&res[1].lg,res[1].sp===2,E.length===0];
 console.log('err',E);console.log('\nHASIL: '+ok.filter(Boolean).length+'/'+ok.length+' lulus');await b.close();process.exit(ok.every(Boolean)?0:1);})();
