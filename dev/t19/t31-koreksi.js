// Uji patch T19: koreksi ronde lewat modul angka. node t31-koreksi.js (server 127.0.0.1:8765)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t19-koreksi.html',SHOT=process.env.SHOT;const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,250):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
async function open(p,orado){await p.evaluate(o=>{const D=window.__dxo,db=D.db;db.tours.unshift({id:'T'+o,name:'U',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,orado:o?{on:true}:undefined,koSets:'bo3',parts:[],matches:[],ko:null,tables:2});db.cur='T'+o;const t=db.tours[0];for(let i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pas '+i,p1:'A'+i,p2:'B'+i,group:'A'});D.genSchedule(t);D.save();D.render();},orado?1:0);
 await p.evaluate(()=>window.DX.go('jadwal'));await W(p,300);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches[0].id);await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,300);return mid;}
async function pad(p,sd,v){await p.click('[data-kp-open="'+sd+'"]');await W(p,80);for(const c of String(v))await p.click('.kp [data-kp="'+c+'"]');await p.click('#kpOk');await W(p,150);}
const keys=async(p,s)=>{for(const c of s)await p.click('.kp [data-kq="'+c+'"]');};
const tot=async p=>[await p.textContent('#skxTA'),await p.textContent('#skxTB')].map(Number);
const rows=p=>p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/^dxo_skor:/.test(k)||/^dxo_skor_/.test(k)&&!/pref/.test(k));return null;});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({serviceWorkers:'block',viewport:{width:400,height:860},deviceScaleFactor:SHOT?2:1})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,500);const mid=await open(p,false);
 await pad(p,'a',20);await pad(p,'b',15);await pad(p,'a',7);
 ok('Awal: 27–15',JSON.stringify(await tot(p))==='[27,15]');
 await p.click('[data-ske="1"]');await W(p,200);const h=await p.textContent('.kp-h');
 ok('✎ ronde 2: modul "KOREKSI RONDE 2", nilai lama Merah 0 – Biru 15, kotak input lama tidak muncul',/KOREKSI RONDE 2/.test(h)&&/Merah 0 – Biru 15/.test(h)&&(await p.textContent('#keA'))==='0'&&(await p.textContent('#keB'))==='15'&&!(await p.isVisible('#skxA')),h);
 if(SHOT)await p.screenshot({path:SHOT+'-koreksi.png'});
 ok('Kotak Merah aktif lebih dulu',await p.evaluate(()=>document.querySelector('[data-ke="a"]').classList.contains('on')));
 await p.click('[data-ke="b"]');await keys(p,['1','8']);ok('Ketuk Biru lalu ketik: nilai lama diganti (18)',(await p.textContent('#keB'))==='18');
 await keys(p,['bs']);ok('⌫ menghapus satu angka (1)',(await p.textContent('#keB'))==='1');
 await keys(p,['2']);await p.click('[data-ke="a"]');await keys(p,['5']);ok('Pindah ke Merah lalu ketik 5',(await p.textContent('#keA'))==='5'&&(await p.textContent('#keB'))==='12');
 await keys(p,['no']);await W(p);ok('BATAL: tidak ada perubahan',JSON.stringify(await tot(p))==='[27,15]'&&!(await p.$('#keBg')));
 await p.click('[data-ske="1"]');await W(p);await p.click('[data-ke="b"]');await keys(p,['1','2']);await p.click('[data-ke="a"]');await keys(p,['5']);await keys(p,['ok']);await W(p,300);
 ok('SIMPAN KOREKSI: ronde 2 jadi 5–12, total 32–12',JSON.stringify(await tot(p))==='[32,12]',await tot(p));
 ok('Setelah koreksi kotak input lama tetap tersembunyi, balak tidak berubah',!(await p.isVisible('#skxA'))&&/BALAK 3/.test(await p.textContent('#skxBcN')));
 await p.click('[data-ske="0"]');await W(p);await p.keyboard.type('30');await p.keyboard.press('Tab');await p.keyboard.type('1');await p.keyboard.press('Enter');await W(p,300);
 ok('Keyboard: angka, Tab pindah tim, Enter simpan (ronde 1 jadi 30–1)',JSON.stringify(await tot(p))==='[42,13]',await tot(p));
 await p.click('[data-ske="0"]');await W(p);await keys(p,['c']);await p.click('[data-ke="b"]');await keys(p,['c']);ok('Dua kotak kosong: SIMPAN nonaktif',await p.isDisabled('#keOk'));await keys(p,['no']);await W(p);
 await p.click('[data-kp-open="a"]');await W(p);ok('Input poin biasa tetap jalan setelah koreksi',!!(await p.$('.kp [data-kp="1"]')));await p.click('.kp [data-kp="no"]');await W(p);
 await p.click('[data-skx="close"]');await W(p,300);await open(p,true);
 await pad(p,'a',30);await p.click('[data-ske="0"]');await W(p);ok('ORADO: judul "KOREKSI RONDE 1 · SET 1", ada ×2 dan +50',/KOREKSI RONDE 1 · SET 1/.test(await p.textContent('.kp-h'))&&!!(await p.$('.kp [data-kq="x2"]')));
 await keys(p,['x2']);ok('ORADO: ×2 pada kotak aktif (30 → 60)',(await p.textContent('#keA'))==='60');await keys(p,['ok']);await W(p,300);ok('ORADO: koreksi tersimpan 60',(await p.textContent('#skxTA'))==='60');
 ok('Tidak ada error JS',E.length===0,E);await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');})();
