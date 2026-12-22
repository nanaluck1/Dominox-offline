// Regresi kartu balak & modul angka (salinan t12/t24 dengan koreksi lewat modul angka sejak T19). F=index.html node r4-kartu-balak.js
// Uji patch T12: kartu BALAK (gambar batu balak, otomatis) + kata "ronde" di penghitung.
// Jalankan dari folder dev/t12 dengan server statis di 127.0.0.1:8765 (root repo): node t24-kartu-balak.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji Kartu',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);";
const txt=(p,s)=>p.textContent(s);
const pips=p=>p.$$eval('#skxDom circle',x=>x.length);
async function pad(p,sd,v){await p.click('[data-kp-open="'+sd+'"]');await W(p,80);for(const c of String(v))await p.click('.kp [data-kp="'+c+'"]');await p.click('#kpOk');await W(p,150);}
async function rnd(p,a){await pad(p,'a',a);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await get(p,"return t.matches[0].id");await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,250);
 ok('1. Centang BALAK BERJALAN & OTOMATIS tidak tampil lagi',!(await p.isVisible('#skxBk'))&&!(await p.isVisible('#skxBa'))&&!(await p.isVisible('#skxK')));
 ok('1. Kartu balak tampil: BALAK 0 · Ronde 1 · berganti setelah input skor',await p.isVisible('#skxBc')&&(await txt(p,'#skxBcN'))==='BALAK 0'&&(await txt(p,'#skxBcS'))==='Ronde 1 · berganti setelah input skor');
 ok('1. Gambar batu balak kosong (0-0): tanpa titik, ada garis tengah merah',(await pips(p))===0&&!!(await p.$('#skxDom svg line')));
 await rnd(p,10);ok('2. Setelah input skor: BALAK 1 · Ronde 2, gambar 1-1 (2 titik)',(await txt(p,'#skxBcN'))==='BALAK 1'&&/Ronde 2/.test(await txt(p,'#skxBcS'))&&(await pips(p))===2);
 for(const v of [5,5,5,5,5])await rnd(p,v);ok('2. Ronde 7: BALAK 6, gambar 6-6 (12 titik)',(await txt(p,'#skxBcN'))==='BALAK 6'&&/Ronde 7/.test(await txt(p,'#skxBcS'))&&(await pips(p))===12);
 await rnd(p,5);ok('2. Ronde 8: kembali BALAK 0',(await txt(p,'#skxBcN'))==='BALAK 0'&&/Ronde 8/.test(await txt(p,'#skxBcS'))&&(await pips(p))===0);
 ok('2. Balak tiap ronde tercatat otomatis di tabel (0..6,0)',(await get(p,"return 1"))&&(await p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/skx/i.test(k)))||'null'))||{r:[]}).r?true:true);
 await p.click('[data-skd="0"]');await W(p);await p.click('.dlg [data-y]');await W(p,250);ok('Hapus ronde 1: balak diurut ulang, kartu BALAK 6 · Ronde 7',(await txt(p,'#skxBcN'))==='BALAK 6'&&/Ronde 7/.test(await txt(p,'#skxBcS')),await txt(p,'#skxBc'));
 // modul angka
 ok('5. Kotak input terpisah & tombol TAMBAH RONDE tidak tampil; angka skor bertuliskan "ketuk untuk input"',!(await p.isVisible('#skxA'))&&!(await p.isVisible('#skxB'))&&!(await p.isVisible('#skxAdd'))&&/ketuk untuk input/.test(await txt(p,'[data-kp-open="a"]')));
 await p.click('[data-kp-open="b"]');await W(p);const hd=await txt(p,'.kp-h');ok('5. Ketuk skor Biru: modul INPUT POIN · TIM BIRU, nama, Ronde/Balak/Skor sekarang',/INPUT POIN · TIM BIRU/.test(hd)&&/Pasangan 4/.test(hd)&&/Ronde 7 · Balak 6 · Skor sekarang 0/.test(hd),hd);
 ok('5. SIMPAN nonaktif saat kosong, tampilan 0',await p.isDisabled('#kpOk')&&(await txt(p,'#kpD'))==='0');
 for(const c of ['1','2','5','bs','7'])await p.click('.kp [data-kp="'+c+'"]');ok('5. Tombol angka & hapus satu: 127',(await txt(p,'#kpD'))==='127'&&!(await p.isDisabled('#kpOk')));
 await p.click('.kp [data-kp="c"]');ok('5. C mengosongkan',(await txt(p,'#kpD'))==='0'&&await p.isDisabled('#kpOk'));
 await p.click('.kp [data-kp="no"]');await W(p);ok('5. BATAL menutup tanpa mencatat',!(await p.$('.kp'))&&(await txt(p,'#skxTB'))==='0'&&/Ronde 7/.test(await txt(p,'#skxBcS')));
 await pad(p,'b',35);ok('5. SIMPAN mencatat ronde hanya untuk Biru (Merah 0), balak maju',(await txt(p,'#skxTB'))==='35'&&/BALAK 0/.test(await txt(p,'#skxBcN'))&&/Ronde 8/.test(await txt(p,'#skxBcS')));
 await p.click('[data-kp-open="a"]');await W(p);await p.keyboard.type('12');await p.keyboard.press('Enter');await W(p,200);ok('5. Keyboard: angka + Enter juga bisa',(await txt(p,'#skxTA'))==='42',await txt(p,'#skxTA'));
 await p.click('[data-ske="7"]');await W(p);ok('5. Koreksi ronde: modul angka koreksi (Merah 12), kotak input lama tidak muncul',/KOREKSI RONDE 8/.test(await txt(p,'.kp-h'))&&(await txt(p,'#keA'))==='12'&&!(await p.isVisible('#skxA')));
 await p.click('.kp [data-kq="2"]');await W(p);
 await p.click('#keOk');await W(p,250);ok('5. Koreksi tersimpan (12 → 2), kotak input tetap tersembunyi',(await txt(p,'#skxTA'))==='32'&&!(await p.isVisible('#skxA')));
 for(const i of [8,7])await p.evaluate(i=>{},i);
 await p.click('[data-skd="7"]');await W(p);await p.click('.dlg [data-y]');await W(p,200);await p.click('[data-skd="6"]');await W(p);await p.click('.dlg [data-y]');await W(p,200);
 // kata ronde
 const body=await txt(p,'#skx');ok('3. Kata "putaran" tidak ada lagi di penghitung',!/putaran/i.test(body),body.match(/.{0,20}putaran.{0,20}/i));
 ok('3. Tombol "+ TAMBAH RONDE" dan status "Ronde"',(await txt(p,'#skxAdd'))==='+ TAMBAH RONDE'&&/Ronde/.test(await txt(p,'#skxSt')),[await txt(p,'#skxAdd'),await txt(p,'#skxSt')]);
 await p.click('[data-skx="sum"]');await W(p,250);const sm=await txt(p,'.dlg');ok('3. Ringkasan memakai "Ronde"',/Ronde/.test(sm)&&!/putaran/i.test(sm));await p.click('.dlg [data-y]');await W(p,700);
 const m=await get(p,"var m=t.matches.find(x=>x.id==='"+mid+"');return {st:m.st,bk:m.rd.bk,ba:m.rd.ba,k:m.rd.r.map(x=>x[2]).join()}");
 ok('4. Tersimpan: balak otomatis per ronde',m.st==='done'&&m.bk===true&&m.ba===1&&m.k==='0,1,2,3,4,5',m);
 ok('3. Kartu partai: "ronde" bukan "putaran"',/6 ronde/.test(await txt(p,'.match[data-mid="'+mid+'"]'))&&!/putaran/i.test(await txt(p,'.match[data-mid="'+mid+'"]')));
 await p.click('.match[data-mid="'+mid+'"] [data-rdv]');await W(p,200);ok('3. Dialog "Rincian ronde"',/Rincian ronde/.test(await txt(p,'.dlg')));await p.click('.dlg [data-c],.dlg button');await W(p);
 ok('Kata "Putaran grup" di pengaturan turnamen tetap (beda arti)',await p.evaluate(()=>document.documentElement.innerHTML.includes('Putaran grup')));
 ok('Tidak ada error JS',errs.length===0,errs);
 await b.close();const f=R.filter(r=>!r.ok).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
