const { chromium } = require('/opt/npm-tools/node_modules/playwright');const T=require('./tstub.js');
const BASE='http://127.0.0.1:8765/';const cases=require('../out/ocrimg/cases.json');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const res={};
 for(const f of ['index-baseline.html','index-ocr2-kamera.html']){const ctx=await b.newContext({serviceWorkers:'block'});await T.install(ctx);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE+f);await p.waitForTimeout(400);const r={tebak:0,ada:0,per:{}};
  for(const c of cases){const o=await p.evaluate(async c=>{const bl=await (await fetch('ocrimg/'+c.f.split('/')[1])).blob();const R=await window.DX.__ocrTest(bl);const nums=R.nums;
    function pick(arr){if(!arr.length)return null;var mh=Math.max.apply(null,arr.map(o=>o.h));var big=arr.filter(o=>o.h>=mh*.8);big.sort((a,b)=>b.y-a.y);return big[0];}
    const g={a:pick(nums.filter(o=>o.x<.5)),b:pick(nums.filter(o=>o.x>=.5))};return {ga:g.a&&g.a.n,gb:g.b&&g.b.n,all:nums.map(o=>o.n)};},c);
   const ok=o.ga===c.a&&o.gb===c.b,ada=o.all.includes(c.a)&&o.all.includes(c.b);r.tebak+=ok;r.ada+=ada;r.per[c.jenis]=r.per[c.jenis]||{tebak:0,ada:0,n:0};r.per[c.jenis].tebak+=ok;r.per[c.jenis].ada+=ada;r.per[c.jenis].n++;
   if(!ok)console.log(f.slice(6,12),c.f,'harus',c.a,c.b,'tebakan',o.ga,o.gb,'terbaca',JSON.stringify(o.all).slice(0,80));}
  r.errs=errs;res[f]=r;await ctx.close();}
 for(const f in res)console.log(f,'tebakan benar',res[f].tebak+'/'+cases.length,'· kedua angka ada di pilihan',res[f].ada+'/'+cases.length,JSON.stringify(res[f].per),'errs',res[f].errs.length);
 await b.close();})();
