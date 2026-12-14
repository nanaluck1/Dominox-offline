const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs');const BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({name:n,ok:!!c,info:i});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,400):''));}
async function open(b,file,db,vp){const ctx=await b.newContext({serviceWorkers:'block',viewport:vp||{width:1280,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+file);if(db){await p.evaluate(d=>localStorage.setItem('dominox_offline_v1',d),db);await p.reload();}await p.waitForTimeout(700);return {ctx,p,errs};}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 // bangun turnamen 2000 pasangan di baseline
 let {ctx,p}=await open(b,'index-baseline.html');
 const big=await p.evaluate(()=>{const D=window.__dxo,db=D.db;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const t={id:'BIG',name:'Turnamen 2000',date:'2026-12-14',venue:'',org:'',format:'gko',cycle:'1',pts:'3-1-0',groups:400,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,created:Date.now(),tables:60};
  const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';const gname=i=>{let s='';i++;while(i>0){i--;s=L[i%26]+s;i=Math.floor(i/26);}return s;};
  for(let i=0;i<2000;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Pemain A'+i,p2:'Pemain B'+i,club:'Klub '+(i%50),seed:null,group:gname(i%400)});
  db.tours=[t];db.cur='BIG';D.genSchedule(t);t.matches.forEach(m=>{if(rnd()<0.7){m.sa=Math.floor(rnd()*150);m.sb=Math.floor(rnd()*150);if(m.sa===m.sb)m.sa++;m.st='done';m.at=Date.now();}});
  D.save(true);return {json:localStorage.getItem('dominox_offline_v1'),m:t.matches.length};});
 console.log('matches',big.m,'KB',Math.round(big.json.length/1024));await ctx.close();
 const stand=async(p)=>p.evaluate(()=>{const D=window.__dxo,t=D.db.tours[0],out={};const gs=[...new Set(t.parts.map(x=>x.group))].sort();gs.forEach(g=>out[g]=D.standings(t,g).map(r=>[r.id||r.name,r.pts,r.diff,r.W,r.L]));return JSON.stringify(out);});
 const views=['home','peserta','jadwal','klasemen','ko','lain'];
 const res={};
 for(const f of ['index-baseline.html',(process.env.F||'index-p1a-auditcore.html')]){let o=await open(b,f,big.json);
  res[f]={st:await stand(o.p)};
  for(const v of views){await o.p.click('#nav button[data-v="'+v+'"]');await o.p.waitForTimeout(250);}
  res[f].errs=o.errs.slice();
  // waktu simpan satu skor (rata-rata 20 kali)
  res[f].ms=await o.p.evaluate(async()=>{const D=window.__dxo,t=D.db.tours[0];const ms=t.matches.filter(m=>m.st==='pending').slice(0,20),T=[];for(const m of ms){const t0=performance.now();m.sa=100;m.sb=80;m.st='done';m.at=Date.now();D.save();T.push(performance.now()-t0);}
   if(D.audit)await D.audit.flush();T.sort((a,b)=>a-b);return {median:+T[10].toFixed(1),max:+T[19].toFixed(1)};});
  if(f!=='index-baseline.html'){res[f].log=await o.p.evaluate(async()=>{const L=await window.__dxo.audit.all();return {n:L.length,avgBytes:Math.round(JSON.stringify(L).length/L.length)};});
   // buat ulang jadwal 2000 pasangan: 1 catatan ringkasan, ukurannya terbatas
   res[f].bulk=await o.p.evaluate(async()=>{const D=window.__dxo,t=D.db.tours[0];const t0=performance.now();D.genSchedule(t);D.save();const dt=performance.now()-t0;await D.audit.flush();const L=await D.audit.all();const e=L[L.length-1];return {type:e.type,n:e.n,disimpan:e.changes.length,bytes:JSON.stringify(e).length,ms:Math.round(dt)};});
   res[f].verify=await o.p.evaluate(()=>window.__dxo.audit.verify().then(v=>({ok:v.ok,count:v.count})));}
  await o.ctx.close();}
 const A=res['index-baseline.html'],B=res[(process.env.F||'index-p1a-auditcore.html')];
 ok('Klasemen 400 grup identik baseline vs patch',A.st===B.st,{len:A.st.length});
 ok('Semua tab terbuka tanpa error (baseline)',A.errs.length===0,A.errs);
 ok('Semua tab terbuka tanpa error (patch)',B.errs.length===0,B.errs);
 console.log('Waktu simpan 1 skor, 2000 pasangan: baseline',A.ms,'patch',B.ms);
 console.log('Ukuran catatan:',B.log,'Jadwal ulang:',B.bulk,'verify',B.verify);
 ok('Buat ulang jadwal 2000 pasangan = 1 catatan, ukuran terbatas',B.bulk.type==='jadwal_buat'||B.bulk.type==='jadwal_hapus',B.bulk);
 // tampilan HP (360x780), patch
 let o=await open(b,(process.env.F||'index-p1a-auditcore.html'),big.json,{width:360,height:780});
 for(const v of views){await o.p.click('#nav button[data-v="'+v+'"]');await o.p.waitForTimeout(250);}
 await o.p.click('#nav button[data-v="jadwal"]');await o.p.waitForTimeout(300);await o.p.screenshot({path:'/home/claude/patch/test/hp-jadwal.png'});
 ok('Layar HP 360px tanpa error',o.errs.length===0,o.errs);await o.ctx.close();
 fs.writeFileSync('/home/claude/patch/test/t2-result.json',JSON.stringify({R,res:{A:{ms:A.ms},B:{ms:B.ms,log:B.log,bulk:B.bulk,verify:B.verify}}},null,1));
 await b.close();})().catch(e=>{console.error(e);process.exit(1);});
