// Uji patch T10: Balak Berjalan = balak pembuka tiap putaran (0,1,…,6, lalu kembali 0).
// Jalankan dari folder dev/t10 dengan server statis di 127.0.0.1:8765 (root repo): node t22-balak.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t10-balak.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji Balak',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);";
const txt=(p,s)=>p.textContent(s);
const balak=p=>p.$$eval('.skx-tb tbody tr',x=>x.map(r=>r.querySelectorAll('td')[3].textContent.trim()).join(','));
async function rnd(p,a,b){await p.fill('#skxA',a);await p.fill('#skxB',b);await p.click('#skxAdd');await W(p,120);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await get(p,"return t.matches[0].id");await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,250);
 await p.check('#skxBk');await W(p);await p.check('#skxBa');await W(p);
 ok('OTOMATIS: keterangan urutan balak tampil',/putaran 1 = balak 0/.test(await txt(p,'#skxBaL')));
 ok('Sebelum putaran 1: balak berikut 0',/Balak berikut 0/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 for(let i=0;i<9;i++)await rnd(p,String(i+1),'');
 ok('1. Putaran 1–9: balak 0,1,2,3,4,5,6 lalu kembali 0,1',(await balak(p))==='0,1,2,3,4,5,6,0,1',await balak(p));
 ok('Balak berikut (putaran 10) = 2',/Balak berikut 2/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 ok('Tidak ada "Total balak" lagi',!/Total balak/.test(await txt(p,'#skx')));
 // denda tidak memajukan balak
 await p.click('[data-dn="add"]');await W(p,200);await p.click('.dlg [data-sd="r"]');await p.selectOption('#dnT','d2');await p.click('.dlg [data-s]');await W(p,350);
 ok('2. Input denda tidak memajukan balak (tetap balak berikut 2)',/Balak berikut 2/.test(await txt(p,'#skxSt'))&&(await balak(p))==='0,1,2,3,4,5,6,0,1');
 // koreksi putaran tidak mengubah balak
 await p.click('[data-ske="3"]');await W(p);await p.fill('#skxA','20');await p.click('#skxAdd');await W(p);
 ok('3. Koreksi skor putaran 4: balak tetap urut',(await balak(p))==='0,1,2,3,4,5,6,0,1');
 // hapus putaran: urutan dihitung ulang
 await p.click('[data-skd="1"]');await W(p);await p.click('.dlg [data-y]');await W(p,250);
 ok('4. Hapus putaran 2: urutan balak dihitung ulang 0..6,0',(await balak(p))==='0,1,2,3,4,5,6,0',await balak(p));
 // manual: isian terisi balak berikut, −/+ berputar 0..6
 await p.uncheck('#skxBa');await W(p);
 ok('5. Manual: isian balak terisi balak berikut (1)',(await p.inputValue('#skxK'))==='1',await p.inputValue('#skxK'));
 await p.click('[data-skx="bk-"]');await p.click('[data-skx="bk-"]');ok('5. Tombol − dari 0 berputar ke 6',(await p.inputValue('#skxK'))==='6');
 await p.click('[data-skx="bk+"]');ok('5. Tombol + dari 6 kembali ke 0',(await p.inputValue('#skxK'))==='0');
 await p.fill('#skxK','4');await rnd(p,'3','');ok('5. Manual: balak pilihan (4) dicatat',(await balak(p)).endsWith(',4'),await balak(p));
 ok('5. Manual: balak berikut melanjutkan dari pilihan (5)',(await p.inputValue('#skxK'))==='5'&&/Balak berikut 5/.test(await txt(p,'#skxSt')));
 await p.fill('#skxK','9');await rnd(p,'1','');ok('Manual: balak di luar 0–6 ditolak',(await balak(p)).split(',').length===9);
 // kembali OTOMATIS: dinomori ulang dari putaran 1
 await p.check('#skxBa');await W(p);ok('6. OTOMATIS lagi: semua putaran dinomori ulang 0..6,0,1',(await balak(p))==='0,1,2,3,4,5,6,0,1',await balak(p));
 // simpan
 await p.click('[data-skx="sum"]');await W(p,250);const sm=await txt(p,'.dlg');ok('Ringkasan menyebut balak terakhir',/Balak terakhir 1/.test(sm),sm.slice(0,300));
 await p.click('.dlg [data-y]');await W(p,700);
 const m=await get(p,"var m=t.matches.find(x=>x.id==='"+mid+"');return {st:m.st,bk:m.rd&&m.rd.bk,ba:m.rd&&m.rd.ba,k:m.rd&&m.rd.r.map(x=>x[2]).join()};");
 ok('7. Tersimpan: balak per putaran 0..6,0,1',m.st==='done'&&m.bk===true&&m.ba===1&&m.k==='0,1,2,3,4,5,6,0,1',m);
 ok('Kartu partai: "balak terakhir 1"',/balak terakhir 1/.test(await txt(p,'.match[data-mid="'+mid+'"]')));
 ok('Tidak ada error JS',errs.length===0,errs);
 await b.close();const f=R.filter(r=>!r.ok).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
