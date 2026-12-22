// Uji patch T9 (bagian 2): input skor cukup satu tim + Balak Berjalan OTOMATIS (+1 tiap input skor).
// Jalankan dari folder dev/t9 dengan server statis di 127.0.0.1:8765 (root repo): node t21-input-balak.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t9-timer.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji Input',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);";
const txt=(p,s)=>p.textContent(s);
const rounds=p=>p.$$eval('.skx-tb tbody tr',x=>x.map(r=>[...r.querySelectorAll('td')].map(td=>td.textContent.trim()).join('|')));
async function rnd(p,a,b){await p.fill('#skxA',a);await p.fill('#skxB',b);await p.click('#skxAdd');await W(p,150);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await W(p,200);}
 const mid=await get(p,"return t.matches[0].id");await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,250);
 // ---- input satu tim ----
 await rnd(p,'7','');ok('1. Hanya Merah diisi: putaran 7–0 dicatat',(await rounds(p)).length===1&&/TA|Merah/.test('TA')&&(await txt(p,'#skxTA'))==='7'&&(await txt(p,'#skxTB'))==='0',[await rounds(p),await txt(p,'#skxTA'),await txt(p,'#skxTB')]);
 await rnd(p,'','12');ok('1. Hanya Biru diisi: putaran 0–12 dicatat',(await rounds(p)).length===2&&(await txt(p,'#skxTA'))==='7'&&(await txt(p,'#skxTB'))==='12');
 await rnd(p,'','');ok('1. Keduanya kosong: ditolak, tidak ada putaran baru',(await rounds(p)).length===2&&/minimal satu tim/.test(await txt(p,'body')));
 await rnd(p,'-3','');ok('Angka tidak sah tetap ditolak',(await rounds(p)).length===2);
 ok('Kotak isian menunjukkan 0 sebagai petunjuk',(await p.getAttribute('#skxA','placeholder'))==='0'&&(await p.getAttribute('#skxB','placeholder'))==='0');
 // ---- balak: OTOMATIS hanya tampil saat ON ----
 ok('2. Saklar OTOMATIS tersembunyi saat Balak OFF',!(await p.isVisible('#skxBaL')));
 await p.check('#skxBk');await W(p);ok('2. Balak ON: pilihan OTOMATIS tampil, input manual tampil',await p.isVisible('#skxBaL')&&await p.isVisible('#skxBkIn'));
 await p.check('#skxBa');await W(p);ok('2. OTOMATIS: status "ON · OTOMATIS", tombol −/+ manual disembunyikan',(await txt(p,'#skxBkT'))==='ON · OTOMATIS'&&!(await p.isVisible('#skxBkIn')));
 await rnd(p,'5','');await rnd(p,'','4');await rnd(p,'3','2');
 ok('3. Tiap input skor otomatis +1 balak (3 input → total 3)',/Total balak 3/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 // denda tidak menambah balak
 await p.click('[data-dn="add"]');await W(p,200);await p.click('.dlg [data-sd="r"]');await p.selectOption('#dnT','d2');await p.click('.dlg [data-s]');await W(p,350);
 ok('4. Input denda tidak menambah balak (tetap 3)',/Total balak 3/.test(await txt(p,'#skxSt'))&&(await get(p,"return (t.viol||[]).length"))===1,await txt(p,'#skxSt'));
 // koreksi putaran di mode otomatis tidak menambah balak
 const eb=await p.$$('.skx-tb [data-ed],.skx-tb [data-skx-ed],.skx-tb button');
 await p.evaluate(()=>{});
 const before=await txt(p,'#skxSt');
 const edBtn=await p.$('.skx-tb tbody tr:nth-child(3) button');if(edBtn){await edBtn.click();await W(p);}
 const editing=await p.inputValue('#skxA');
 if(edBtn&&editing!==''){await p.fill('#skxA','6');await p.click('#skxAdd');await W(p);}
 ok('5. Koreksi putaran di mode OTOMATIS: balak tidak bertambah',/Total balak 3/.test(await txt(p,'#skxSt'))&&(await rounds(p)).length===5,[before,await txt(p,'#skxSt'),!!edBtn,editing]);
 // pilihan tersimpan sebagai preferensi
 ok('Pilihan OTOMATIS tersimpan di perangkat',await p.evaluate(()=>JSON.parse(localStorage.getItem('dxo_skor_pref')||'{}').bka===true));
 // mode manual tetap bisa
 await p.uncheck('#skxBa');await W(p);ok('6. Matikan OTOMATIS: kembali ke input balak manual',await p.isVisible('#skxBkIn')&&(await txt(p,'#skxBkT'))==='ON');
 await p.fill('#skxA','1');await p.fill('#skxB','');await p.fill('#skxK','2');await p.click('#skxAdd');await W(p);ok('6. Manual: balak 2 → total 5',/Total balak 5/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 await p.check('#skxBa');await W(p);
 // simpan & periksa data
 await p.click('[data-skx="sum"]');await W(p,250);await p.click('.dlg [data-y]');await W(p,700);
 const m=await get(p,"var m=t.matches.find(x=>x.id==='"+mid+"');return {st:m.st,sa:m.sa,sb:m.sb,bk:m.rd&&m.rd.bk,ba:m.rd&&m.rd.ba,r:m.rd&&m.rd.r};");
 ok('7. Tersimpan: skor total benar, balak per putaran [0,0,1,1,1,2] dan tanda otomatis',m.st==='done'&&m.sa===7+6+3+1&&m.sb===12+4+2&&m.bk===true&&m.ba===1&&m.r.slice(2).map(x=>x[2]).join()==='1,1,1,2',m);
 // buka ulang: mode otomatis dimuat lagi
 await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,250);const yb=await p.$('.dlg [data-y]');if(yb){await yb.click();await W(p,250);}
 ok('Buka ulang hasil tersimpan: Balak ON · OTOMATIS dimuat',(await txt(p,'#skxBkT'))==='ON · OTOMATIS',await txt(p,'#skxBkT'));
 ok('Tidak ada error JS',errs.length===0,errs);
 await b.close();const f=R.filter(r=>!r.ok).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
