// Uji patch T18: kolom Catatan dihapus, catatan otomatis = ronde berjalan. node t30-catatan-ronde.js (server 127.0.0.1:8765)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t18-ronde.html',SHOT=process.env.SHOT;const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,250):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
async function open(p,orado){await p.evaluate(o=>{const D=window.__dxo,db=D.db;db.tours.unshift({id:'T'+o,name:'U',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,orado:o?{on:true}:undefined,koSets:'bo3',parts:[],matches:[],ko:null,tables:2,dn:{on:true}});db.cur='T'+o;const t=db.tours[0];for(let i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pas '+i,p1:'A'+i,p2:'B'+i,group:'A'});D.genSchedule(t);D.save();D.render();},orado?1:0);
 await p.evaluate(()=>window.DX.go('jadwal'));await W(p,300);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches[0].id);await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,300);}
async function pad(p,sd,v){await p.click('[data-kp-open="'+sd+'"]');await W(p,80);for(const c of String(v))await p.click('.kp [data-kp="'+c+'"]');await p.click('#kpOk');await W(p,150);}
const last=p=>p.evaluate(()=>window.__dxo.db.tours[0].viol.slice(-1)[0]);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:400,height:860},deviceScaleFactor:SHOT?2:1})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,500);await open(p,true);
 await pad(p,'a',20);await pad(p,'b',15);
 await p.click('[data-dn="add"]');await W(p,200);const h=await p.textContent('.dlg h3');
 ok('ORADO: kolom Catatan tidak ada; judul "Catat pelanggaran · Set 1 · Ronde 3"',!(await p.isVisible('#dnNote'))&&!/Catatan/.test(await p.textContent('.dlg'))&&h==='Catat pelanggaran · Set 1 · Ronde 3',h);
 if(SHOT)await p.screenshot({path:SHOT+'-form.png'});
 await p.click('.dlg [data-s]');await W(p,300);let v=await last(p);ok('ORADO: tersimpan dengan catatan "Ronde 3"',v.note==='Ronde 3',v.note);
 ok('Daftar pelanggaran menampilkan "Ronde 3"',/Ronde 3/.test(await p.textContent('#skx')));
 await p.click('[data-dn="ed"][data-v="'+v.id+'"]');await W(p,250);ok('Koreksi: judul memakai catatan lama "Ronde 3"',/Koreksi pelanggaran · Set 1 · Ronde 3/.test(await p.textContent('.dlg h3')));
 await p.click('.dlg [data-c]');await W(p,300);
 await p.click('[data-skx="close"]');await W(p,300);
 await open(p,false);await pad(p,'a',10);await p.click('[data-dn="add"]');await W(p,200);
 ok('Denda biasa: tanpa kolom Catatan, judul "Catat denda · Ronde 2"',!(await p.isVisible('#dnNote'))&&(await p.textContent('.dlg h3'))==='Catat denda · Ronde 2',await p.textContent('.dlg h3'));
 const o=await p.$$eval('#dnT option',x=>x.map(y=>y.value).filter(Boolean));await p.selectOption('#dnT',o[0]);await p.click('.dlg [data-s]');await W(p,300);v=await last(p);ok('Denda biasa: tersimpan dengan catatan "Ronde 2"',v.note==='Ronde 2',v.note);
 ok('Tidak ada error JS',E.length===0,E);await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');})();
