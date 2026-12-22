// Versi T16 dari t27: isian nama dihapus (nama tersimpan "Pelanggaran lainnya"), label "Tim yang melanggar".
// Uji patch T15: ORADO "Pelanggaran lainnya" (nama & poin isi sendiri). node t27-lainnya.js (server 127.0.0.1:8765)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t16-tim.html',SHOT=process.env.SHOT;const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,250):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const tot=async p=>[await p.textContent('#skxTA'),await p.textContent('#skxTB')].map(Number);
async function lain(p,sd,nm,pt,brt){await p.click('[data-dn="add"]');await W(p,200);await p.click('.dlg [data-sd="'+sd+'"]');await p.click('#dnTBtn');await W(p);await p.click('.vp-r[data-vp="o15"]');await p.click('#vpOk');await W(p);
 if(pt!=null){await p.fill('#orLnP',String(pt));await p.dispatchEvent('#orLnP','input');}if(brt===false)await p.uncheck('#orLnB');await W(p);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:400,height:860},deviceScaleFactor:SHOT?2:1})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,500);
 await p.evaluate(()=>{const D=window.__dxo,db=D.db;db.tours.unshift({id:'T1',name:'U',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,orado:{on:true},koSets:'bo3',parts:[],matches:[],ko:null,tables:2});db.cur='T1';const t=db.tours[0];for(let i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pas '+i,p1:'A'+i,p2:'B'+i,group:'A'});D.genSchedule(t);D.save();D.render();});
 await p.evaluate(()=>window.DX.go('jadwal'));await W(p,300);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches[0].id);await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,300);
 await p.click('[data-dn="add"]');await W(p,200);ok('Isian lainnya tersembunyi untuk jenis biasa',!(await p.isVisible('#orLn')));await p.click('#dnTBtn');await W(p);
 const g=await p.$$eval('.vp-g .vp-gh',x=>x.map(y=>y.textContent));ok('Layar pilihan: kartu "Lainnya (aturan tambahan)" dengan "Pelanggaran lainnya"',/Lainnya/.test(g[g.length-1])&&!!(await p.$('.vp-r[data-vp="o15"]')),g);
 await p.click('[data-vpx]');await W(p);await p.click('.dlg [data-c]');await W(p);
 await lain(p,'r','Terlambat hadir di meja',15);
 ok('Pilih lainnya: tanpa isian nama, ada label Tim yang melanggar, poin, centang berat (aktif) tampil; akibat +15 untuk Biru',!(await p.$('#orLnN'))&&await p.isVisible('#orLnP')&&/Tim yang melanggar/.test(await p.textContent('.dlg'))&&await p.isChecked('#orLnB')&&/\+15 poin untuk Biru · dihitung berat/.test(await p.textContent('#dnV')),await p.textContent('#dnV'));
 if(SHOT)await p.screenshot({path:SHOT+'-form.png'});
 await p.click('.dlg [data-s]');await W(p,300);let v=await p.evaluate(()=>window.__dxo.db.tours[0].viol.slice(-1)[0]);
 ok('Tersimpan: nama "Pelanggaran lainnya", 15 poin, berat',v.vt==='o15'&&v.kind==='Pelanggaran lainnya'&&v.pts===15&&v.tot===15&&v.brt===1&&v.ok==='lain',v);
 ok('Skor: Biru +15',JSON.stringify(await tot(p))==='[0,15]',await tot(p));
 ok('Daftar pelanggaran menampilkan "Pelanggaran lainnya"',/Pelanggaran lainnya/.test(await p.textContent('#skx')));
 await lain(p,'b','Ponsel berbunyi',5,false);ok('Tanpa centang berat: akibat tidak menyebut berat',/\+5 poin untuk Merah$/.test(await p.textContent('#dnV')),await p.textContent('#dnV'));
 await p.click('.dlg [data-s]');await W(p,300);ok('Merah +5, berat Biru tetap 0',JSON.stringify(await tot(p))==='[5,15]'&&/Biru 0/.test(await p.textContent('#skxSt')),[await tot(p),await p.textContent('#skxSt')]);
 await lain(p,'r',null,'');await p.click('.dlg [data-s]');await W(p);ok('Validasi: poin kosong ditolak',!!(await p.$('.dlg #orLnP')));
 await p.fill('#orLnP','abc');await p.click('.dlg [data-s]');await W(p);ok('Validasi: poin bukan angka ditolak',!!(await p.$('.dlg #orLnP')));
 await p.fill('#orLnP','11');await p.click('.dlg [data-s]');await W(p,300);
 await lain(p,'r','Y',11);await p.click('.dlg [data-s]');await W(p,300);
 ok('Akumulasi: 3 "lainnya" berat Merah di set yang sama = Merah kalah set (Biru 101)',/101/.test(await p.textContent('#skxH'))&&/BIRU MENANG/.test(await p.textContent('#skxH')),(await p.textContent('#skxH')).slice(0,160));
 await p.click('[data-dn="del"]');await W(p);await p.click('.dlg [data-y]');await W(p,300);
 const vid=await p.evaluate(()=>window.__dxo.db.tours[0].viol.find(v=>v.side==='b'&&v.vt==='o15').id);await p.click('[data-dn="ed"][data-v="'+vid+'"]');await W(p,250);
 ok('Koreksi: isian terisi dari catatan (poin, tanpa berat)',(await p.inputValue('#orLnP'))==='5'&&!(await p.isChecked('#orLnB')));
 await p.fill('#orLnP','20');await p.dispatchEvent('#orLnP','input');await p.click('.dlg [data-s]');await W(p,300);v=await p.evaluate(()=>window.__dxo.db.tours[0].viol.find(v=>v.side==='b'&&v.vt==='o15'));ok('Koreksi tersimpan: 20 poin',v.pts===20&&v.brt===0,v);
 await p.click('[data-dn="cfg"]');await W(p);ok('Daftar aturan memuat "Pelanggaran lainnya"',/Pelanggaran lainnya/.test(await p.textContent('.dlg')));
 ok('Tidak ada error JS',E.length===0,E);await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');})();
