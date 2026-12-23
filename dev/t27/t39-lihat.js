// T27: tombol "Lihat turnamen lain" di HP panitia
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t27-lihat.html',BASE='http://127.0.0.1:8765/';let n=0,ok=0;
const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m);};
(async()=>{const b=await chromium.launch();const c=await b.newContext({serviceWorkers:'block'});
 await c.addInitScript(()=>{localStorage.setItem('dxo_vis_uji','1');});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 // HP panitia: sudah ada turnamen
 await p.goto(BASE+FILE);await p.waitForTimeout(500);
 await p.evaluate(()=>{const D=window.__dxo;D.db.tours.push({id:'x1',name:'Turnamen Panitia',format:'ko',players:[],matches:[]});D.db.cur='x1';D.save(true);});
 await p.reload();await p.waitForTimeout(500);
 T(!(await p.$('#vis')),'HP panitia membuka alamat biasa → aplikasi panitia (bukan halaman pengunjung)');
 await p.goto(BASE+FILE+'?lihat');await p.waitForTimeout(500);
 T(!!(await p.$('#vis')),'"Lihat turnamen lain" (?lihat) → halaman Lihat Turnamen tampil di HP panitia');
 await p.click('#visAdm');await p.waitForTimeout(400);if(await p.$('.dlg [data-a="self"]')){await p.click('.dlg [data-a="self"]');await p.waitForTimeout(400);}
 T(!(await p.$('#vis'))&&!/\?lihat/.test(p.url()),'"Saya panitia" → kembali ke aplikasi, ?lihat dibuang dari alamat');
 const n1=await p.evaluate(()=>window.__dxo.db.tours.length);T(n1===1,'data turnamen panitia tetap utuh');
 const k=require('fs').readFileSync(__dirname+'/../../k-t27-lihat.html','utf8');T(/href="\.\/\?lihat">Lihat turnamen lain/.test(k),'halaman peserta: tautan memakai ./?lihat');
 T(!errs.length,'tanpa error halaman '+errs.join('|'));
 console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();})();
