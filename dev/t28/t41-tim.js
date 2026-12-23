// T28: uji Tim Panitia + login Google (tiruan) dengan server Cloudflare lokal (wrangler dev --var TEST_GOOGLE:1)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'i28.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'';let n=0,ok=0;
const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,300)));};
const W=(p,ms)=>p.waitForTimeout(ms||300);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const sync=async(...ps)=>{for(let r=0;r<2;r++)for(const p of ps){await p.evaluate(()=>window.DX.syNow());await W(p,900);}};
const locked=p=>p.evaluate(()=>document.body.classList.contains('locked'));
(async()=>{const b=await chromium.launch();const errs=[];
 const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});await c.addInitScript(()=>{localStorage.setItem('dxo_g_uji','1');});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await W(p,500);return p;};
 const login=async(p,email)=>{await p.waitForSelector('#gU');await p.fill('#gU',email);await p.click('.dlg [data-y]');await W(p,1200);};
 const A=await mk(),B=await mk(),C=await mk(),D=await mk();
 await act(A,"db.tours.unshift({id:'TG',name:'Turnamen Tim Panitia',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,koSets:'1',tables:4,parts:[],matches:[],ko:null});db.cur='TG';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
 await A.evaluate(()=>window.DX.go('lain'));await W(A);await A.evaluate(()=>{const x=[...document.querySelectorAll('[data-ls]')].find(e=>e.dataset.ls==='atur');x&&x.click();});await W(A);
 const card=await A.evaluate(()=>{const c=[...document.querySelectorAll('.card')].find(e=>/Tim Panitia & akun Google/.test(e.textContent));return c?c.textContent:'';});
 T(/Masuk dengan Google/.test(card)&&/Aktifkan Tim Panitia/.test(card),'Lainnya → Pengaturan: kartu "Tim Panitia & akun Google"');
 if(SHOT){const el=await A.$('.card:has-text("Tim Panitia & akun Google")');if(el)await el.screenshot({path:SHOT+'t28-kartu.png'});}
 // aktifkan: belum login → login dulu → konfirmasi
 await A.evaluate(()=>window.DX.gClaim());await login(A,'Super@gmail.com');await A.waitForSelector('.dlg [data-y]');await A.click('.dlg [data-y]');await W(A,2500);
 const room=await get(A,"return t.sync&&t.sync.room");T(!!room,'aktifkan → sinkron online menyala (kode '+room+')');
 T(/Tim Panitia/.test(await A.textContent('#pTitle'))&&/super@gmail.com/.test(await A.textContent('main, body')),'akun pembuat jadi Super Admin, menu Kelola Tim Panitia terbuka');
 T(!(await locked(A)),'Super Admin: tidak terkunci (hak admin penuh)');
 // tambah anggota
 const add=async(e,nm,role,tb)=>{await A.evaluate(()=>window.DX.timEdit(-1));await A.waitForSelector('#tmE');await A.fill('#tmE',e);await A.fill('#tmN',nm);await A.selectOption('#tmR',role);if(tb)await A.fill('#tmT',tb);await A.click('.dlg [data-s]');await W(A,1500);};
 await add('wasit1@gmail.com','Wasit Meja','wasit','1-2');await add('skor1@gmail.com','Budi','skor','');await add('tv@gmail.com','Laptop TV','tv');
 const tl=await A.textContent('body');T(/Budi/.test(tl)&&/Operator Skor · Semua meja/.test(tl)&&/Wasit · Meja 1–2/.test(tl)&&/Laptop TV/.test(tl),'Super Admin menambah Wasit (meja 1–2), Operator Skor dan Layar TV');
 if(SHOT)await A.screenshot({path:SHOT+'t28-tim.png',fullPage:true});
 // HP B: gabung tanpa login → diminta masuk Google → peran Operator Skor
 await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',room);await B.click('.dlg [data-s]');await W(B,1500);
 T(!!(await B.$('#gU')),'HP lain gabung tanpa login → diminta masuk dengan Google');
 if(SHOT)await B.screenshot({path:SHOT+'t28-minta-login.png'});
 await login(B,'skor1@gmail.com');await W(B,2500);
 T((await get(B,"return t&&t.id"))==='TG','anggota terdaftar berhasil gabung');
 await B.evaluate(()=>window.__dxo.gRefresh());await B.evaluate(()=>window.__dxo.render());await W(B);
 const op=await B.evaluate(()=>document.body.classList.contains('opmode'));T(op&&!(await locked(B)),'HP B otomatis menjadi Operator Skor (tanpa PIN)');
 await act(B,"var m=t.matches[0];m.st='done';m.sa=21;m.sb=9;m.at=Date.now();");await sync(B,A);
 T((await get(A,"return t.matches[0].sa"))===21,'skor dari Operator Skor sampai ke HP Super Admin');
 // HP C: akun asing
 await C.evaluate(()=>window.DX.gLogin());await login(C,'asing@gmail.com');await C.evaluate(()=>window.DX.syJoin());await C.fill('#syC',room);await C.click('.dlg [data-s]');await W(C,1500);
 T((await C.evaluate(()=>window.__dxo.db.tours.length))===0,'akun yang tidak terdaftar tidak bisa gabung / melihat data');
 // HP D: Layar TV
 await D.evaluate(()=>window.DX.gLogin());await login(D,'tv@gmail.com');await W(D,1000);if(!(await get(D,"return !!t"))){await D.evaluate(()=>window.DX.syJoin());await D.fill('#syC',room);await D.click('.dlg [data-s]');await W(D,1500);}/* T30: muncul sendiri setelah login */ if(await D.$('.dlg [data-z=""]')){await D.click('.dlg [data-z=""]');await W(D,800);}
 await D.evaluate(()=>window.__dxo.gRefresh());await D.evaluate(()=>window.__dxo.render());await W(D);
 T((await get(D,"return t&&t.id"))==='TG'&&(await locked(D)),'Layar TV: bisa melihat, terkunci (tidak bisa mengubah)');
 // cabut B
 await A.evaluate(()=>window.DX.timEdit(1));await A.waitForSelector('.dlg [data-del]');await A.click('.dlg [data-del]');await A.waitForSelector('.dlg [data-y]');await A.click('.dlg [data-y]');await W(A,1500);
 await B.evaluate(()=>window.__dxo.gRefresh());await W(B,600);
 T(await locked(B),'anggota dicabut → HP-nya langsung kembali ke mode lihat');
 await act(B,"var m=t.matches[1];m.st='done';m.sa=5;m.sb=21;m.at=Date.now();");await sync(B,A);
 T((await get(A,"return t.matches[1].st"))!=='done','perubahan dari HP yang dicabut ditolak server');
 // Super Admin keluar → terkunci; masuk lagi → admin
 await A.evaluate(()=>{window.DX.gOut();});await A.waitForSelector('.dlg [data-y]');await A.click('.dlg [data-y]');await W(A,800);
 T(await locked(A),'Super Admin keluar dari Google → HP ini ke mode lihat');
 await A.evaluate(()=>window.DX.lockTap());await W(A,400);T(/Masuk dengan Google/.test(await A.textContent('.dlg')),'tombol gembok menawarkan "Masuk dengan Google"');
 if(SHOT)await A.screenshot({path:SHOT+'t28-gembok.png'});
 await A.click('.dlg [data-a="x"]');await W(A,300);
 // PIN cadangan (tanpa sinyal / tanpa akun): PIN admin di HP ini tetap membuka mode admin
 await A.evaluate(()=>localStorage.setItem('dxo_pin',''));const ph=require('crypto').createHash('sha256').update('dxo|1234').digest('hex');await A.evaluate(h=>localStorage.setItem('dxo_pin',h),ph);
 await A.evaluate(()=>window.DX.lockTap());await W(A,300);T(!!(await A.$('.dlg [data-a="pin"]')),'gembok juga menawarkan "Pakai PIN (cadangan)"');
 await A.click('.dlg [data-a="pin"]');await A.waitForSelector('#pinIn');await A.fill('#pinIn','1234');await A.click('.dlg [data-ok]');await W(A,800);
 T(!(await locked(A)),'PIN admin cadangan membuka mode admin tanpa akun Google');
 await A.evaluate(()=>window.DX.lockTap());await W(A,500);T(await locked(A),'kunci lagi → kembali mengikuti akun Google (mode lihat)');
 await A.evaluate(()=>window.DX.lockTap());await W(A,300);await A.click('.dlg [data-a="in"]');await login(A,'super@gmail.com');await A.evaluate(()=>window.__dxo.render());await W(A);
 T(!(await locked(A)),'masuk lagi → hak Super Admin kembali');
 await A.evaluate(()=>window.DX.go('audit'));await W(A,1500);const au=await A.textContent('main, body');
 T(/super@gmail\.com/.test(au)&&/Tim Panitia/.test(au),'Riwayat aktivitas mencatat akun Google & perubahan Tim Panitia');
 if(SHOT)await A.screenshot({path:SHOT+'t28-riwayat.png'});
 T(errs.length===0,'tanpa error JS',errs);
 console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();})();
