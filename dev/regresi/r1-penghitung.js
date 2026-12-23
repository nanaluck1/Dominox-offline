// Regresi penghitung skor (pengganti t6/t16-skor.js, sesuai aplikasi sejak 2.50/T19):
// input poin lewat modul angka (ketuk skor), koreksi ronde lewat modul angka, balak berjalan otomatis, kata "ronde".
// Bagian timer t16 (MULAI/PAUSE, durasi 10–30) sudah usang sejak T9/T17 → lihat r2-timer.js.
// Jalankan dari dev/regresi dengan server statis 127.0.0.1:8765: F=index.html node r1-penghitung.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji Skor',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);";
async function page(b,opt){const ctx=await b.newContext(Object.assign({serviceWorkers:'block',viewport:{width:360,height:780}},opt||{}));const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return {ctx,p};}
async function openList(p){await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const s=await p.$('[data-sk="partai"]');if(s){await s.click();await W(p,200);}}
const card=(p,mid)=>'.match[data-mid="'+mid+'"]';
async function calc(p,mid){await p.click(card(p,mid)+' [data-calc]');await W(p,200);}
const txt=(p,s)=>p.textContent(s);
const tot=async p=>[+(await txt(p,'#skxTA')),+(await txt(p,'#skxTB'))];
const yes=async p=>{await p.click('.dlg [data-y]');await W(p,250);};
const log=p=>p.evaluate(async()=>{await window.__dxo.audit.flush();return (await window.__dxo.audit.all()).sort((a,b)=>a.seq-b.seq);});
async function pad(p,sd,v){await p.click('[data-kp-open="'+sd+'"]');await W(p,80);for(const c of String(v))await p.click('.kp [data-kp="'+c+'"]');await p.click('#kpOk');await W(p,150);}
async function round(p,a,b){if(+a)await pad(p,'a',a);if(+b)await pad(p,'b',b);if(!+a&&!+b)await pad(p,'a',0);}
async function koreksi(p,i,a,b){await p.click('[data-ske="'+i+'"]');await W(p);if(a!=null){await p.click('[data-ke="a"]');for(const c of String(a))await p.click('.kp [data-kq="'+c+'"]');}if(b!=null){await p.click('[data-ke="b"]');for(const c of String(b))await p.click('.kp [data-kq="'+c+'"]');}await p.click('#keOk');await W(p,250);}
const rowsOf=p=>p.$$eval('.skx-tb tbody tr',x=>x.map(r=>[...r.cells].slice(0,4).map(c=>c.textContent).join('|')));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 let {ctx,p}=await page(b);const reqs=[];p.on('request',r=>{if(!r.url().startsWith(BASE)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))reqs.push(r.url());});
 await p.goto(BASE+FILE);await W(p,500);await act(p,SETUP);await openList(p);
 const M=await get(p,"return t.matches.map(m=>({id:m.id,a:m.a,b:m.b}));"),m0=M[0],m1=M[1],m2=M[2];
 const nm=id=>'Pasangan '+id.slice(1);
 const nR=await p.$$eval('.match .tr.tmR',x=>x.length),nB=await p.$$eval('.match .tr.tmB',x=>x.length),nC=await p.$$eval('.match[data-mid]',x=>x.length);
 ok('Jadwal: tiap partai punya TIM MERAH dan TIM BIRU',nC===6&&nR===6&&nB===6,{nC,nR,nB});
 await calc(p,m0.id);
 const pn=await p.$$eval('.skx-p',x=>x.map(e=>e.textContent));
 ok('Penghitung memuat identitas dari jadwal',pn[0].startsWith('TIM MERAH'+nm(m0.a))&&pn[1].startsWith('TIM BIRU'+nm(m0.b)),pn);
 ok('Kotak input lama tersembunyi; kartu BALAK 0 · Ronde 1',!(await p.isVisible('#skxA'))&&!(await p.isVisible('#skxAdd'))&&/BALAK 0/.test(await txt(p,'#skxBcN'))&&/Ronde 1/.test(await txt(p,'#skxBcS')));
 // ---------- input lewat modul angka ----------
 await round(p,12,0);await round(p,0,11);await round(p,10,0);await round(p,0,7);
 ok('Empat ronde: total 22–18, Ronde 4, selisih Merah +4',JSON.stringify(await tot(p))==='[22,18]'&&/Ronde 4/.test(await txt(p,'#skxSt'))&&/Merah \+4/.test(await txt(p,'#skxSt')),[await tot(p),await txt(p,'#skxSt')]);
 let rows=await rowsOf(p);ok('Riwayat ronde per baris, balak otomatis 0,1,2,3',JSON.stringify(rows)==='["1|12|0|0","2|0|11|1","3|10|0|2","4|0|7|3"]',rows);
 await p.click('[data-kp-open="a"]');await W(p);ok('Modul angka kosong: SIMPAN nonaktif',await p.isDisabled('#kpOk'));await p.click('.kp [data-kp="no"]');await W(p);
 // ---------- koreksi & hapus ----------
 await koreksi(p,1,null,12);ok('Koreksi ronde 2 (Biru 11→12) lewat modul angka: 22–19, balak tetap',JSON.stringify(await tot(p))==='[22,19]'&&/BALAK 4/.test(await txt(p,'#skxBcN')),await tot(p));
 await p.click('[data-skd="2"]');await W(p);await p.click('.dlg [data-n]');await W(p);
 ok('Hapus dibatalkan: data tetap',(await p.$$eval('.skx-tb tbody tr',x=>x.length))===4);
 await p.click('[data-skd="2"]');await W(p);await yes(p);
 rows=await rowsOf(p);ok('Hapus ronde 3: total 12–19, balak diurut ulang 0,1,2',JSON.stringify(await tot(p))==='[12,19]'&&JSON.stringify(rows)==='["1|12|0|0","2|0|12|1","3|0|7|2"]',[await tot(p),rows]);
 // ---------- draf ----------
 await p.reload();await W(p,500);await openList(p);await calc(p,m0.id);
 ok('Tutup & buka ulang: draf ronde dipulihkan',JSON.stringify(await tot(p))==='[12,19]'&&/dipulihkan \(3 ronde\)/.test(await txt(p,'.skx-note')),await txt(p,'.skx-note'));
 // ---------- balak & denda ----------
 await round(p,5,0);await round(p,0,6);ok('Lima ronde: 17–25, kartu BALAK 5 · Ronde 6',JSON.stringify(await tot(p))==='[17,25]'&&/BALAK 5/.test(await txt(p,'#skxBcN'))&&/Ronde 6/.test(await txt(p,'#skxBcS')));
 const hasDn=await p.$('[data-dn="add"]');
 if(hasDn){await p.click('[data-dn="add"]');await W(p,200);const o=await p.$$eval('#dnT option',x=>x.map(y=>y.value).filter(Boolean));await p.selectOption('#dnT',o[0]);await p.click('.dlg [data-s]');await W(p,300);
  ok('Catat denda tidak memajukan balak (tetap BALAK 5 · Ronde 6) dan tidak mengubah skor',/BALAK 5/.test(await txt(p,'#skxBcN'))&&/Ronde 6/.test(await txt(p,'#skxBcS'))&&JSON.stringify(await tot(p))==='[17,25]');
  await p.click('[data-dn="del"]');await W(p);await yes(p);}
 // ---------- ringkasan & simpan ----------
 await p.click('[data-skx="sum"]');await W(p,250);const sm=await txt(p,'.dlg');
 ok('Ringkasan: turnamen, Merah, Biru, skor, selisih, ronde, pemenang',/Uji Skor/.test(sm)&&sm.includes('TIM MERAH'+nm(m0.a))&&sm.includes('TIM BIRU'+nm(m0.b))&&/17/.test(sm)&&/25/.test(sm)&&/Selisih 8/.test(sm)&&/Ronde 5/.test(sm)&&/Pemenang: BIRU/.test(sm)&&!/putaran/i.test(sm),sm);
 await p.click('.dlg [data-k]');await W(p);ok('Kembali untuk koreksi: belum tersimpan',await p.isVisible('#skx')&&(await get(p,`return t.matches.find(m=>m.id==='${m0.id}').st`))==='pending');
 const L0=(await log(p)).length;
 await p.click('[data-skx="sum"]');await W(p,250);await p.dblclick('.dlg [data-y]');await W(p,600);
 const r0=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return {sa:m.sa,sb:m.sb,st:m.st,rd:m.rd,n:t.matches.length};`);
 ok('Hasil masuk jalur existing: sa 17, sb 25, selesai',r0.st==='done'&&r0.sa===17&&r0.sb===25&&r0.n===6,r0);
 ok('Rincian ronde tersimpan dengan ID pasangan & balak otomatis',r0.rd&&r0.rd.a===m0.a&&r0.rd.b===m0.b&&r0.rd.bk===true&&r0.rd.r.length===5&&r0.rd.r.map(x=>x[2]).join()==='0,1,2,3,4',r0.rd);
 ok('Penghitung tertutup, draf dihapus',!(await p.$('#skx'))&&(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('dxo_skor')||'{}')).length))===0);
 const L1=await log(p),newL=L1.slice(L0).filter(e=>/^skor/.test(e.type));
 ok('Ketuk ganda KONFIRMASI: diproses satu kali',newL.length===1&&newL[0].type==='skor_input',newL.map(e=>e.type));
 const sd=await get(p,"return D.standings(t,'A').map(r=>[r.id,r.M,r.pts,r.SM,r.SK]);");
 const ra=sd.find(r=>r[0]===m0.a),rb=sd.find(r=>r[0]===m0.b);
 ok('Klasemen: Biru menang 3 poin, SM/SK benar',rb[1]===1&&rb[2]===3&&rb[3]===25&&rb[4]===17&&ra[2]===0&&ra[3]===17,sd);
 await p.click('[data-fs="all"]').catch(()=>{});await W(p);
 ok('Kartu partai: "5 ronde"',/5 ronde/.test(await txt(p,card(p,m0.id)))&&!/putaran/i.test(await txt(p,card(p,m0.id))),await txt(p,card(p,m0.id)));
 await p.click(card(p,m0.id)+' [data-rdv]');await W(p);const rdT=await txt(p,'.dlg');
 ok('Rincian ronde bisa dibuka',/Rincian ronde/.test(rdT)&&/TOTAL1725/.test(rdT.replace(/\s/g,'')),rdT);
 await p.click('.dlg [data-c]');await W(p);
 // ---------- buka ulang & koreksi hasil ----------
 await calc(p,m0.id);
 ok('Buka ulang partai selesai: ronde tersimpan dimuat',JSON.stringify(await tot(p))==='[17,25]'&&/Rincian ronde hasil tersimpan dimuat/.test(await txt(p,'.skx-note')));
 await koreksi(p,0,20,null);await p.click('[data-skx="sum"]');await W(p,250);
 ok('Koreksi hasil: ringkasan menyebut hasil lama akan diganti',/17–25 — akan diganti/.test(await txt(p,'.dlg')));
 await yes(p);await W(p,400);
 const r1=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb,m.rd.a,m.rd.b];`);
 ok('Koreksi tidak menukar identitas (25–25)',r1[0]===25&&r1[1]===25&&r1[2]===m0.a&&r1[3]===m0.b,r1);
 const Lk=(await log(p)).filter(e=>/^skor/.test(e.type));ok('Koreksi tercatat sebagai Skor diubah',Lk[Lk.length-1].type==='skor_ubah');
 // ---------- Jalur lama tetap jalan ----------
 await p.fill(card(p,m0.id)+' [data-sa]','40');await p.click(card(p,m0.id)+' [data-save]');await W(p,400);
 const r2=await get(p,`var m=t.matches.find(m=>m.id==='${m0.id}');return [m.sa,m.sb,'rd' in m];`);
 ok('Simpan manual di kartu: skor ikut, rincian lama dibuang (tidak menyesatkan)',r2[0]===40&&r2[1]===25&&r2[2]===false,r2);
 ok('Kartu tanpa rincian tidak menampilkan tombol rincian',!(await p.$(card(p,m0.id)+' [data-rdv]')));
 // partai lama (tanpa rd) tetap bisa dibuka
 await act(p,`var m=t.matches.find(m=>m.id==='${m1.id}');m.st='done';m.sa=21;m.sb=30;`);await openList(p);await p.click('[data-fs="all"]').catch(()=>{});await W(p);
 await calc(p,m1.id);ok('32. Partai lama tanpa rincian tetap bisa dibuka; operator diberi tahu hasil lama',/sudah punya hasil 21–30/.test(await txt(p,'.skx-note'))&&JSON.stringify(await tot(p))==='[0,0]');
 await p.click('[data-skx="close"]');await W(p);
 // ---------- Perubahan jadwal ----------
 await calc(p,m2.id);await round(p,3,0);await p.click('[data-skx="close"]');await W(p);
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
 if(koc){const kid=await p.$eval('.match[data-ko][data-mid]',c=>c.dataset.mid);await koc.click();await W(p,250);await round(p,10,0);await round(p,0,10);await p.click('[data-skx="sum"]');await W(p,250);
  ok('KO: hasil seri diblokir di ringkasan',await p.isDisabled('.dlg [data-y]')&&/tidak boleh seri/.test(await txt(p,'.dlg')));
  await p.click('.dlg [data-k]');await W(p);await round(p,5,0);await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);
  const kr=await get(p,`var R=D.resolveKO(t),x=null;R.rounds.forEach(a=>a.forEach(y=>{if(y.m.id==='${kid}')x=y;}));return {st:x.m.st,sa:x.m.sa,sb:x.m.sb,w:x.res&&x.res.w,a:x.a,rda:x.m.rd&&x.m.rd.a};`);
  ok('KO: hasil tersimpan lewat saveScore, pemenang Merah maju',kr.st==='done'&&kr.sa===15&&kr.sb===10&&kr.w===kr.a&&kr.rda===kr.a,kr);}
 await act(p,"t.koSets='bo3';");await p.evaluate(()=>window.DX.go('ko'));await W(p,300);
 ok('KO bersistem set (tanpa ORADO): tombol penghitung tidak ditampilkan',!(await p.$('.match[data-ko] [data-calc]')));
 await act(p,"t.koSets='1';");
 // ---------- mode lihat ----------
 const crypto=require('crypto');const h=crypto.createHash('sha256').update('dxo|1234').digest('hex');await p.evaluate(()=>{/* T31: mode lihat = peran Layar TV */const D=window.__dxo,t=D.db.tours.find(x=>x.id===D.db.cur);t.sync={room:'DXUJIUJIUJ22'};localStorage.setItem('dxo_syoff_DXUJIUJIUJ22','1');localStorage.setItem('dxo_gs',JSON.stringify({token:'0'.repeat(48),email:'uji@gmail.com',name:'Uji'}));localStorage.setItem('dxo_acoff','1');localStorage.setItem('dxo_gr_DXUJIUJIUJ22',JSON.stringify({owned:true,owner:'x@gmail.com',email:'uji@gmail.com',role:'tv'}));D.save();});await p.reload();await W(p,500);await openList(p);
 ok('Mode lihat (terkunci): tombol penghitung disembunyikan',await p.$$eval('[data-calc]',x=>x.every(e=>getComputedStyle(e).display==='none')));
 ok("Tidak ada permintaan jaringan ke luar selama uji (offline-ready)",reqs.filter(u=>!/fonts\.(googleapis|gstatic)/.test(u)).length===0,reqs.filter(u=>!/fonts\.(googleapis|gstatic)/.test(u)));
 ok('Tidak ada error JS',p.errs.length===0,p.errs);await ctx.close();
 // ---------- Offline ----------
 ({ctx,p}=await page(b));await p.goto(BASE+FILE);await W(p,400);await act(p,SETUP);await ctx.setOffline(true);await openList(p);const mo=await get(p,"return t.matches[0].id;");
 await calc(p,mo);await round(p,8,0);await p.click('[data-skx="sum"]');await W(p,250);await yes(p);await W(p,400);
 ok('Tanpa koneksi internet: hitung & simpan berhasil',(await get(p,`var m=t.matches.find(x=>x.id==='${mo}');return m.st+':'+m.sa+'-'+m.sb;`))==='done:8-0');
 ok('Tidak ada error JS (offline)',p.errs.length===0,p.errs);await ctx.close();
 await b.close();const f=R.filter(x=>!x.ok);console.log('\nHASIL: '+(R.length-f.length)+'/'+R.length+' lulus');process.exit(f.length?1:0);})();
