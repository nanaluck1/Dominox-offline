// T40: KO format "2 set" dengan Aturan ORADO: Pengaturan, penghitung, dan kartu input. Tanpa server.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FILE=process.env.F||'index-t41-satuset.html',SHOT=process.env.SHOT||'',W=(p,m)=>p.waitForTimeout(m);
let n=0,ok=0;const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,400)));};
(async()=>{const b=await chromium.launch(),errs=[],p=await(await b.newContext({serviceWorkers:'block',viewport:{width:412,height:840},deviceScaleFactor:1.5})).newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,400);
const siap=(k,r)=>p.evaluate(([k,r])=>{const e=document.getElementById('skx');if(e)e.remove();document.body.classList.remove('skx-on');document.querySelectorAll('.dlg,.kp-bg').forEach(z=>z.remove());const D=window.__dxo,db=D.db;db.tours=[{id:'O',name:'O',format:'ko',orado:{on:true,f5:false},koSets:k,pts:'3-1-0',tables:0,parts:[1,2,3,4].map(i=>({id:'P'+i,name:'Pas '+i})),matches:[],viol:[],ko:{size:4,direct:true,rounds:[[{id:'k1',a0:'P1',b0:'P2',st:'pending'},{id:'k2',a0:'P3',b0:'P4',st:'pending'}],[{id:'k3',st:'pending'}]],third:null}}];db.cur='O';D.save();localStorage.setItem('dxo_skor',JSON.stringify(r?{'O|k1':{v:1,a:'P1',b:'P2',bk:true,bka:true,r,at:Date.now()}}:{}));D.render();window.DX.go('ko');},[k,r]);
const R=(a,b,s)=>({a,b,s,k:0}),st=async()=>({s:await p.textContent('#skxSt'),h:await p.textContent('#skxH')}),m1=()=>p.evaluate(()=>window.__dxo.db.tours[0].ko.rounds[0][0]);
const buka=async(k,r)=>{await siap(k,r);await W(p,150);await p.click('[data-calc]');await W(p,200);return st();};
// Pengaturan
await siap('bo3');await p.evaluate(()=>window.DX.go('home'));await W(p,150);
const atur=async k=>{await p.evaluate(()=>window.DX.settings?window.DX.settings():0);await W(p,200);await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));const dis=await p.$eval('#sKoSets option[value="1"]',o=>o.disabled);await p.selectOption('#sKoSets',k);await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].filter(z=>/DX\.saveSet|Simpan pengaturan|SIMPAN PENGATURAN/i.test((z.getAttribute('onclick')||'')+z.textContent));(x.pop()).click();});await W(p,300);return {dis,k:await p.evaluate(()=>window.__dxo.db.tours[0].koSets)};};
let r=await atur('2');T(r.k==='2'&&!r.dis,'Pengaturan: pilihan 2 set tersimpan walau Aturan ORADO aktif (1 set bisa dipilih sejak T41)',r);r=await atur('bo3');T(r.k==='bo3','kembali ke Best of 3 tetap bisa',r);
// penghitung
r=await buka('2',[R(101,57,0)]);T(/2 set · Set 2/.test(r.s),'penghitung: tertulis 2 set',r);
r=await buka('2',[R(101,57,0),R(80,103,1)]);T(/PARTAI SELESAI · MERAH MENANG · set 1–1, jumlah poin 181–160/.test(r.h)&&!/Set 3/.test(r.s),'1–1: selesai tanpa set 3, menang jumlah poin',r);if(SHOT)await p.screenshot({path:SHOT+'t40-hitung.png'});
await p.click('[data-skx="sum"]');await W(p,200);const dg=await p.textContent('.dlg');T(/jumlah poin: Merah 181 – Biru 160/.test(dg)&&/Pemenang: MERAH/.test(dg),'ringkasan menjelaskan pemenang',dg);await p.click('.dlg [data-y]');await W(p,500);
let m=await m1();T(m.st==='done'&&m.w==='a'&&m.agg===true&&m.aggA===181&&m.sets.filter(Boolean).length===2,'tersimpan 2 set, pemenang benar',m);
T(await p.evaluate(()=>{const t=window.__dxo.db.tours[0],R=window.__dxo.resolveKO(t);return R.rounds[1][0].a==='P1';}),'pemenang maju ke babak berikutnya');
r=await buka('2',[R(101,57,0),R(103,80,1)]);T(/MERAH MENANG 2–0/.test(r.h),'2–0 selesai',r);
r=await buka('2',[R(101,57,0),R(57,101,1)]);T(/Set 3/.test(r.s)&&/mainkan set penentu/.test(r.h)&&!/SELESAI ·/.test(r.h),'1–1 dan jumlah poin sama: set penentu',r);
r=await buka('2',[R(101,57,0),R(57,101,1),R(20,102,2)]);T(/BIRU MENANG 1–2/.test(r.h),'set penentu menentukan pemenang',r);
r=await buka('bo3',[R(101,57,0),R(80,103,1)]);T(/Best of 3 · Set 3/.test(r.s),'Best of 3 tetap butuh set 3 saat 1–1',r);
// kartu input
await siap('2');await W(p,200);const c=p.locator('.match[data-mid="k1"]');T(!(await c.locator('[data-s2a]').isVisible()),'kartu input: hanya 2 set');if(SHOT)await p.screenshot({path:SHOT+'t40-kartu.png'});
const isi=async v=>{for(let i=0;i<v.length;i++){await c.locator('[data-s'+i+'a]').fill(String(v[i][0]));await c.locator('[data-s'+i+'b]').fill(String(v[i][1]));}await c.locator('[data-save]').click();await W(p,400);};
await isi([[101,57],[57,101]]);T(await c.locator('[data-s2a]').isVisible()&&(await m1()).st==='pending','kartu input: set 3 muncul hanya bila sama persis');
await isi([[101,57],[80,103]]);m=await m1();T(m.st==='done'&&m.w==='a'&&!m.sets[2],'kartu input: tersimpan dengan 2 set',m);
T(!errs.length,'tanpa error JS',errs);console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1);});
