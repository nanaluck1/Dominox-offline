// T25: halaman pengunjung + link publik peserta (jadwal, LIVE, hasil, klasemen, bagan). Server Supabase ditiru.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const F=process.env.F||'index-t25-publik.html',SHOT=process.env.SHOT||'',B='http://127.0.0.1:8765/';
let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m);};
const STORE={};let SETS=0;
async function fake(ctx){if(process.env.REAL)return;await ctx.route('https://zocclokxegjkkxfarkfl.supabase.co/rest/v1/rpc/*',async r=>{const fn=r.request().url().split('/').pop(),a=JSON.parse(r.request().postData()||'{}');
 if(fn==='dxo_pub_set'){SETS++;STORE[a.p_code]={name:a.p_name,data:a.p_data,at:Date.now(),closed:false,admin:a.p_admin};return r.fulfill({status:200,contentType:'application/json',body:'null'});}
 if(fn==='dxo_pub_get'){const x=STORE[a.p_code];return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(x?{name:x.name,data:x.data,at:x.at,closed:x.closed}:null)});}
 if(fn==='dxo_pub_close'){if(STORE[a.p_code])STORE[a.p_code].closed=true;return r.fulfill({status:200,contentType:'application/json',body:'null'});}
 return r.fulfill({status:200,contentType:'application/json',body:'null'});});}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const E=[];
 const mk=async(o)=>{const c=await b.newContext(Object.assign({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:SHOT?2:1},o||{}));await fake(c);await c.addInitScript(()=>{try{localStorage.setItem('dxo_vis_uji','1');}catch(e){}});return c;};
 // ---- A. HP pengunjung ----
 let v=await mk();let p=await v.newPage();p.on('pageerror',e=>E.push('v:'+e.message));
 await p.goto(B+F);await p.waitForTimeout(500);
 T(await p.isVisible('#vis'),'HP baru: halaman "Lihat Turnamen" tampil');
 T(!(await p.$('#vis .vis-r')),'belum ada "Terakhir dilihat"');
 if(SHOT)await p.screenshot({path:SHOT+'t25-pengunjung.png'});
 await p.fill('#visC','ab');await p.click('#visGo');await p.waitForTimeout(200);
 T(/tidak dikenali/.test(await p.textContent('#visE')),'kode salah: pesan kesalahan');
 await p.fill('#visC','https://nanaluck1.github.io/Dominox-offline/k.html?c=zz99yy88');await Promise.all([p.waitForNavigation(),p.click('#visGo')]);
 T(/\/k\.html\?c=ZZ99YY88$/.test(p.url()),'tempel link panitia → halaman peserta ('+p.url().split('/').pop()+')');
 await p.waitForTimeout(600);T(/tidak ditemukan/i.test(await p.textContent('#nm')),'kode tak dikenal: "Turnamen tidak ditemukan"');
 await p.goto(B+F+'?c=zz99yy88');await p.waitForTimeout(500);
 T(/\/k\.html\?c=ZZ99YY88$/.test(p.url()),'index.html?c=KODE langsung dialihkan ke halaman peserta');
 await p.goto(B+F);await p.waitForTimeout(400);
 await p.click('#visAdm');await p.waitForTimeout(300);
 T(!(await p.$('#vis')),'"Saya panitia" → aplikasi panitia terbuka');
 await p.reload();await p.waitForTimeout(500);T(!(await p.$('#vis')),'setelah memilih panitia, halaman pengunjung tidak muncul lagi');
 await v.close();
 // ---- B. HP panitia (punya data) ----
 const P_=await mk({viewport:{width:1100,height:800}});const a=await P_.newPage();a.on('pageerror',e=>E.push('a:'+e.message));
 await a.goto(B+F);await a.waitForTimeout(400);
 await a.evaluate(()=>{try{localStorage.setItem('dxo_panitia','1');}catch(e){}});
 const code=await a.evaluate(async()=>{const D=window.__dxo,db=D.db,N=16;
  db.tours.unshift({id:'TA',name:'Domino Cup 2 Set',org:'PB Garuda',format:'gko',cycle:'1',pts:'3-1-0',groups:4,qual:4,third:true,koSets:'2',parts:[],matches:[],ko:null,tables:0,date:'2026-12-22'});db.cur='TA';const t=db.tours[0];
  const P=['Andi / Budi','Cahyo / Dedi','Eko / Fajar','Gilang / Hadi','Imam / Joko','Kurnia / Lukman','Mamat / Nanang','Oki / Putra','Rudi / Slamet','Taufik / Udin','Wawan / Yanto','Zainal / Arif','Bayu / Candra','Dodi / Edi','Feri / Gani','Heru / Iwan'];
  for(let i=0;i<N;i++)t.parts.push({id:'P'+i,name:P[i],club:['PB Garuda','Domino 45','Balak Enam'][i%3],group:'G'+String.fromCharCode(65+Math.floor(i/4))});
  D.genSchedule(t);t.matches.forEach((m,i)=>{m.st='done';m.sa=101;m.sb=40+i;m.at=Date.now()-1e7+i;});D.buildKO(t);let k=0;
  const R0=D.resolveKO(t);R0.rounds[0].forEach((x,i)=>{if(!x.a||!x.b)return;if(i>=6)return;const ag=i%2===1;
    Object.assign(x.m,{st:'done',sets:ag?[[101,80],[85,101],null]:[[101,70],[101,90],null],sa:ag?1:2,sb:ag?1:0,aggA:ag?186:202,aggB:ag?181:160,agg:ag,w:'a',pa:x.a,pb:x.b,at:Date.now()-1e6+(k++)});});
  const R1=D.resolveKO(t);R1.rounds[0][6].m.lv={a:63,b:48,n:5,at:Date.now()};R1.rounds[0][6].m.tb=3;t.tables=6;R1.rounds[0][7].m.tb=5;R1.rounds[0][7].m.calledAt=Date.now();
  D.save();await DX.pubOn();return t.pub&&t.pub.code;});
 if(process.env.REAL){const g=await (await fetch('http://127.0.0.1:8787/rest/v1/rpc/dxo_pub_get',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({p_code:code})})).json();if(g)STORE[code]=g;}
 T(!!code&&!!STORE[code],'panitia: link publik dibuat (kode '+code+')');
 const d=STORE[code]&&STORE[code].data;
 T(d&&d.v===2&&d.ms&&d.ms.length>30&&d.ko&&d.ko.length===1,'data link berisi partai ('+(d&&d.ms.length)+') dan bagan');
 T(Buffer.byteLength(JSON.stringify(d))<60000,'ukuran data kecil ('+Buffer.byteLength(JSON.stringify(d))+' byte)');
 // ---- C. Peserta membuka link ----
 v=await mk();p=await v.newPage();p.on('pageerror',e=>E.push('k:'+e.message));
 await p.goto(B+'k.html?c='+code);await p.waitForTimeout(800);
 const tb=await p.$$eval('#tabs button',x=>x.map(y=>y.textContent));
 T(tb.join('|')==='LIVE & Hasil ●1|Jadwal|Klasemen|Bagan','tab: '+tb.join(' | '));
 const h=await p.textContent('#out');
 T(/Sedang main/.test(h)&&/63/.test(h)&&/48/.test(h)&&/MEJA 3/.test(h),'LIVE: skor berjalan + meja');
 T(/Hasil terbaru/.test(h)&&/MENANG POIN 186–181/.test(h),'hasil terbaru + MENANG POIN');
 const aw=await p.$$eval('#out .mc',x=>x.filter(c=>/MENANG POIN 186/.test(c.textContent)).map(c=>c.querySelectorAll('.sd.w').length));
 T(aw.length&&aw.every(k=>k===1),'menang agregat (set 1–1): pemenang ditandai hijau');
 if(SHOT)await p.screenshot({path:SHOT+'t25-live.png'});
 await p.click('#tabs button[data-t="j"]');await p.waitForTimeout(200);
 const jd=await p.textContent('#out');T(/Partai berikutnya/.test(jd),'tab Jadwal');
 T(/Dipanggil ke meja/.test(jd)&&/MEJA 5/.test(jd)&&/Silakan menuju Meja 5/.test(jd),'jadwal: partai yang dipanggil tampil di atas dengan MEJA 5');
 T(/Menunggu meja/.test(jd),'jadwal: partai lain bertanda "Menunggu meja"');
 if(SHOT)await p.screenshot({path:SHOT+'t25-jadwal.png'});
 await p.click('#tabs button[data-t="k"]');await p.waitForTimeout(200);
 T((await p.$$('#out table')).length===4,'tab Klasemen: 4 grup');
 await p.click('#tabs button[data-t="b"]');await p.waitForTimeout(200);
 const bg=await p.textContent('#out');
 T(/Babak 16 Besar/.test(bg)&&/Perempat Final/.test(bg)&&/LIVE/.test(bg),'tab Bagan: babak + LIVE ('+(await p.$$eval('#out .chips button',x=>x.map(y=>y.textContent).join(',')))+')');
 if(SHOT)await p.screenshot({path:SHOT+'t25-bagan.png'});
 await p.fill('#q','dodi');await p.waitForTimeout(400);
 const hits=await p.$$('#out .mc.hit');T(hits.length>=1,'cari "dodi" di bagan: '+hits.length+' kotak ditandai');
 await p.fill('#q','');await p.click('#tabs button[data-t="h"]');await p.waitForTimeout(400);
 // ---- D. skor berubah di HP panitia → halaman peserta ikut berubah ----
 await a.evaluate(async()=>{const D=window.__dxo,t=D.db.tours[0],R=D.resolveKO(t),x=R.rounds[0][6];
  Object.assign(x.m,{st:'done',sets:[[101,99],[95,101],null],sa:1,sb:1,aggA:196,aggB:200,agg:true,w:'b',pa:x.a,pb:x.b,at:Date.now()});delete x.m.lv;D.save();await new Promise(r=>DX.pubNow()||setTimeout(r,800));});
 await a.waitForTimeout(1200);
 await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(900);
 const h2=await p.textContent('#out');
 T(/Belum ada partai yang sedang main/.test(h2)&&/MENANG POIN 196–200/.test(h2),'halaman peserta diperbarui: LIVE selesai, hasil baru masuk');
 T(!/●1/.test(await p.textContent('#tabs')),'tab LIVE tanpa penanda partai LIVE');
 // ---- E. riwayat "Terakhir dilihat" di halaman pengunjung ----
 await p.goto(B+F);await p.waitForTimeout(500);
 const rc=await p.$$eval('#vis .vis-r',x=>x.map(y=>y.textContent));
 T(rc.length>=1&&/Domino Cup 2 Set/.test(rc[0]),'pengunjung: "Terakhir dilihat" → '+rc[0]);
 if(SHOT)await p.screenshot({path:SHOT+'t25-pengunjung-riwayat.png'});
 await Promise.all([p.waitForNavigation(),p.click('#vis .vis-r')]);T(p.url().endsWith('k.html?c='+code),'ketuk riwayat → buka turnamen');
 // ---- F. data lama (v1, hanya klasemen) tetap tampil ----
 if(process.env.REAL)await fetch('http://127.0.0.1:8787/rest/v1/rpc/dxo_pub_set',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({p_code:'OLDV1',p_admin:'adminlamaV1',p_name:'Liga Lama',p_data:{v:1,name:'Liga Lama',grp:false,q:0,cols:['M','S','K'],pal:{},g:[{id:'A',l:'',z:'',r:[['Andi / Budi','PB',2,1,0,6],['Cahyo / Dedi','',1,0,1,3]]}]}})});
 STORE.OLDV1={name:'Liga Lama',at:Date.now(),closed:false,data:{v:1,name:'Liga Lama',grp:false,q:0,cols:['M','S','K'],pal:{},g:[{id:'A',l:'',z:'',r:[['Andi / Budi','PB',2,1,0,6],['Cahyo / Dedi','',1,0,1,3]]}]}};
 await p.goto(B+'k.html?c=OLDV1');await p.waitForTimeout(700);
 T((await p.$$('#out table')).length===1&&!(await p.isVisible('#tabs')),'link lama (v1): klasemen tetap tampil, tanpa tab');
 // ---- G. format gugur langsung: kartu link publik ada di Bagan KO ----
 await a.evaluate(()=>{const D=window.__dxo,db=D.db;db.tours.unshift({id:'TK',name:'KO Cup',format:'ko',cycle:'1',pts:'3-1-0',third:false,koSets:'1',parts:[],matches:[],ko:null,tables:0,date:'2026-12-22'});db.cur='TK';const t=db.tours[0];
  for(let i=0;i<8;i++)t.parts.push({id:'K'+i,name:'Tim '+i});D.buildKO(t);D.save();D.render&&D.render();});
 await a.evaluate(()=>DX.go('ko'));await a.waitForTimeout(400);
 T(/Link publik peserta/.test(await a.textContent('body')),'format gugur langsung: kartu "Link publik peserta" di Bagan KO');
 T(E.length===0,'tanpa error JS '+JSON.stringify(E));
 console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})();
