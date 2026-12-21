// Uji patch T6: Tim Merah–Biru, Penghitung Skor, Balak Berjalan, Match Timer.
// Jalankan dari folder dev/t6 dengan server statis di 127.0.0.1:8765 (root repo): node t16-skor.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t6-skor.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji Skor',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);";
async function page(b,opt){const ctx=await b.newContext(Object.assign({serviceWorkers:'block',viewport:{width:360,height:780}},opt||{}));const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return {ctx,p};}
async function openList(p){await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const s=await p.$('[data-sk="partai"]');if(s){await s.click();await W(p,200);}}
const card=(p,mid)=>'.match[data-mid="'+mid+'"]';
async function calc(p,mid){await p.click(card(p,mid)+' [data-calc]');await W(p,200);}
async function round(p,a,b,k){await p.fill('#skxA',String(a));await p.fill('#skxB',String(b));if(k!=null)await p.fill('#skxK',String(k));await p.click('#skxAdd');await W(p,120);}
const txt=(p,s)=>p.textContent(s);
const tot=async p=>[+(await txt(p,'#skxTA')),+(await txt(p,'#skxTB'))];
const yes=async p=>{await p.click('.dlg [data-y]');await W(p,250);};
const log=p=>p.evaluate(async()=>{await window.__dxo.audit.flush();return (await window.__dxo.audit.all()).sort((a,b)=>a.seq-b.seq);});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 let {ctx,p}=await page(b);const reqs=[];p.on('request',r=>{if(!r.url().startsWith(BASE)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))reqs.push(r.url());});
 await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);await openList(p);
 const M=await get(p,"return t.matches.map(m=>({id:m.id,a:m.a,b:m.b}));"),m0=M[0],m1=M[1],m2=M[2];
 const nm=id=>'Pasangan '+id.slice(1);
 // ---------- Identitas tim ----------
 const nR=await p.$$eval('.match .tr.tmR',x=>x.length),nB=await p.$$eval('.match .tr.tmB',x=>x.length),nC=await p.$$eval('.match[data-mid]',x=>x.length);
 ok('1. Jadwal: tiap partai punya TIM MERAH dan TIM BIRU',nC===6&&nR===6&&nB===6,{nC,nR,nB});
 const c0=await p.$eval(card(p,m0.id),c=>({r:c.querySelector('.tr.tmR .n').textContent,b:c.querySelector('.tr.tmB .n').textContent,bg:getComputedStyle(c.querySelector('.tr.tmR .n')).backgroundColor,bb:getComputedStyle(c.querySelector('.tr.tmB .n')).backgroundColor,fc:getComputedStyle(c.querySelector('.tr.tmR .n')).color}));
 ok('1b. Merah = sisi A (m.a), Biru = sisi B (m.b), nama pemain tampil, latar gelap teks putih',c0.r.includes('TIM MERAH')&&c0.r.includes(nm(m0.a))&&c0.r.includes('Ali'+m0.a.slice(1))&&c0.b.includes('TIM BIRU')&&c0.b.includes(nm(m0.b))&&c0.bg==='rgb(142, 27, 34)'&&c0.bb==='rgb(29, 62, 138)'&&c0.fc==='rgb(255, 255, 255)',c0);
 if(SHOT)await p.screenshot({path:SHOT+'t6-jadwal.png'});
 await calc(p,m0.id);
 const pn=await p.$$eval('.skx-p',x=>x.map(e=>e.textContent));
 ok('2-3. Penghitung memuat identitas dari jadwal tanpa memilih ulang',pn[0].startsWith('TIM MERAH'+nm(m0.a))&&pn[0].includes('Ali'+m0.a.slice(1))&&pn[1].startsWith('TIM BIRU'+nm(m0.b)),pn);
 // ---------- Penghitung skor ----------
 await round(p,12,8);await round(p,7,11);await round(p,10,9);await round(p,13,7);
 ok('6-7. Empat putaran: total 42–35, putaran 4, selisih Merah +7',JSON.stringify(await tot(p))==='[42,35]'&&/Putaran 4/.test(await txt(p,'#skxSt'))&&/Merah \+7/.test(await txt(p,'#skxSt')),[await tot(p),await txt(p,'#skxSt')]);
 const rows=await p.$$eval('.skx-tb tbody tr',x=>x.map(r=>[...r.cells].slice(0,3).map(c=>c.textContent).join('|')));
 ok('Riwayat putaran per baris',JSON.stringify(rows)==='["1|12|8","2|7|11","3|10|9","4|13|7"]',rows);
 await p.fill('#skxA','');await p.fill('#skxB','5');await p.click('#skxAdd');await W(p);
 await p.fill('#skxA','-3');await p.fill('#skxB','5');await p.click('#skxAdd');await W(p);
 ok('Input kosong/negatif ditolak',(await p.$$eval('.skx-tb tbody tr',x=>x.length))===4);
 await p.fill('#skxA','');await p.fill('#skxB','');
 await p.click('[data-ske="1"]');await W(p);ok('8. Koreksi: nilai putaran 2 dimuat ke input',await p.inputValue('#skxA')==='7'&&await p.inputValue('#skxB')==='11'&&/KOREKSI PUTARAN 2/.test(await txt(p,'#skxAdd')));
 await p.fill('#skxB','12');await p.click('#skxAdd');await W(p);
 ok('9. Total diperbarui setelah koreksi (42–36)',JSON.stringify(await tot(p))==='[42,36]',await tot(p));
 await p.click('[data-skd="2"]');await W(p);await p.click('.dlg [data-n]');await W(p);
 ok('Hapus dibatalkan: data tetap',(await p.$$eval('.skx-tb tbody tr',x=>x.length))===4);
 await p.click('[data-skd="2"]');await W(p);await yes(p);
 ok('Hapus putaran dengan konfirmasi: total dihitung ulang (32–27)',JSON.stringify(await tot(p))==='[32,27]',await tot(p));
 // ---------- Draf bertahan setelah aplikasi ditutup ----------
 await p.reload();await W(p,500);await openList(p);await calc(p,m0.id);
 ok('27-28. Tutup & buka ulang: draf putaran dipulihkan',JSON.stringify(await tot(p))==='[32,27]'&&/dipulihkan \(3 putaran\)/.test(await txt(p,'.skx-note')),await txt(p,'.skx-note'));
 // ---------- Balak ----------
 ok('Balak OFF bawaan: input balak tersembunyi',!(await p.isVisible('#skxBkIn'))&&/OFF/.test(await txt(p,'#skxBkT')));
 await p.check('#skxBk');await W(p);
 ok('11. Balak ON: input balak tampil, total balak tampil',await p.isVisible('#skxBkIn')&&/Total balak 0/.test(await txt(p,'#skxSt')));
 await round(p,5,6,1);await round(p,4,4,0);await round(p,9,2,2);
 const st1=await txt(p,'#skxSt');ok('12-13. Akumulasi balak 1+0+2 = 3',/Total balak 3/.test(st1),st1);
 const t1=await tot(p);ok('Balak tidak menambah skor (50–39)',JSON.stringify(t1)==='[50,39]',t1);
 await p.click('[data-ske="5"]');await W(p);await p.click('[data-skx="bk-"]');await p.click('#skxAdd');await W(p);
 ok('14. Koreksi balak putaran 6: 2→1, total 2',/Total balak 2/.test(await txt(p,'#skxSt'))&&JSON.stringify(await tot(p))==='[50,39]',await txt(p,'#skxSt'));
 await p.uncheck('#skxBk');await W(p);
 ok('15. Balak OFF: info balak hilang, skor utama tetap 50–39',!(await p.isVisible('#skxBkIn'))&&!/balak/i.test(await txt(p,'#skxSt'))&&JSON.stringify(await tot(p))==='[50,39]');
 await p.check('#skxBk');await W(p);ok('Balak ON lagi: catatan balak lama tidak hilang (total 2)',/Total balak 2/.test(await txt(p,'#skxSt')));
 // ---------- Ringkasan & simpan ----------
 await p.click('[data-skx="sum"]');await W(p,250);const sm=await txt(p,'.dlg');
 ok('Ringkasan: turnamen, meja, Merah, Biru, skor, selisih, putaran, balak, pemenang',/Uji Skor/.test(sm)&&/Meja/.test(sm)&&sm.includes('TIM MERAH'+nm(m0.a))&&sm.includes('TIM BIRU'+nm(m0.b))&&/50/.test(sm)&&/39/.test(sm)&&/Selisih 11/.test(sm)&&/Putaran 6/.test(sm)&&/Total balak 2/.test(sm)&&sm.includes('Pemenang: MERAH — '+nm(m0.a))&&/KONFIRMASI SIMPAN/.test(sm)&&/KEMBALI UNTUK KOREKSI/.test(sm)&&/BATAL/.test(sm),sm);
 if(SHOT)await p.screenshot({path:SHOT+'t6-ringkasan.png'});
 await p.click('.dlg [data-k]');await W(p);ok('Kembali untuk koreksi: penghitung tetap terbuka, belum tersimpan',await p.isVisible('#skx')&&(await get(p,`return t.matches.find(m=>m.id==='${m0.id}').st`))==='pending');
 const L0=(await log(p)).length;
 await p.click('[data-skx="sum"]');await W(p,250);await p.dblclick('.dlg [data-y]');await W(p,600);
 const r0=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return {sa:m.sa,sb:m.sb,st:m.st,rd:m.rd,n:t.matches.length};`);
 ok('4/10/29. Hasil masuk jalur existing: sa = total Merah, sb = total Biru, status selesai',r0.st==='done'&&r0.sa===50&&r0.sb===39&&r0.n===6,r0);
 ok('Rincian putaran tersimpan dengan ID pasangan Merah/Biru dan balak',r0.rd&&r0.rd.a===m0.a&&r0.rd.b===m0.b&&r0.rd.bk===true&&r0.rd.r.length===6&&r0.rd.r[5][2]===1,r0.rd);
 ok('Penghitung tertutup dan draf dihapus setelah tersimpan',!(await p.$('#skx'))&&(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('dxo_skor')||'{}')).length))===0);
 const L1=await log(p),newL=L1.slice(L0).filter(e=>/^skor/.test(e.type));
 ok('31. Ketuk ganda KONFIRMASI: hasil diproses satu kali (1 catatan skor)',newL.length===1&&newL[0].type==='skor_input',newL.map(e=>e.type+':'+e.note));
 const sd=await get(p,"return D.standings(t,'A').map(r=>[r.id,r.M,r.pts,r.SM,r.SK]);");
 const ra=sd.find(r=>r[0]===m0.a),rb=sd.find(r=>r[0]===m0.b);
 ok('30. Klasemen: Merah menang 3 poin, SM/SK benar, tidak dobel',ra[1]===1&&ra[2]===3&&ra[3]===50&&ra[4]===39&&rb[1]===1&&rb[2]===0&&rb[3]===39,sd);
 ok('Riwayat aktivitas memuat rincian putaran',newL[0]&&newL[0].changes&&newL[0].changes.some(c=>c.a&&c.a.rd),newL[0]&&newL[0].changes);
 // riwayat di kartu
 await p.click('[data-fs="all"]').catch(()=>{});await W(p);
 ok('Kartu partai selesai menampilkan rincian putaran',/6 putaran · 2 balak/.test(await txt(p,card(p,m0.id))));
 await p.click(card(p,m0.id)+' [data-rdv]');await W(p);const rdT=await txt(p,'.dlg');
 ok('Rincian putaran (riwayat) bisa dibuka dengan warna tim',/Rincian putaran/.test(rdT)&&rdT.includes(nm(m0.a))&&/TOTAL503/.test(rdT.replace(/\s/g,'')),rdT);
 await p.click('.dlg [data-c]');await W(p);
 // ---------- Membuka kembali partai ----------
 await calc(p,m0.id);
 ok('5. Buka ulang partai selesai: identitas & putaran tersimpan dimuat untuk koreksi',JSON.stringify(await tot(p))==='[50,39]'&&/Rincian putaran hasil tersimpan dimuat/.test(await txt(p,'.skx-note'))&&(await p.$$eval('.skx-p',x=>x[0].textContent)).includes(nm(m0.a)));
 await p.click('[data-ske="0"]');await p.fill('#skxA','20');await p.click('#skxAdd');await W(p);await p.click('[data-skx="sum"]');await W(p,250);
 ok('Koreksi hasil: ringkasan menyebut hasil lama akan diganti',/50–39 — akan diganti/.test(await txt(p,'.dlg')));
 await yes(p);await W(p,400);
 const r1=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb,m.rd.a,m.rd.b];`);
 ok('Koreksi tidak menukar identitas (58–39, Merah tetap '+m0.a+')',r1[0]===58&&r1[1]===39&&r1[2]===m0.a&&r1[3]===m0.b,r1);
 const Lk=(await log(p)).filter(e=>/^skor/.test(e.type));ok('Koreksi tercatat sebagai Skor diubah',Lk[Lk.length-1].type==='skor_ubah');
 // ---------- Jalur lama tetap jalan ----------
 await p.fill(card(p,m0.id)+' [data-sa]','40');await p.click(card(p,m0.id)+' [data-save]');await W(p,400);
 const r2=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb,'rd' in m];`);
 ok('Simpan manual di kartu: skor ikut, rincian lama dibuang (tidak menyesatkan)',r2[0]===40&&r2[1]===39&&r2[2]===false,r2);
 ok('Kartu tanpa rincian tidak menampilkan tombol rincian',!(await p.$(card(p,m0.id)+' [data-rdv]')));
 // partai lama (tanpa rd) tetap bisa dibuka
 await act(p,`var m=t.matches.find(m=>m.id==='${m1.id}');m.st='done';m.sa=21;m.sb=30;`);await openList(p);await p.click('[data-fs="all"]').catch(()=>{});await W(p);
 await calc(p,m1.id);ok('32. Partai lama tanpa rincian tetap bisa dibuka; operator diberi tahu hasil lama',/sudah punya hasil 21–30/.test(await txt(p,'.skx-note'))&&JSON.stringify(await tot(p))==='[0,0]');
 await p.click('[data-skx="close"]');await W(p);
 // ---------- Perubahan jadwal ----------
 await calc(p,m2.id);await round(p,3,4);await p.click('[data-skx="close"]');await W(p);
 const other=['P1','P2','P3','P4'].find(x=>x!==m2.a&&x!==m2.b);
 await act(p,`var m=t.matches.find(m=>m.id==='${m2.id}');m.a='${other}';`);await openList(p);
 await calc(p,m2.id);const cf=await p.isVisible('.dlg [data-y]')&&/Susunan tim partai ini berubah/.test(await txt(p,'.dlg'));
 ok('Jadwal berubah setelah draf dibuat: operator diminta konfirmasi, tidak ditukar diam-diam',cf&&!(await p.$('#skx')));
 await yes(p);await W(p,250);
 ok('Perubahan jadwal sebelum mulai memperbarui identitas Merah',(await p.$$eval('.skx-p',x=>x[0].textContent)).includes(nm(other))&&JSON.stringify(await tot(p))==='[0,0]');
 await p.click('[data-skx="close"]');await W(p);
 // setelah tersimpan, jadwal diubah → rincian tidak dipakai untuk pasangan lain
 await act(p,`var m=t.matches.find(m=>m.id==='${m0.id}');m.st='done';m.sa=5;m.sb=3;m.rd={v:1,id:'x',a:m.a,b:m.b,bk:false,r:[[5,3]]};m.a='${m0.b===other?m0.a:other}';`);
 await openList(p);await p.click('[data-fs="all"]').catch(()=>{});await W(p);
 ok('Setelah hasil tersimpan, perubahan jadwal tidak diam-diam memakai rincian lama',!(await p.$(card(p,m0.id)+' [data-rdv]')));
 // ---------- KO ----------
 await act(p,"t.matches.forEach(function(m){if(m.st==='pending'){m.st='done';m.sa=10;m.sb=5;}});var e=D.buildKO(t);");
 await p.evaluate(()=>window.DX.go('ko'));await W(p,300);
 const koc=await p.$('.match[data-ko][data-mid] [data-calc]');ok('KO 1 partai: tombol penghitung tersedia',!!koc);
 if(koc){const kid=await p.$eval('.match[data-ko][data-mid]',c=>c.dataset.mid);await koc.click();await W(p,250);await round(p,10,10);await p.click('[data-skx="sum"]');await W(p,250);
  ok('KO: hasil seri diblokir di ringkasan',await p.isDisabled('.dlg [data-y]')&&/tidak boleh seri/.test(await txt(p,'.dlg')));
  await p.click('.dlg [data-k]');await W(p);await round(p,5,1);await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);
  const kr=await get(p,`var R=D.resolveKO(t),x=null;R.rounds.forEach(a=>a.forEach(y=>{if(y.m.id==='${kid}')x=y;}));return {st:x.m.st,sa:x.m.sa,sb:x.m.sb,w:x.res&&x.res.w,a:x.a,rda:x.m.rd&&x.m.rd.a};`);
  ok('KO: hasil tersimpan lewat saveScore, pemenang Merah maju',kr.st==='done'&&kr.sa===15&&kr.sb===11&&kr.w===kr.a&&kr.rda===kr.a,kr);}
 await act(p,"t.koSets='bo3';");await p.evaluate(()=>window.DX.go('ko'));await W(p,300);
 ok('KO bersistem set: tombol penghitung tidak ditampilkan (tidak mengubah aturan set)',!(await p.$('.match[data-ko] [data-calc]')));
 await act(p,"t.koSets='1';");
 // ---------- mode lihat ----------
 const crypto=require('crypto');const h=crypto.createHash('sha256').update('dxo|1234').digest('hex');await p.evaluate(h=>localStorage.setItem('dxo_pin',h),h);await p.reload();await W(p,500);await openList(p);
 ok('Mode lihat (terkunci): tombol penghitung disembunyikan',await p.$$eval('[data-calc]',x=>x.every(e=>getComputedStyle(e).display==='none')));
 ok('Tidak ada permintaan jaringan ke luar selama uji (offline-ready)',reqs.filter(u=>!/fonts\.(googleapis|gstatic)/.test(u)).length===0,reqs);
 ok('Tidak ada error JS',p.errs.length===0,p.errs);await ctx.close();

 // ---------- Timer (jam palsu) ----------
 ({ctx,p}=await page(b));await p.addInitScript(()=>{window.__ac=0;window.__osc=0;const A=window.AudioContext;window.AudioContext=function(){window.__ac++;const c=new A();const o=c.createOscillator.bind(c);c.createOscillator=function(){window.__osc++;return o();};return c;};});
 await p.clock.install();await p.goto(BASE+FILE);await p.clock.runFor(600);await act(p,SETUP);await openList(p);
 const M2=await get(p,"return t.matches[0].id;");await calc(p,M2);
 const tv=async()=>({n:+(await txt(p,'#sktNum')),warn:await p.$eval('#sktBox',e=>e.classList.contains('warn')),over:await p.$eval('#sktBox',e=>e.classList.contains('over')),wo:await p.isVisible('.skx-wo'),go:await txt(p,'#sktGo'),col:await p.$eval('#sktNum',e=>getComputedStyle(e).color)});
 let s=await tv();ok('Timer bawaan 30 detik, normal, tombol MULAI',s.n===30&&!s.warn&&s.go==='MULAI',s);
 for(const d of [10,15,20,30]){await p.click('[data-skt="'+d+'"]');await p.clock.runFor(250);let a=await tv();
  await p.click('#sktGo');await p.clock.runFor(250);
  if(d>10){await p.clock.runFor((d-10.5)*1000-250);a.at11=await tv();}
  await p.clock.runFor(d>10?600:0);const at10=await tv();
  await p.clock.runFor(d>10?9400:d*1000-1000);const at1=await tv();
  await p.clock.runFor(1200);const at0=await tv();
  ok('16-21. Durasi '+d+' dtk: mulai '+d+(d>10?', 11 dtk normal':'')+', ≤10 merah, 0 = WAKTU HABIS',a.n===d&&(d>10?(!a.warn&&a.at11.n===11&&!a.at11.warn):a.warn)&&at10.n===10&&at10.warn&&at10.col==='rgb(208, 21, 21)'&&at1.n===1&&at1.warn&&at0.n===0&&at0.over&&at0.wo&&!at0.warn,{a,at10,at1,at0});}
 ok('Suara OFF bawaan: tidak ada bunyi saat waktu habis',await p.evaluate(()=>window.__osc)===0);
 await p.click('#sktGo');await p.clock.runFor(250);ok('Timer bisa dipakai ulang setelah habis (mulai lagi dari 30)',(await tv()).n===30&&!(await tv()).over);
 await p.clock.runFor(5000);await p.click('#sktGo');await p.clock.runFor(250);s=await tv();
 ok('22. Pause: angka berhenti (25), tombol LANJUTKAN',s.n===25&&s.go==='LANJUTKAN',s);
 await p.clock.runFor(10000);ok('Pause: tidak berkurang selama dijeda',(await tv()).n===25);
 await p.click('#sktGo');await p.clock.runFor(3000);s=await tv();ok('23. Lanjutkan: sisa waktu tepat (22)',s.n===22&&s.go==='PAUSE',s);
 await p.click('[data-skx="reset"]');await p.clock.runFor(250);s=await tv();ok('24. Reset: kembali 30, MULAI',s.n===30&&s.go==='MULAI'&&!s.warn,s);
 ok('Durasi tidak bisa diganti saat timer berjalan',await (async()=>{await p.click('#sktGo');await p.clock.runFor(100);const d=await p.isDisabled('[data-skt="10"]');await p.click('#sktGo');return d;})());
 await p.click('[data-skx="reset"]');await p.click('#sktSnd');await p.click('[data-skt="10"]');await p.click('#sktGo');await p.clock.runFor(10500);
 ok('Suara ON: bunyi peringatan saat 0',await p.evaluate(()=>window.__osc)>0&&/Suara ON/.test(await txt(p,'#sktSnd')));
 await p.click('#sktSnd');
 ok('Timer independen: input skor tetap bisa dipakai saat timer berjalan',await (async()=>{await p.click('#sktGo');await p.clock.runFor(1000);await round(p,3,2);const r=JSON.stringify(await tot(p))==='[3,2]';await p.clock.runFor(1000);return r&&(await tv()).n===8;})());
 await p.evaluate(()=>localStorage.setItem('dxo_skor_pref',JSON.stringify({dur:45})));await p.click('[data-skx="close"]');await p.clock.runFor(200);await calc(p,M2);
 ok('Durasi > 30 di pengaturan ditolak, kembali 30',(await tv()).n===30);
 ok('Tidak ada error JS (timer)',p.errs.length===0,p.errs);await ctx.close();

 // ---------- Timer: lag & tab tidak aktif (jam asli) ----------
 ({ctx,p}=await page(b));await p.goto(BASE+FILE);await W(p,400);await act(p,SETUP);await openList(p);await calc(p,await get(p,"return t.matches[0].id;"));
 await p.click('[data-skt="15"]');await p.click('#sktGo');await W(p,300);
 await p.evaluate(()=>{const e=Date.now()+4000;while(Date.now()<e){}});await W(p,350);let n=+(await txt(p,'#sktNum'));
 ok('25a. Browser lag 4 detik: timer tetap sesuai waktu nyata (±1)',n>=10&&n<=11,n);
 n=+(await p.evaluate(()=>{const e=Date.now()+3000;while(Date.now()<e){}document.dispatchEvent(new Event('visibilitychange'));return document.getElementById('sktNum').textContent;}));
 ok('25b. Tab kembali aktif: angka langsung benar (±1)',n>=7&&n<=9,n);
 ok('Tidak ada error JS (lag)',p.errs.length===0,p.errs);await ctx.close();

 // ---------- Offline ----------
 ({ctx,p}=await page(b));await p.goto(BASE+FILE);await W(p,400);await act(p,SETUP);await ctx.setOffline(true);await openList(p);const mo=await get(p,"return t.matches[0].id;");
 await calc(p,mo);await round(p,8,3);await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);
 ok('26. Tanpa koneksi internet: hitung & simpan berhasil',(await get(p,`var m=t.matches.find(x=>x.id==='${mo}');return m.st+':'+m.sa+'-'+m.sb;`))==='done:8-3');
 ok('Tidak ada error JS (offline)',p.errs.length===0,p.errs);await ctx.close();
 await b.close();const f=R.filter(x=>!x.ok);console.log('\n'+(R.length-f.length)+'/'+R.length+' lulus');process.exit(f.length?1:0);})();
