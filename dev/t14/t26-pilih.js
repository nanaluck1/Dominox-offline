// Uji patch T14: layar Pilih Pelanggaran (ORADO & denda biasa). node t26-pilih.js (server 127.0.0.1:8765)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t14-pilih.html',SHOT=process.env.SHOT;const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,250):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
async function open(p,orado){await p.evaluate(o=>{const D=window.__dxo,db=D.db;db.tours.unshift({id:'T'+o,name:'U',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,orado:o?{on:true}:undefined,koSets:'bo3',parts:[],matches:[],ko:null,tables:2,dn:{on:true}});db.cur='T'+o;const t=db.tours[0];for(let i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pas '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);D.save();D.render();},orado?1:0);
 await p.evaluate(()=>window.DX.go('jadwal'));await W(p,300);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches[0].id);await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,300);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:400,height:860},deviceScaleFactor:SHOT?2:1})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,500);await open(p,true);
 await p.click('[data-dn="add"]');await W(p,200);
 ok('Form: dropdown bawaan diganti tombol pilihan (menampilkan pilihan awal)',await p.isVisible('#dnTBtn')&&/Menyentuh batu/.test(await p.textContent('#dnTBtn')),await p.textContent('#dnTBtn'));
 if(SHOT)await p.screenshot({path:SHOT+'-form.png'});
 await p.click('#dnTBtn');await W(p,200);
 const g=await p.$$eval('.vp-g',x=>x.map(y=>y.querySelector('.vp-gh').textContent));
 ok('Layar Pilih Pelanggaran: judul, kartu kelompok dengan label pasal (+ Lainnya sejak T15)',/Pilih Pelanggaran/.test(await p.textContent('.vp-h'))&&g.length>=3&&/Ringan \(Psl 14a\)Psl 14a · Ringan/i.test(g[0])&&/\+11 lawan · Psl 14b/.test(g[1])&&/Psl 10/.test(g[2]),g);
 ok('Pilihan saat ini bertanda centang',(await p.$$eval('.vp-r.on',x=>x.map(y=>y.dataset.vp))).join()==='o1');
 if(SHOT)await p.screenshot({path:SHOT+'-pilih.png'});
 await p.click('.vp-r[data-vp="o5"]');ok('Ketuk pilihan lain: centang pindah',(await p.$$eval('.vp-r.on',x=>x.map(y=>y.dataset.vp))).join()==='o5');
 await p.click('[data-vpx]');await W(p);ok('Kembali/tutup tanpa konfirmasi: pilihan tidak berubah',!(await p.$('.vp'))&&(await p.inputValue('#dnT'))==='o1');
 await p.click('#dnTBtn');await W(p);await p.click('.vp-r[data-vp="o5"]');await p.click('#vpOk');await W(p);
 ok('Konfirmasi: nilai & tombol berubah, akibat diperbarui (+11 untuk Biru)',(await p.inputValue('#dnT'))==='o5'&&/Tidak menurunkan batu/.test(await p.textContent('#dnTBtn'))&&/\+11 poin untuk Biru/.test(await p.textContent('#dnV')),await p.textContent('#dnV'));
 await p.click('.dlg [data-s]');await W(p,300);const v=await p.evaluate(()=>window.__dxo.db.tours[0].viol.slice(-1)[0]);ok('Tersimpan sesuai pilihan',v.vt==='o5'&&v.side==='r'&&v.pts===11,v);
 await p.$eval('[data-skx="wto"]',b=>b.click());await W(p,200);ok('Tombol +11 LEWAT 30 DTK: pilihan awal "Melebihi batas waktu"',/Melebihi batas waktu/.test(await p.textContent('#dnTBtn')));
 await p.click('#dnTBtn');await W(p);await p.keyboard.press('Escape');await W(p);ok('Esc menutup layar pilihan, form tetap terbuka',!(await p.$('.vp'))&&!!(await p.$('.dlg #dnT')));
 await p.click('.dlg [data-c]');await W(p);await p.click('[data-skx="close"]');await W(p,300);
 await open(p,false);await p.click('[data-dn="add"]');await W(p,200);await p.click('#dnTBtn');await W(p);
 ok('Denda biasa: layar "Pilih Jenis Denda" dengan kartu kategori',/Pilih Jenis Denda/.test(await p.textContent('.vp-h'))&&(await p.$$('.vp-g')).length>=3);
 const last=await p.$$eval('.vp-r',x=>x[x.length-1].dataset.vp);await p.click('.vp-r[data-vp="'+last+'"]');await p.click('#vpOk');await W(p);
 ok('Denda biasa: konfirmasi memperbarui nilai denda',(await p.inputValue('#dnT'))===last&&/poin/.test(await p.textContent('#dnV')));
 ok('Tidak ada error JS',E.length===0,E);await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');})();
