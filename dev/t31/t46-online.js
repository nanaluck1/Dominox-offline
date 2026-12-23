// T31: login Google pintu utama, tanpa PIN, status online. F = halaman dengan API_URL lokal (wrangler dev --var TEST_GOOGLE:1)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'i31.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'',u=Date.now().toString(36);let n=0,ok=0;
const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,300)));};
const W=(p,ms)=>p.waitForTimeout(ms||300),D=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db;return (new Function('D','db',s))(D,db);},s);
const pill=p=>p.textContent('#onPill'),locked=p=>p.evaluate(()=>document.body.classList.contains('locked'));
const TOUR=(id,nm)=>"db.tours.unshift({id:'"+id+"',name:'"+nm+"',format:'league',cycle:'1',pts:'3-1-0',tables:2,parts:[1,2,3,4].map(i=>({id:'P'+i,name:'Pasangan '+i,group:'A'})),matches:[],ko:null});db.cur='"+id+"';D.genSchedule(db.tours[0]);db.tours[0].matches.forEach((m,i)=>m.id='"+id+"M'+i);D.save();D.render();";
const until=async(p,f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await W(p,200);}return false;};
(async()=>{const b=await chromium.launch(),errs=[];
 const mk=async(init)=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2});await c.addInitScript(()=>localStorage.setItem('dxo_g_uji','1'));if(init)await c.addInitScript(init);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await W(p,500);return p;};
 const login=async(p,e)=>{await p.waitForSelector('#gU');await p.fill('#gU',e);await p.click('.dlg [data-y]');await W(p,1500);};
 // HP lama yang memakai PIN
 const A=await mk(()=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('dxo_pin','abc');localStorage.setItem('dxo_ops','[{"id":"o","name":"Budi"}]');}});
 T(await A.evaluate(()=>!localStorage.getItem('dxo_pin')&&!localStorage.getItem('dxo_ops'))&&!(await locked(A)),'HP lama ber-PIN: PIN dihapus, tidak terkunci');
 await D(A,TOUR('T1','Piala Uji'));await W(A);
 T(/BELUM LOGIN/.test(await pill(A))&&/hanya tersimpan di HP ini/.test(await A.textContent('#onMsg')),'belum login: status & ajakan masuk terlihat di Beranda',await pill(A));
 if(SHOT)await A.screenshot({path:SHOT+'t31-belum.png'});
 T(await A.evaluate(()=>window.DX.sendZone&&1)&&await D(A,"return !db.tours[0].sync"),'tanpa login tidak ada ruang online terbuka');
 await A.click('#onMsg button');await login(A,'bos'+u+'@gmail.com');
 T(await until(A,async()=>(await pill(A))==='TERSINKRON'),'setelah login → TERSINKRON',await pill(A));await W(A,300);
 T((await A.textContent('#lockBtn')).trim()==='B'&&!(await A.isVisible('#onMsg')),'ikon akun tampil, ajakan hilang');
 if(SHOT)await A.screenshot({path:SHOT+'t31-sinkron.png'});
 const room=await D(A,"return db.tours[0].sync.room");
 T(await A.evaluate(r=>JSON.parse(localStorage.getItem('dxo_gr_'+r)).role,room)==='owner','pembuat otomatis Super Admin');
 // kode saja tidak cukup
 const B=await mk();await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',room);await B.click('.dlg [data-s]');await W(B,1200);
 T(!!(await B.$('#gU'))&&await D(B,"return db.tours.length")===0,'kode gabung tanpa login: tidak bisa melihat data');
 await login(B,'asing'+u+'@gmail.com');await W(B,1200);T(/Ajukan akses/.test(await B.textContent('body'))&&await D(B,"return db.tours.length")===0,'akun asing + kode: hanya bisa mengajukan akses');
 // halaman Lainnya bersih dari PIN/operator
 let tx='';for(const l of ['bagikan','data','atur']){await A.evaluate(()=>window.DX.go('lain'));await A.click('[data-ls="'+l+'"]');await W(A,200);tx+=await A.innerText('body');if(l==='data'){const v=await A.innerText('#view');T(/Cadangan manual/.test(v)&&/Sinkron online/.test(v)&&!/Terima dari file|Backup semua/.test(v),'Data & backup: kirim/terima & backup file terlipat saat sudah online');if(SHOT)await A.screenshot({path:SHOT+'t31-data.png',fullPage:true});await A.click('.mansec>summary');await W(A,200);await A.evaluate(()=>window.__dxo.render());await W(A,200);T(await A.isVisible('text=Terima dari file')&&await A.isVisible('text=Backup semua'),'lipatan bisa dibuka dan tetap terbuka');}if(l==='atur'&&SHOT)await A.screenshot({path:SHOT+'t31-atur.png',fullPage:true});}
 T(!/\bPIN\b|OFFLINE|tanpa server|tanpa login|DominoX Offline|Kelola operator/.test(tx)&&/Kebijakan Privasi/.test(tx)&&/created by Nana/.test(tx),'menu Lainnya: tanpa PIN/teks offline, Tentang baru',(tx.match(/.{30}(\bPIN\b|OFFLINE|DominoX Offline).{30}/)||[])[0]);
 await A.evaluate(()=>window.DX.go('tim'));await W(A,800);const tm=await A.textContent('#view');T(/Tambah anggota/.test(tm)&&!/Nonaktifkan/.test(tm),'Tim Panitia siap dipakai, tidak bisa dibuka untuk umum');
 await A.evaluate(()=>window.DX.go('audit'));await W(A,600);T(/bos/.test(await A.textContent('#view')),'Riwayat mencatat nama akun');
 // tanpa sinyal: peran tetap berlaku setelah aplikasi dibuka ulang
 await A.route('http://127.0.0.1:8787/**',r=>r.abort());await A.evaluate(()=>window.DX.go('home'));await A.reload();await W(A,600);T(!(await locked(A)),'tanpa server: dibuka ulang tetap Super Admin (tidak perlu PIN)');
 await A.context().setOffline(true);await D(A,"var m=db.tours[0].matches[0];m.st='done';m.sa=21;m.sb=3;m.at=Date.now();D.save();");await W(A,300);T(await until(A,async()=>/SINYAL/.test(await pill(A)))&&await D(A,"return db.tours[0].matches[0].sa")===21,'tanpa sinyal: skor tersimpan, status menunggu',await pill(A));
 if(SHOT)await A.screenshot({path:SHOT+'t31-offline.png'});
 await A.unroute('http://127.0.0.1:8787/**');await A.context().setOffline(false);T(await until(A,async()=>(await pill(A))==='TERSINKRON',15000),'sinyal kembali → TERSINKRON',await pill(A));
 // keluar akun
 A.evaluate(()=>window.DX.gOut());await A.waitForSelector('.dlg [data-y]');await A.click('.dlg [data-y]');await W(A,700);T(await locked(A)&&/PERLU LOGIN/.test(await pill(A)),'keluar akun → mode lihat',await pill(A));
 await A.evaluate(()=>window.DX.newTour());T(!!(await A.$('#nN')),'mode lihat di satu turnamen tidak menghalangi membuat turnamen sendiri');
 await A.fill('#nN','Baru');await A.click('.dlg [data-s]');await W(A,500);T(await D(A,"return db.tours.length")===2&&!(await locked(A)),'turnamen baru terbuka normal');
 // wasit membuat turnamen sendiri
 const C=await mk();await C.evaluate(()=>window.DX.gLogin());await login(C,'sendiri'+u+'@gmail.com');await C.evaluate(()=>window.DX.newTour());await C.fill('#nN','Punya C');await C.click('.dlg [data-s]');T(await until(C,async()=>(await pill(C))==='TERSINKRON'),'turnamen baru saat login langsung online',await pill(C));
 T(errs.length===0,'tanpa error JS',errs);console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})();
