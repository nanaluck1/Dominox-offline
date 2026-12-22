// Salinan t23 untuk T12: Balak Berjalan selalu otomatis (tanpa centang), kata "ronde". Jalankan dari dev/t11.
// Uji patch T11: format Aturan ORADO (The Law of Domino 101, 2026).
// Jalankan dari folder dev/t11 dengan server statis di 127.0.0.1:8765 (root repo): node t23-orado.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t12-ronde.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,320):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji ORADO',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,third:false,koSets:'1',parts:[],matches:[],ko:null,tables:4,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:i<=4?'A':'B'});D.genSchedule(t);";
const txt=(p,s)=>p.textContent(s);
async function grp(p){await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const s=await p.$('[data-sk="partai"]');if(s){await s.click();await W(p,200);}}
async function calcG(p,mid){await grp(p);await p.click('.match[data-mid="'+mid+'"] [data-calc]');await W(p,250);}
async function calcK(p,mid){await p.evaluate(()=>window.DX.go('ko'));await W(p,250);await p.click('.match[data-ko][data-mid="'+mid+'"] [data-calc]');await W(p,250);}
async function rnd(p,a,b){await p.fill('#skxA',String(a));await p.fill('#skxB',String(b));await p.click('#skxAdd');await W(p,120);}
async function viol(p,side,type){await p.click('[data-dn="add"]');await W(p,200);await p.click('.dlg [data-sd="'+side+'"]');await p.selectOption('#dnT',type);const fx=await txt(p,'#dnV');await p.click('.dlg [data-s]');await W(p,300);return fx;}
async function saveSum(p){await p.click('[data-skx="sum"]');await W(p,250);const s=await txt(p,'.dlg');const y=await p.$('.dlg [data-y]:not([disabled])');if(y){await y.click();await W(p,700);}return s;}
const tot=async p=>[await txt(p,'#skxTA'),await txt(p,'#skxTB')].map(Number);
const M=(p,id)=>get(p,"var m=t.matches.find(x=>x.id==='"+id+"')||D.findKO&&D.findKO(t,'"+id+"');if(!m){var all=[];(t.ko&&t.ko.rounds||[]).forEach(r=>r.forEach(x=>all.push(x)));m=all.find(x=>x.id==='"+id+"');}return m&&{st:m.st,sa:m.sa,sb:m.sb,w:m.w,sets:m.sets,o:m.rd&&m.rd.o,rs:m.rd&&m.rd.sets,r:m.rd&&m.rd.r};");
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);
 // ===== A. Setting turnamen =====
 await p.evaluate(()=>window.DX.go('home'));await W(p,250);await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await W(p,100);
 ok('A. Setting: pilihan Aturan ORADO + Final Best of 5 tampil',!!(await p.$('#sOr'))&&!!(await p.$('#sOrF5')));
 await p.check('#sOr');await p.check('#sOrF5');await p.click('[onclick="DX.saveSet()"]');await W(p,400);
 const cfg=await get(p,"return {o:t.orado,k:t.koSets}");ok('A. Disimpan: orado on + f5, KO otomatis Best of 3',cfg.o&&cfg.o.on===true&&cfg.o.f5===true&&cfg.k==='bo3',cfg);
 const G=await get(p,"return t.matches.filter(m=>m.group==='A').map(m=>m.id)");
 // ===== B. Grup: 1 set ke 101, pelanggaran ringan =====
 await calcG(p,G[0]);ok('B. Judul penghitung menyebut ORADO',/ORADO/.test(await txt(p,'.skx-top')));
 await p.click('[data-kp-open="a"]');await W(p);const kx=!!(await p.$('.kp [data-kp="x2"]'))&&!!(await p.$('.kp [data-kp="p50"]'));await p.click('.kp [data-kp="no"]');await W(p);
 ok('B. Tombol bantu ORADO tampil (×2, +50 di modul angka; 7 balak, +11 waktu)',kx&&!!(await p.$('[data-skx="b7"]'))&&!!(await p.$('[data-skx="wto"]')));
 await rnd(p,60,'');await rnd(p,'',30);
 let fx=await viol(p,'b','o1');ok('B. Ringan ke-1: peringatan (tanpa poin)',/peringatan/.test(fx)&&JSON.stringify(await tot(p))==='[60,30]',[fx,await tot(p)]);
 await viol(p,'b','o2');ok('B. Ringan ke-2 di set yang sama: +11 untuk lawan (Merah 71)',JSON.stringify(await tot(p))==='[71,30]',await tot(p));
 ok('B. Ringan ke-2 dihitung 1 pelanggaran berat',/Berat set ini: Merah 0 · Biru 1/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 await rnd(p,31,'');ok('B. Merah mencapai ≥101: set & partai selesai',/PARTAI SELESAI/.test(await txt(p,'#skxH'))&&JSON.stringify(await tot(p))==='[102,30]');
 ok('B. Tambah putaran dinonaktifkan setelah selesai',await p.isDisabled('#skxAdd'));
 let sm=await saveSum(p);let m=await M(p,G[0]);
 ok('B. Tersimpan: skor grup 102–30 (penalti masuk ke skor), rincian ORADO',m.st==='done'&&m.sa===102&&m.sb===30&&m.o===1,m);
 ok('B. Balak per set berurutan 0,1,2',m.r.map(x=>x[2]).join()==='0,1,2',m.r);
 // ===== C. Apollo di grup (label) + tidak berlaku di ronde 1 =====
 await calcG(p,G[1]);await rnd(p,50,'');await rnd(p,60,'');sm=await saveSum(p);m=await M(p,G[1]);
 ok('C. Menang 110–0 setelah 2 ronde: APOLLO tercatat',/APOLLO/.test(sm)&&m.sa===110&&m.sb===0&&m.rs[0][4]===1,[m.rs,sm.slice(0,200)]);
 await calcG(p,G[2]);await rnd(p,'',105);sm=await saveSum(p);m=await M(p,G[2]);
 ok('C. 101 di ronde pertama: bukan Apollo',!/APOLLO/.test(sm)&&m.sb===105&&m.rs[0][4]===0,m.rs);
 // ===== D. 3 pelanggaran berat dalam 1 partai = kalah set =====
 await calcG(p,G[3]);await rnd(p,40,'');
 await viol(p,'r','o4');await viol(p,'r','o6');ok('D. Berat +11 untuk lawan (Biru 22)',JSON.stringify(await tot(p))==='[40,22]',await tot(p));
 fx=await viol(p,'r','o7');ok('D. Berat ke-3 dalam set yang sama: Merah kalah set, Biru digenapkan 101',/PARTAI SELESAI · BIRU/.test(await txt(p,'#skxH'))&&JSON.stringify(await tot(p))==='[40,101]',[await tot(p),await txt(p,'#skxH')]);
 sm=await saveSum(p);m=await M(p,G[3]);ok('D. Tersimpan 40–101',m.sa===40&&m.sb===101,m);
 ok('Pelanggaran tersimpan di daftar pelanggaran (sanksi denda, or=1, set)',await get(p,"return (t.viol||[]).filter(v=>v.or&&v.sanksi==='denda').length===5&&t.viol.every(v=>v.os===0)"));
 // selesaikan grup lain lalu buat bagan KO
 await act(p,"t.matches.forEach(m=>{if(m.st==='pending'){m.sa=101;m.sb=50;m.st='done';m.at=Date.now();m.live=false;}});D.buildKO(t);");
 const K=await get(p,"return {s:t.ko.rounds[0].map(m=>m.id),f:t.ko.rounds[1][0].id}");
 // ===== E. KO Best of 3: balak mulai 0 tiap set, 7 balak, pass palsu ≤3 =====
 await calcK(p,K.s[0]);ok('E. KO bisa memakai penghitung (Best of 3)',/Best of 3/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 await rnd(p,40,'');await rnd(p,'',20);await viol(p,'r','o4');await viol(p,'r','o5');await rnd(p,65,'');
 ok('E. Set 1 selesai 105–42 (2 berat Merah), masuk Set 2',/Set 2/.test(await txt(p,'#skxSt'))&&/Set Merah 1 – Biru 0/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 ok('E. Balak set 2 mulai lagi dari 0',/BALAK 0/.test(await txt(p,'#skxBc'))&&/Ronde 1/.test(await txt(p,'#skxBc')));
 await p.click('[data-dn="add"]');await W(p,200);const h2=await p.textContent('.dlg h3');await p.click('.dlg [data-c]');await W(p);ok('E. Catatan otomatis: judul form "Set 2 · Ronde 1"',/Set 2 · Ronde 1/.test(h2),h2);
 ok('E. Hitungan berat mulai lagi di set 2 (Merah 0)',/Berat set ini: Merah 0/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 await viol(p,'r','o6');ok('E. Berat ke-3 Merah tapi di set berbeda: tidak kalah set',/Set 2/.test(await txt(p,'#skxSt'))&&/Berat set ini: Merah 1/.test(await txt(p,'#skxSt')),await txt(p,'#skxSt'));
 await rnd(p,10,'');await p.click('[data-skx="b7"]');await W(p,200);await p.click('.dlg [data-w="b"]');await W(p,250);
 ok('E. 7 balak/seri lengkap Biru: set 2 Biru, skor digenapkan 101',/Set Merah 1 – Biru 1/.test(await txt(p,'#skxSt'))&&/101/.test(await txt(p,'#skxH')),await txt(p,'#skxH'));
 await rnd(p,30,'');fx=await viol(p,'r','o14');
 ok('E. Pass palsu ≤3 batu Merah: Biru menang set 3 (0 → 101) dan partai',/PARTAI SELESAI · BIRU MENANG 1–2/.test(await txt(p,'#skxH')),await txt(p,'#skxH'));
 sm=await saveSum(p);m=await M(p,K.s[0]);
 ok('E. Tersimpan KO: set 1–2, pemenang Biru, skor per set',m.st==='done'&&m.sa===1&&m.sb===2&&m.w==='b'&&JSON.stringify(m.sets)==='[[105,42],[10,101],[30,101]]',m);
 ok('E. Balak tersimpan per set (0,1,2 | 0,1 | 0)',m.r.map(x=>x[2]+'/'+x[3]).join()==='0/0,1/0,2/0,0/1,1/1,0/2',m.r);
 const adv=await get(p,"var R=D.resolveKO(t,t.ko),s=R.rounds[0][0],f=R.rounds[1][0];return {b:s.b,fa:f.a,fb:f.b}");ok('E. Pemenang (Biru) maju ke final',!!adv.b&&(adv.fa===adv.b||adv.fb===adv.b),adv);
 // ===== F. Apollo di KO = menang 2 set; pass palsu ≥4; ×2 =====
 await calcK(p,K.s[1]);fx=await viol(p,'b','o13');
 ok('F. Pass palsu ≥4 batu Biru: +50 Merah dan ronde berakhir (baris pass palsu)',JSON.stringify(await tot(p))==='[50,0]'&&/pass palsu/.test(await txt(p,'#skxH')),[await tot(p),fx]);
 await p.click('[data-kp-open="a"]');await W(p);for(const c of ['3','0','x2'])await p.click('.kp [data-kp="'+c+'"]');ok('F. Tombol ×2 (habis dua ujung) di modul angka: 30 → 60',(await p.textContent('#kpD'))==='60');await p.click('#kpOk');await W(p,150);
 ok('F. 110–0 di ronde ke-2: APOLLO = menang 2 set, partai selesai 2–0',/APOLLO/.test(await txt(p,'#skxH'))&&/MERAH MENANG 2–0/.test(await txt(p,'#skxH')),await txt(p,'#skxH'));
 sm=await saveSum(p);m=await M(p,K.s[1]);ok('F. Tersimpan 2–0 dengan set Apollo',m.sa===2&&m.sb===0&&m.w==='a'&&JSON.stringify(m.sets)==='[[110,0],[110,0],null]',m);
 // ===== G. Final Best of 5 =====
 await p.evaluate(()=>window.DX.go('ko'));await W(p,250);const fc='.match[data-ko][data-mid="'+K.f+'"]';
 ok('G. Final: isian 5 set (Best of 5)',(await p.$$(fc+' .sgr')).length===5,(await p.$$(fc+' .sgr')).length);
 await calcK(p,K.f);ok('G. Penghitung final: Best of 5',/Best of 5/.test(await txt(p,'#skxSt')));
 await p.$eval('[data-skx="wto"]',b=>b.click());await W(p,200);ok('G. Tombol +11 LEWAT 30 DTK membuka form dengan jenis waktu',(await p.inputValue('#dnT'))==='o10');
 await p.click('.dlg [data-sd="b"]');await p.click('.dlg [data-s]');await W(p,300);ok('G. Lewat 30 detik Biru: +11 Merah',JSON.stringify(await tot(p))==='[11,0]',await tot(p));
 const vid=await get(p,"return t.viol.filter(v=>v.vt==='o10').pop().id");await p.click('[data-dn="del"][data-v="'+vid+'"]');await W(p);const cm=await txt(p,'.dlg');await p.click('.dlg [data-y]');await W(p,300);
 ok('G. Hapus pelanggaran: konfirmasi ORADO, total skor dihitung ulang (0–0)',/Hapus catatan pelanggaran/.test(cm)&&JSON.stringify(await tot(p))==='[0,0]',[cm.slice(0,80),await tot(p)]);
 await p.click('[data-kp-open="a"]');await W(p);for(const c of ['7','p50'])await p.click('.kp [data-kp="'+c+'"]');ok('G. Tombol +50 (balak sempurna) di modul angka: 7 → 57',(await p.textContent('#kpD'))==='57');await p.click('#kpOk');await W(p,150);await p.click('[data-skx="sum"]');await W(p,250);ok('G. Ringkasan diblokir bila Best of 5 belum selesai',/belum selesai/.test(await txt(p,'.dlg'))&&await p.isDisabled('.dlg [data-y]'));
 await p.click('.dlg [data-n]');await W(p,250);
 await p.evaluate(()=>window.DX.go('ko'));await W(p,250);
 const sets=[[101,50],[50,101],[101,0],[101,20]];for(let i=0;i<4;i++){await p.fill(fc+' [data-s'+i+'a]',String(sets[i][0]));await p.fill(fc+' [data-s'+i+'b]',String(sets[i][1]));}
 await p.click(fc+' [data-save]');await W(p,400);const y2=await p.$('.dlg [data-y]');if(y2){await y2.click();await W(p,400);}
 m=await M(p,K.f);ok('G. Final manual Best of 5: Merah 3–1',m.st==='done'&&m.sa===3&&m.sb===1&&m.w==='a'&&m.sets.length===5&&m.sets[4]===null,m);
 // ===== H. Lain-lain =====
 await grp(p);ok('H. Kartu partai: baris pelanggaran ORADO',/Pelanggaran ORADO: Merah 0 · Biru 2/.test(await txt(p,'.match[data-mid="'+G[0]+'"]')),await txt(p,'.match[data-mid="'+G[0]+'"]'));
 await calcG(p,G[0]);ok('H. Buka ulang hasil ORADO: putaran & set dimuat',/Rincian ronde hasil tersimpan/.test(await txt(p,'#skx'))&&JSON.stringify(await tot(p))==='[102,30]');
 await p.click('[data-dn="cfg"]');await W(p,200);ok('H. ⓘ Aturan menampilkan daftar ORADO',/Pass palsu/.test(await txt(p,'.dlg'))&&/\+25 lawan/.test(await txt(p,'.dlg')));await p.click('.dlg [data-c]');
 await p.click('[data-skx="close"]');await W(p);
 ok('Tidak ada error JS',errs.length===0,errs);
 await b.close();const f=R.filter(r=>!r.ok).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
