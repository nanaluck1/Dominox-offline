// Regresi timer ringkas & tim (salinan t13/t25 sejak T17: tanpa tombol 15/30; +11 hanya tampil saat waktu habis). F=index.html node r5-timer-tim.js
// Uji patch T13: Match Timer ringkas + form pelanggaran/denda tanpa dropdown pemain (pilih tim saja).
// Jalankan dari dev/t13 dengan server statis 127.0.0.1:8765: node t25-timer-tim.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index.html';const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,250):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
async function open(p,orado){await p.evaluate(o=>{const D=window.__dxo,db=D.db;db.tours.unshift({id:'T'+o,name:'U',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,orado:o?{on:true}:undefined,koSets:'bo3',parts:[],matches:[],ko:null,tables:2,dn:{on:true}});db.cur='T'+o;const t=db.tours[0];for(let i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pas '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);D.save();D.render();},orado?1:0);
 await p.evaluate(()=>window.DX.go('jadwal'));await W(p,300);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches[0].id);await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,300);return mid;}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,500);await open(p,true);
 const bx=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return {tm:r('#sktBox').height,d:r('#sktBox'),rs:r('[data-skx="reset"]'),wt:r('[data-skx="wto"]')};});
 ok('Timer: tanpa tombol durasi, RESET di samping angka, +11 tersembunyi sebelum waktu habis',(await p.$$('[data-skt]')).length===0&&bx.rs.width<=100&&!(await p.isVisible('[data-skx="wto"]')),bx);
  ok('Timer: kotak lebih ringkas (< 340px)',bx.tm<340,bx.tm);
 await p.click('[data-skx="reset"]');await W(p,300);ok('RESET tetap memulai timer',(await p.textContent('#sktSt'))==='berjalan');
 await p.click('[data-dn="add"]');await W(p,200);ok('ORADO: form pelanggaran tanpa dropdown pemain, ada tombol Tim Merah/Biru',!(await p.isVisible('#dnPl'))&&!/Pemain yang melanggar/.test(await p.textContent('.dlg'))&&!!(await p.$('.dlg [data-sd="r"]'))&&!!(await p.$('.dlg [data-sd="b"]')));
 await p.click('.dlg [data-sd="b"]');await p.selectOption('#dnT','o4');await W(p);ok('ORADO: pilih Tim Biru → akibat +11 untuk Merah',/Merah/.test(await p.textContent('#dnV')),await p.textContent('#dnV'));
 await p.click('.dlg [data-s]');await W(p,300);const v=await p.evaluate(()=>window.__dxo.db.tours[0].viol.slice(-1)[0]);ok('ORADO: tersimpan atas nama Tim Biru, tanpa pemain',v.side==='b'&&!v.pl,v);
 await p.click('[data-skx="close"]');await W(p,300);await open(p,false);
 await p.click('[data-dn="add"]');await W(p,200);ok('Denda biasa: tanpa dropdown pemain',!(await p.isVisible('#dnPl'))&&!/Pemain yang melanggar/.test(await p.textContent('.dlg')));
 const o=await p.$$eval('#dnT option',x=>x.map(y=>y.value).filter(Boolean));await p.click('.dlg [data-sd="r"]');await p.selectOption('#dnT',o[o.length-1]);await W(p);await p.click('.dlg [data-s]');await W(p,300);
 const v2=await p.evaluate(()=>window.__dxo.db.tours[0].viol.slice(-1)[0]);ok('Denda biasa: tersimpan atas nama Tim Merah, tanpa pemain',v2&&v2.side==='r'&&!v2.pl,v2);
 ok('Tidak ada error JS',E.length===0,E);await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');})();
