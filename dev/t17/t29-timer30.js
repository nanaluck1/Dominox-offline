// Uji patch T17: timer 30 detik saja, +11 hanya saat waktu habis. node t29-timer30.js (server 127.0.0.1:8765)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t17-timer30.html',SHOT=process.env.SHOT;const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,250):''));}
async function open(p,orado){await p.evaluate(o=>{const D=window.__dxo,db=D.db;db.tours.unshift({id:'T'+o,name:'U',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,orado:o?{on:true}:undefined,koSets:'bo3',parts:[],matches:[],ko:null,tables:2});db.cur='T'+o;const t=db.tours[0];for(let i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pas '+i,p1:'A'+i,p2:'B'+i,group:'A'});D.genSchedule(t);D.save();D.render();},orado?1:0);
 await p.evaluate(()=>window.DX.go('jadwal'));await p.clock.runFor(300);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await p.clock.runFor(200);}
 const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches[0].id);await p.click('.match[data-mid="'+mid+'"] [data-calc]');await p.clock.runFor(300);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:400,height:860},deviceScaleFactor:SHOT?2:1})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('dxo_skor_pref',JSON.stringify({dur:15})));
 await p.clock.install();await p.goto('http://127.0.0.1:8765/'+FILE);await p.clock.runFor(600);await open(p,true);
 ok('Tombol 15 detik & 30 detik tidak ada',(await p.$$('[data-skt]')).length===0);
 ok('Pengaturan lama 15 detik di HP diabaikan: timer 00:30',(await p.textContent('#sktNum'))==='00:30');
 const bx=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return {box:r('#sktBox'),rs:r('[data-skx="reset"]')};});
 ok('RESET di samping angka, di dalam kotak timer',bx.rs.width<=100&&bx.rs.right<=bx.box.right,bx);
 ok('+11 LEWAT 30 DTK tersembunyi saat timer siap',!(await p.isVisible('[data-skx="wto"]')));
 if(SHOT)await p.screenshot({path:SHOT+'-siap.png'});
 await p.click('#sktTap');await p.clock.runFor(5000);ok('+11 tetap tersembunyi saat berjalan',!(await p.isVisible('[data-skx="wto"]'))&&(await p.textContent('#sktSt'))==='berjalan');
 await p.clock.runFor(26000);ok('Waktu habis: banner WAKTU HABIS & tombol +11 tampil',await p.isVisible('.skx-wo')&&await p.isVisible('[data-skx="wto"]'));
 await p.waitForTimeout(6500);ok('Setelah berkedip, banner tetap terlihat (tidak ada ruang kosong)',await p.evaluate(()=>{const c=getComputedStyle(document.querySelector('.skx-wo'));return c.visibility==='visible'&&+c.opacity>0.9;}));
 if(SHOT)await p.screenshot({path:SHOT+'-habis.png'});
 await p.click('[data-skx="wto"]');await p.clock.runFor(300);ok('Ketuk +11: form pelanggaran dengan jenis "Melebihi batas waktu"',(await p.inputValue('#dnT'))==='o10');
 await p.click('.dlg [data-s]');await p.clock.runFor(300);ok('Tersimpan: Biru +11 (Merah melanggar)',(await p.textContent('#skxTB'))==='11');
 await p.click('[data-skx="reset"]');await p.clock.runFor(1300);ok('RESET: berjalan lagi dari 00:30 (00:29), tombol +11 tersembunyi',(await p.textContent('#sktNum'))==='00:29'&&!(await p.isVisible('[data-skx="wto"]')));
 await p.click('[data-skx="close"]');await p.clock.runFor(300);await open(p,false);await p.click('#sktTap');await p.clock.runFor(31000);
 ok('Turnamen biasa: waktu habis tanpa tombol +11, tanpa ruang kosong',!(await p.$('[data-skx="wto"]'))&&!(await p.$('.skx-wtw')));
 ok('Tidak ada error JS',E.length===0,E);await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');})();
