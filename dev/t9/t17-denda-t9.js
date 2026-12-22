// Salinan t17 dengan harapan RESET T9 (langsung berjalan). Jalankan dari dev/t6b: cp ../t9/t17-denda-t9.js . && F=index-t9-timer.html node t17-denda-t9.js
// Uji patch T6b: revisi Match Timer (ketuk angka, hanya RESET) + Denda / Pelanggaran.
// Jalankan dari folder dev/t6b dengan server statis di 127.0.0.1:8765 (root repo): node t17-denda.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const crypto=require('crypto');
const FILE=process.env.F||'index-t6b-denda.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji Denda',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);";
async function page(b,opt){const ctx=await b.newContext(Object.assign({serviceWorkers:'block',viewport:{width:360,height:780}},opt||{}));const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return {ctx,p};}
async function openList(p){await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const s=await p.$('[data-sk="partai"]');if(s){await s.click();await W(p,200);}}
const card=mid=>'.match[data-mid="'+mid+'"]';
async function calc(p,mid){await p.click(card(mid)+' [data-calc]');await W(p,200);}
async function round(p,a,b){await p.fill('#skxA',String(a));await p.fill('#skxB',String(b));await p.click('#skxAdd');await W(p,120);}
const txt=(p,s)=>p.textContent(s);
const yes=async p=>{await p.click('.dlg [data-y]');await W(p,250);};
const log=p=>p.evaluate(async()=>{await window.__dxo.audit.flush();return (await window.__dxo.audit.all()).sort((a,b)=>a.seq-b.seq);});
const dn=p=>get(p,"return (t.viol||[]).filter(v=>v.sanksi==='denda');");
async function denda(p,o){await p.click('[data-dn="add"]');await W(p,200);if(o.side)await p.click('.dlg [data-sd="'+o.side+'"]');await p.selectOption('#dnT',o.type);if(o.pl!=null&&await p.isVisible('#dnPl'))await p.selectOption('#dnPl',o.pl);
 if(o.n)await p.fill('#dnN',String(o.n));await p.dispatchEvent('#dnN','input');if(o.note)await p.fill('#dnNote',o.note);const info={v:await txt(p,'#dnV'),tot:await txt(p,'#dnTot'),pl:await p.isVisible('#dnPl')};
 if(o.dbl)await p.dblclick('.dlg [data-s]');else await p.click('.dlg [data-s]');await W(p,350);return info;}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 // ================= TIMER (jam palsu) =================
 let {ctx,p}=await page(b);await p.addInitScript(()=>{window.__osc=0;const A=window.AudioContext;window.AudioContext=function(){const c=new A();const o=c.createOscillator.bind(c);c.createOscillator=function(){window.__osc++;return o();};return c;};});
 await p.clock.install();await p.goto(BASE+FILE);await p.clock.runFor(600);await act(p,SETUP);await openList(p);
 let M=await get(p,"return t.matches.map(m=>({id:m.id,a:m.a,b:m.b}));"),m0=M[0],m1=M[1];
 await calc(p,m0.id);
 const tv=async()=>({n:await txt(p,'#sktNum'),warn:await p.$eval('#sktBox',e=>e.classList.contains('warn')),over:await p.$eval('#sktBox',e=>e.classList.contains('over')),wo:await p.isVisible('.skx-wo'),st:await txt(p,'#sktSt'),hint:await txt(p,'#sktHint'),col:await p.$eval('#sktNum',e=>getComputedStyle(e).color)});
 let s=await tv();await p.clock.runFor(5000);let s2=await tv();
 ok('1. Timer diam saat halaman dibuka: 00:30, tidak berkurang',s.n==='00:30'&&s2.n==='00:30'&&/siap/.test(s2.st)&&/KETUK ANGKA/.test(s2.hint),[s,s2]);
 const btns=await p.$$eval('#skx button',x=>x.map(e=>e.textContent.trim()));
 ok('3. Tidak ada tombol Mulai/Pause/Lanjutkan; hanya RESET',!btns.some(x=>/^(MULAI|PAUSE|LANJUTKAN)$/i.test(x))&&btns.filter(x=>x==='RESET').length===1,btns);
 ok('Pilihan durasi hanya 15 dan 30 detik',JSON.stringify(await p.$$eval('[data-skt]',x=>x.map(e=>e.dataset.skt)))==='["15","30"]');
 if(SHOT)await p.screenshot({path:SHOT+'t6b-timer-idle.png'});
 await p.click('#sktTap');await p.clock.runFor(1300);s=await tv();ok('2. Ketuk angka: countdown berjalan (00:29)',s.n==='00:29'&&/berjalan/.test(s.st),s);
 await p.clock.runFor(3800);await p.click('#sktTap',{force:true});await p.clock.runFor(1000);s=await tv();ok('Ketukan saat berjalan tidak memulai ulang/mengubah waktu (00:24)',s.n==='00:24',s);
 ok('Durasi tidak bisa diganti saat berjalan',await p.isDisabled('[data-skt="15"]'));
 await p.clock.runFor(13400);s=await tv();await p.clock.runFor(600);s2=await tv();
 ok('6. 00:11 normal, 00:10 angka merah',s.n==='00:11'&&!s.warn&&s2.n==='00:10'&&s2.warn&&s2.col==='rgb(208, 21, 21)',[s,s2]);
 await p.clock.runFor(10200);s=await tv();ok('7. Pada 0: berhenti di 00:00 dan WAKTU HABIS',s.n==='00:00'&&s.over&&s.wo&&s.st==='WAKTU HABIS'&&/RESET/.test(s.hint),s);
 if(SHOT)await p.screenshot({path:SHOT+'t6b-timer-habis.png'});
 await p.clock.runFor(15000);await p.click('#sktTap',{force:true});await p.clock.runFor(2000);s=await tv();
 ok('8. Tidak mengulang otomatis / tidak melewati durasi; ketuk saat habis tidak memulai',s.n==='00:00'&&s.over,s);
 ok('Suara OFF bawaan: tidak ada bunyi',await p.evaluate(()=>window.__osc)===0);
 await p.click('[data-skx="reset"]');await p.clock.runFor(4000);s=await tv();
 ok('4-5. RESET (T9): kembali 00:30 dan langsung berjalan',(s.n==='00:26'||s.n==='00:27')&&/berjalan/.test(s.st),s);await p.click('[data-skx="close"]');await p.clock.runFor(200);await calc(p,m0.id);await p.clock.runFor(200);
 await p.click('[data-skt="15"]');await p.clock.runFor(200);s=await tv();ok('Durasi 15: tampil 00:15, diam',s.n==='00:15'&&/siap/.test(s.st),s);
 await p.click('#sktTap');await p.clock.runFor(14500);s=await tv();await p.clock.runFor(800);s2=await tv();
 ok('Durasi 15: 00:01 di 14,5 dtk, 00:00 + WAKTU HABIS di 15,1 dtk',s.n==='00:01'&&s.warn&&s2.n==='00:00'&&s2.over,[s,s2]);
 await p.click('[data-skx="reset"]');await p.clock.runFor(200);ok('Reset kembali ke durasi pilihan (00:15)',(await tv()).n==='00:15');
 await p.click('[data-skx="close"]');await calc(p,m0.id);await p.click('#sktSnd');await p.click('#sktTap');await p.clock.runFor(15500);ok('Suara ON: bunyi saat 0',await p.evaluate(()=>window.__osc)>0);await p.click('#sktSnd');
 await p.click('[data-skx="close"]');await calc(p,m0.id);await p.click('[data-skt="30"]');await p.click('#sktTap');await p.clock.runFor(3000);
 await p.click('[data-skx="close"]');await p.clock.runFor(200);await calc(p,m0.id);s=await tv();await p.clock.runFor(2000);
 ok('Buka ulang halaman input: timer kembali 00:30 diam',s.n==='00:30'&&(await tv()).n==='00:30',s);
 await p.evaluate(()=>localStorage.setItem('dxo_skor_pref',JSON.stringify({dur:20})));await p.click('[data-skx="close"]');await calc(p,m0.id);
 ok('Durasi lama 20 (versi T6) tidak berlaku → 30',(await tv()).n==='00:30');
 await p.click('#sktTap');await p.clock.runFor(1300);await round(p,3,2);ok('Timer & input skor independen',(await tv()).n==='00:29'&&(await p.$$eval('.skx-tb tbody tr',x=>x.length))===1);
 ok('Tidak ada error JS (timer)',p.errs.length===0,p.errs);await ctx.close();
 // lag nyata
 ({ctx,p}=await page(b));await p.goto(BASE+FILE);await W(p,400);await act(p,SETUP);await openList(p);await calc(p,await get(p,"return t.matches[0].id;"));
 await p.click('#sktTap');await W(p,300);await p.evaluate(()=>{const e=Date.now()+4000;while(Date.now()<e){}});await W(p,350);let n=await txt(p,'#sktNum');
 ok('Lag 4 detik: timer sesuai waktu nyata (00:25 ±1)',/^00:2[56]$/.test(n),n);
 n=await p.evaluate(()=>{const e=Date.now()+3000;while(Date.now()<e){}document.dispatchEvent(new Event('visibilitychange'));return document.getElementById('sktNum').textContent;});
 ok('Tab aktif kembali: angka langsung benar (00:22 ±1)',/^00:2[123]$/.test(n),n);await ctx.close();

 // ================= DENDA =================
 ({ctx,p}=await page(b));await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);await openList(p);
 const nm=id=>'Pasangan '+id.slice(1);
 M=await get(p,"return t.matches.map(m=>({id:m.id,a:m.a,b:m.b}));");m0=M[0];m1=M[1];
 await calc(p,m0.id);
 ok('Modul DENDA / PELANGGARAN ada di halaman penghitung, mode bawaan "hanya dicatat"',/DENDA \/ PELANGGARAN/.test(await txt(p,'#dnBox'))&&/hanya dicatat/.test(await txt(p,'#dnBox')));
 await p.click('[data-dn="add"]');await W(p,200);
 const opts=await p.$$eval('#dnT option',x=>x.map(o=>o.textContent));
 ok('Daftar bawaan 10 jenis dengan nilai rekomendasi',opts.length===10&&opts[0]==='Terlambat hadir di meja (−1)'&&opts.some(o=>o==='Melakukan kecurangan yang terbukti (−5)')&&opts.some(o=>o==='Memberikan kode/isyarat kepada pasangan (−3)'),opts);
 ok('Form: Tim Merah terpilih bawaan, tombol SIMPAN DENDA',await p.$eval('.dlg [data-sd="r"]',e=>e.classList.contains('on'))&&/SIMPAN DENDA/.test(await txt(p,'.dlg')));
 await p.selectOption('#dnT','d5');await p.fill('#dnN','2');await p.dispatchEvent('#dnN','input');
 ok('11. Nilai denda terisi otomatis & total ikut jumlah kejadian (−3 ×2 = −6)',(await txt(p,'#dnV'))==='−3 poin'&&(await txt(p,'#dnTot'))==='−6 poin');
 if(SHOT)await p.screenshot({path:SHOT+'t6b-form.png'});
 await p.click('.dlg [data-c]');await W(p);
 let i1=await denda(p,{type:'d1'});
 ok('Pelanggaran tim (terlambat): pilihan pemain disembunyikan',i1.pl===false,i1);
 await denda(p,{type:'d2',n:2,pl:'p1',note:'putaran 2',dbl:true});
 let D=await dn(p);
 ok('9. Denda Tim Merah tersimpan: ID partai, pasangan Merah, pemain, nilai snapshot, jumlah, total, waktu, catatan',D.length===2&&D.every(v=>v.mid===m0.id&&v.pid===m0.a&&v.side==='r'&&v.at)&&D[1].vt==='d2'&&D[1].pts===1&&D[1].n===2&&D[1].tot===2&&D[1].plN==='Ali'+m0.a.slice(1)&&D[1].note==='putaran 2',D);
 ok('20. Ketuk ganda SIMPAN DENDA: tidak dobel',D.length===2);
 await denda(p,{side:'b',type:'d4'});D=await dn(p);
 ok('10. Denda Tim Biru tersimpan ke pasangan Biru',D.length===3&&D[2].pid===m0.b&&D[2].side==='b'&&D[2].tot===2,D[2]);
 let box=await txt(p,'#dnBox');
 ok('12. Rekap: Merah −3 poin, Biru −2 poin, rincian per jenis',/TIM MERAH−3 poin/.test(box)&&/TIM BIRU−2 poin/.test(box)&&/Salah giliran bermain ×2/.test(box)&&/Membuka kartu sebelum waktunya/.test(box),box);
 if(SHOT){await p.evaluate(()=>document.getElementById('dnBox').scrollIntoView());await p.screenshot({path:SHOT+'t6b-rekap.png'});}
 const vB=D[2].id,vM1=D[0].id,vM2=D[1].id;
 await p.click('[data-dn="ed"][data-v="'+vB+'"]');await W(p,200);ok('Koreksi: form terisi data lama (Biru, jenis d4)',await p.$eval('.dlg [data-sd="b"]',e=>e.classList.contains('on'))&&await p.inputValue('#dnT')==='d4');
 await p.fill('#dnN','2');await p.click('.dlg [data-s]');await W(p,350);D=await dn(p);
 ok('13a. Koreksi jumlah: Biru −4, tidak menambah catatan baru',D.length===3&&D.find(v=>v.id===vB).tot===4&&/TIM BIRU−4 poin/.test(await txt(p,'#dnBox')));
 await p.click('[data-dn="del"][data-v="'+vM1+'"]');await W(p);await p.click('.dlg [data-n]');await W(p);ok('Hapus dibatalkan: catatan tetap',(await dn(p)).length===3);
 await p.click('[data-dn="del"][data-v="'+vM1+'"]');await W(p);await yes(p);
 ok('13b. Hapus dengan konfirmasi: Merah −2',(await dn(p)).length===2&&/TIM MERAH−2 poin/.test(await txt(p,'#dnBox')));
 const L1=await log(p);ok('Riwayat aktivitas mencatat jenis "Denda pelanggaran"',L1.filter(e=>e.type==='denda').length>=4,L1.slice(-3).map(e=>e.type+':'+e.note));
 // ---- 16. mode statistik: skor tidak berubah ----
 await round(p,20,15);await p.click('[data-skx="sum"]');await W(p,250);let sm=await txt(p,'.dlg');
 ok('Ringkasan (statistik): skor asli & denda terpisah, catatan tidak dikurangi',/Skor asli 20 – 15/.test(sm)&&/Denda Merah −2 · Biru −4/.test(sm)&&/tidak dikurangi/.test(sm)&&/Pemenang: MERAH/.test(sm),sm);
 await yes(p);await W(p,400);let r=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb,m.rd&&m.rd.dn];`);
 ok('16. Mode statistik: skor utama tidak berubah (20–15)',r[0]===20&&r[1]===15&&!r[2],r);
 ok('Kartu partai menampilkan denda Merah/Biru terpisah',/Denda: Merah −2 · Biru −4 · hanya dicatat/.test(await txt(p,card(m0.id))));
 // ---- 14/15. pengaturan admin ----
 await p.evaluate(()=>window.DX.go('lain'));await W(p,200);await p.click('[data-ls="atur"]');await W(p,250);
 ok('Kartu "Denda / Pelanggaran" di Lainnya → Pengaturan',/Denda \/ Pelanggaran/.test(await txt(p,'#view')));
 await p.click('#view [data-dn="cfg"]');await W(p,250);
 const row=i=>'.dn-cf[data-i="'+i+'"] ';
 await p.fill(row(1)+'[data-f="pts"]','5');await p.fill(row(1)+'[data-f="name"]','Salah giliran');await p.uncheck(row(2)+'[data-f="on"]');
 await p.click('.dlg [data-add]');await W(p);await p.fill(row(10)+'[data-f="name"]','HP berbunyi');await p.fill(row(10)+'[data-f="pts"]','1');await p.fill(row(10)+'[data-f="cat"]','Ketertiban');await p.selectOption(row(10)+'[data-f="scope"]','tim');
 await p.click('.dlg [data-s]');await W(p,300);
 const cfg=await get(p,'return t.dendaCfg;');
 ok('14. Admin: ubah nama & nilai, nonaktifkan, tambah jenis + kategori + cakupan tim',cfg&&cfg.mode==='stat'&&cfg.types[1].pts===5&&cfg.types[1].name==='Salah giliran'&&cfg.types[2].on===false&&cfg.types[10].name==='HP berbunyi'&&cfg.types[10].cat==='Ketertiban'&&cfg.types[10].scope==='tim',cfg&&cfg.types.slice(0,3));
 D=await dn(p);ok('15. Catatan lama tidak berubah setelah tarif diperbarui (nilai 1, total 2, nama lama)',D.find(v=>v.id===vM2).pts===1&&D.find(v=>v.id===vM2).tot===2&&D.find(v=>v.id===vM2).kind==='Salah giliran bermain');
 await openList(p);await calc(p,m0.id);await p.click('[data-dn="add"]');await W(p,200);
 const o2=await p.$$eval('#dnT option',x=>x.map(o=>o.textContent));const g2=await p.$$eval('#dnT optgroup',x=>x.map(o=>o.label));
 ok('Form memakai daftar baru: nilai baru, jenis nonaktif hilang, kategori baru',o2.includes('Salah giliran (−5)')&&!o2.some(x=>/Salah meletakkan/.test(x))&&o2.includes('HP berbunyi (−1)')&&g2.includes('Ketertiban'),o2);
 await p.click('.dlg [data-c]');await W(p);
 await p.click('[data-dn="ed"][data-v="'+vM2+'"]');await W(p,200);ok('Koreksi catatan lama tetap memakai nilai snapshot (−1/kejadian)',(await txt(p,'#dnV'))==='−1 poin');await p.click('.dlg [data-c]');await W(p);
 // ---- 17. mode mengurangi skor ----
 await p.click('[data-skx="close"]');await W(p);await p.evaluate(()=>window.DX.go('lain'));await W(p,200);await p.click('[data-ls="atur"]');await W(p,200);await p.click('#view [data-dn="cfg"]');await W(p,200);
 await p.selectOption('#dnMode','kurang');await p.click('.dlg [data-s]');await W(p,300);
 r=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb];`);ok('Mengaktifkan mode pengurangan tidak langsung mengubah skor tersimpan',r[0]===20&&r[1]===15,r);
 await openList(p);ok('Kartu memberi peringatan: denda belum diterapkan ke skor',/belum\/berbeda dari yang diterapkan/.test(await txt(p,card(m0.id))));
 await calc(p,m0.id);ok('Mode kurang tampil di modul denda',/mengurangi skor/.test(await txt(p,'#dnBox')));
 await p.click('[data-skx="sum"]');await W(p,250);sm=await txt(p,'.dlg');
 ok('Ringkasan: skor asli, denda, skor akhir terpisah; pemenang dari skor akhir',/Skor asli 20 – 15/.test(sm)&&/Skor akhir setelah denda 18 – 11/.test(sm)&&/Pemenang: MERAH/.test(sm),sm);
 if(SHOT)await p.screenshot({path:SHOT+'t6b-ringkasan.png'});
 await yes(p);await W(p,400);r=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb,m.rd.raw,m.rd.dn];`);
 ok('17a. Skor disimpan 18–11, skor asli & denda disimpan terpisah',r[0]===18&&r[1]===11&&JSON.stringify(r[2])==='[20,15]'&&JSON.stringify(r[3])==='[2,4]',r);
 const sd=await get(p,"return D.standings(t,'A').map(r=>[r.id,r.SM,r.SK,r.pts]);");ok('Klasemen memakai skor akhir (SM 18, SK 11)',sd.find(x=>x[0]===m0.a)[1]===18&&sd.find(x=>x[0]===m0.a)[2]===11,sd);
 await calc(p,m0.id);ok('Buka ulang: putaran dimuat dari skor asli (20–15)',(await txt(p,'#skxTA'))==='20'&&(await txt(p,'#skxTB'))==='15');
 await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);r=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb];`);
 ok('17b. Simpan ulang: pengurangan hanya sekali (tetap 18–11)',r[0]===18&&r[1]===11,r);
 ok('Kartu: tidak ada peringatan setelah diterapkan; rincian menyebut skor asli',!/belum\/berbeda/.test(await txt(p,card(m0.id)))&&/skor asli 20–15/.test(await txt(p,card(m0.id))));
 await calc(p,m0.id);await denda(p,{side:'b',type:'d1'});await p.click('[data-skx="close"]');await W(p);
 ok('Denda baru setelah hasil tersimpan: skor tidak berubah diam-diam, kartu memberi peringatan',(await get(p,`return t.matches.find(m=>m.id==='${m0.id}').sb;`))===11&&/belum\/berbeda/.test(await txt(p,card(m0.id))));
 await calc(p,m0.id);await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);
 ok('Simpan ulang menerapkan denda terbaru dari skor asli (18–10)',JSON.stringify(await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb];`))==='[18,10]');
 // skor akhir tidak di bawah 0
 await calc(p,m1.id);await round(p,3,9);await denda(p,{type:'d10'});await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);
 ok('Skor akhir tidak di bawah 0 (3 − 5 → 0)',JSON.stringify(await get(p,`var m=t.matches.find(m=>m.id==='${m1.id}');return [m.sa,m.sb,m.rd.raw];`))==='[0,9,[3,9]]');
 // ---- kompatibilitas dengan pelanggaran lama ----
 await p.evaluate(()=>window.DX.go('peserta'));await W(p,200);const pv=await p.$('[data-pv="viol"]');if(pv){await pv.click();await W(p,200);}
 ok('Denda tampil di tab Pelanggaran (daftar lama) dengan nilai',/Denda −2 \(2×\) — Salah giliran bermain/.test(await txt(p,'#view')),(await txt(p,'#view')).slice(0,300));
 await openList(p);await p.click(card(M[2].id)+' [data-wo]');await W(p,200);await p.click('.dlg [data-viol]');await W(p,200);
 ok('Dialog pelanggaran lama tidak menawarkan sanksi "Denda"',!(await p.$$eval('#vK option',x=>x.map(o=>o.value))).includes('denda'));await p.click('.dlg [data-c]');await W(p);
 // ---- 19. buka ulang aplikasi ----
 const before=JSON.stringify(await dn(p));await p.reload();await W(p,500);
 ok('19. Tutup & buka ulang: denda dan pengaturan tetap',JSON.stringify(await dn(p))===before&&(await get(p,'return t.dendaCfg.mode;'))==='kurang');
 ok('Tidak ada error JS (denda)',p.errs.length===0,p.errs);
 // ---- hak akses: operator skor boleh mencatat denda, tidak boleh mengatur ----
 const h=crypto.createHash('sha256').update('dxo|1234').digest('hex');await p.evaluate(h=>localStorage.setItem('dxo_pin',h),h);await p.reload();await W(p,500);
 await p.click('#lockBtn');await W(p,200);if(await p.$('.dlg [data-who]'))await p.click('.dlg [data-who=""]');await W(p,200);await p.fill('#pinIn','1234');await p.click('.dlg [data-ok]');await W(p,700);
 await p.evaluate(()=>window.DX.go('ops'));await W(p,200);await p.click('#opAdd');await W(p,200);await p.fill('#opN','Budi');await p.selectOption('#opR','skor');await p.fill('#opT','');await p.fill('#opP','5555');await p.click('.dlg [data-s]');await W(p,700);
 await p.click('#lockBtn');await W(p,200);if(await p.$('.dlg [data-a="out"]')){await p.click('.dlg [data-a="out"]');await W(p,300);}
 await p.click('#lockBtn');await W(p,200);await p.click('.dlg button:has-text("Budi")');await W(p,200);await p.fill('#pinIn','5555');await p.click('.dlg [data-ok]');await W(p,800);
 await openList(p);await calc(p,M[3].id);const n0=(await dn(p)).length;await denda(p,{side:'b',type:'d1'});
 ok('Operator skor dapat mencatat denda',(await dn(p)).length===n0+1);
 ok('Operator skor tidak melihat tombol ⚙ Atur denda',!(await p.$('#dnBox [data-dn="cfg"]')));
 await p.click('[data-skx="close"]');await W(p);await p.click('#lockBtn');await W(p,200);if(await p.$('.dlg [data-a="out"]')){await p.click('.dlg [data-a="out"]');await W(p,300);}
 await p.click('#lockBtn');await W(p,200);if(await p.$('.dlg [data-who]'))await p.click('.dlg [data-who=""]');await W(p,200);await p.fill('#pinIn','1234');await p.click('.dlg [data-ok]');await W(p,700);
 const Lo=(await log(p)).filter(e=>e.type==='denda').pop();ok('Catatan Riwayat atas nama operator, jenis Denda',Lo&&/Budi/.test(JSON.stringify(Lo.actor||Lo)),Lo&&{type:Lo.type,actor:Lo.actor});
 ok('Tidak ada error JS (operator)',p.errs.length===0,p.errs);await ctx.close();
 // ================= OFFLINE =================
 ({ctx,p}=await page(b));const reqs=[];p.on('request',q=>{const u=q.url();if(!u.startsWith(BASE)&&!/^(data|blob):/.test(u)&&!/fonts\.(googleapis|gstatic)/.test(u))reqs.push(u);});
 await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);await ctx.setOffline(true);await openList(p);const mo=await get(p,'return t.matches[0].id;');
 await calc(p,mo);await p.click('#sktTap');await denda(p,{type:'d3',pl:'p2'});await round(p,9,4);await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);
 ok('18. Offline: timer, denda, dan simpan hasil berjalan',(await dn(p)).length===1&&(await get(p,`var m=t.matches.find(x=>x.id==='${mo}');return m.st+':'+m.sa+'-'+m.sb;`))==='done:9-4');
 ok('Tidak ada permintaan jaringan ke luar',reqs.length===0,reqs);ok('Tidak ada error JS (offline)',p.errs.length===0,p.errs);await ctx.close();
 await b.close();const f=R.filter(x=>!x.ok);console.log('\n'+(R.length-f.length)+'/'+R.length+' lulus');process.exit(f.length?1:0);})();
