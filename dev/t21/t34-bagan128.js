// Uji T21: bagan 128 tim di layar publik = 8 gambar bagian (16 tim) + 1 gambar 16 besar–final, tanpa daftar per babak.
// Jalankan dari dev/t21: F=index-t21-bagan128.html [SHOT=folder/] node t34-bagan128.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const OUT=process.env.SHOT||'';const FILE=process.env.F||'index-t21-bagan128.html';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:1280,height:720},deviceScaleFactor:2});const p=await ctx.newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+FILE);await p.waitForTimeout(500);
 await p.evaluate(()=>{const D=window.__dxo,db=D.db;const G='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['AA','AB','AC','AD','AE','AF']);
  db.tours.unshift({id:'T128',name:'Orado 128',format:'gko',cycle:'1',pts:'3-1-0',groups:32,qual:4,third:true,koSets:'bo3',orado:{on:true},parts:[],matches:[],ko:null,tables:0,autoCall:false,date:'2026-12-22'});db.cur='T128';const t=db.tours[0];
  const nm=['Hdhd','Sydu','Suus','Ysd','Fhc','Hs','Syd','Sgs','Hd','Hdd','Dy','Haha','Hsy','Dgd','Budi','Ali','Rudi','Joko','Eko','Anto','Dedi','Rian','Yudi','Agus'];
  for(let i=0;i<128;i++)t.parts.push({id:'P'+i,name:nm[i%24]+(i>=24?i:'')+' / '+nm[(i*7+3)%24],group:G[Math.floor(i/4)]});
  D.genSchedule(t);t.matches.forEach((m,i)=>{m.st='done';m.sa=101;m.sb=40+(i%50);m.at=Date.now()-1e6;});D.buildKO(t);
  const r0=t.ko.rounds[0];r0.slice(0,10).forEach((m,i)=>{m.st='done';m.sa=2;m.sb=i%2;m.at=Date.now()-5e5+i;});
  r0[10].lv={a:63,b:48,s:2,wa:1,wb:0,n:7,at:Date.now()};r0[11].lv={a:27,b:35,s:1,wa:0,wb:0,n:3,at:Date.now()};r0[12].live=true;r0[12].tb=3;r0[12].calledAt=Date.now();
  D.save();});
 const size=await p.evaluate(()=>{const t=window.__dxo.db.tours[0];return t.ko.size+' / r0 '+t.ko.rounds[0].length;});console.log('KO',size);
 await p.goto('http://127.0.0.1:8765/index-t21-bagan128.html#tv');await p.waitForTimeout(800);await p.click('[data-tv="pause"]',{force:true});
 const n=await p.evaluate(()=>{const d=document.querySelectorAll('#tv .dots i');if(d.length)return d.length;const g=document.querySelector('#tv .tv-pg');return g?+g.textContent.split(' dari ')[1]:1;});const T=[];
 for(let i=0;i<n;i++){const tt=await p.textContent('#tv .tv-ttl');T.push(tt);if(OUT&&/^Bagan/.test(tt))await p.screenshot({path:OUT+String(i).padStart(2,'0')+'.png'});await p.click('[data-tv="next"]',{force:true});await p.waitForTimeout(150);}
 const bg=T.filter(x=>/^Bagan/.test(x));const R=[bg.length===9,bg.slice(0,8).every((x,i)=>x==='Bagan · Bagian '+(i+1)+'/8'),bg[8]==='Bagan · 16 Besar – Final',!T.some(x=>/Babak 128|Babak 64/.test(x)),E.length===0];console.log(T.join(' | '));console.log('err',E);console.log('\nHASIL: '+R.filter(Boolean).length+'/'+R.length+' lulus');await b.close();process.exit(R.every(Boolean)?0:1);})();
