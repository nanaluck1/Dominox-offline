// T30: uji sinkron otomatis akun Google di beberapa HP. BASE + F = halaman dengan API_URL lokal.
const { chromium } = require('playwright');
const FILE=process.env.F||'i30.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'',u=Date.now().toString(36);let n=0,ok=0;
const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,300)));};
const W=(p,ms)=>p.waitForTimeout(ms||300);
const D=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db;return (new Function('D','db',s))(D,db);},s);
const now=async p=>{for(let i=0;i<2;i++){await p.evaluate(()=>window.DX.syNow());await W(p,900);}};
const TOUR=(id,nm)=>"db.tours.unshift({id:'"+id+"',name:'"+nm+"',format:'league',cycle:'1',pts:'3-1-0',tables:2,parts:[1,2,3,4].map(i=>({id:'P'+i,name:'Pasangan '+i,group:'A'})),matches:[],ko:null});db.cur='"+id+"';D.genSchedule(db.tours[0]);db.tours[0].matches.forEach((m,i)=>m.id='"+id+"M'+i);";
const score=(id,i,a)=>"var m=db.tours.find(t=>t.id==='"+id+"').matches["+i+"];m.st='done';m.sa="+a+";m.sb=5;m.at=Date.now();D.save();";
const sa=(id,i)=>"var t=db.tours.find(t=>t.id==='"+id+"');return t?t.matches["+i+"].sa:null";
(async()=>{const b=await chromium.launch(),errs=[];
 const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});await c.addInitScript(()=>{localStorage.setItem('dxo_g_uji','1');});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await W(p,500);return p;};
 const login=async(p,e)=>{await p.evaluate(()=>window.DX.gLogin());await p.waitForSelector('#gU');await p.fill('#gU',e);await p.click('.dlg [data-y]');await W(p,2500);};
 const me='pemilik'+u+'@gmail.com',A=await mk(),B=await mk();
 await D(A,TOUR('T1','Turnamen Satu')+TOUR('T2','Sudah Selesai')+"db.tours[0].matches.forEach(m=>{m.st='done';m.sa=9;m.sb=1;m.at=1;});db.cur='T1';D.save();");
 await W(A,2500);T(!(await D(A,"return db.tours.some(t=>t.sync)")),'belum login → tidak ada yang diunggah');
 await login(A,me);
 T(await D(A,"return !!db.tours.find(t=>t.id==='T1').sync"),'login → turnamen berjalan otomatis tersinkron');
 T(await D(A,"return !db.tours.find(t=>t.id==='T2').sync"),'turnamen yang sudah selesai tidak diunggah');
 await login(B,me);T(await D(B,"return db.tours.length===1&&db.cur==='T1'"),'HP kedua, akun sama → turnamen muncul sendiri tanpa kode',await D(B,"return db.tours.map(t=>t.name)"));
 await D(B,score('T1',0,21));await now(B);await now(A);T(await D(A,sa('T1',0))===21,'skor dari HP kedua sampai ke HP pertama');
 // celah salinan: HP A mengirim salinan saat ada perubahan HP B yang belum ditarik
 const room=await D(A,"return db.tours.find(t=>t.id==='T1').sync.room");
 await A.route('**/rpc/dxo_p*',r=>r.abort());await D(A,score('T1',1,7));await W(A,1200);
 await D(B,score('T1',2,13));await now(B);await A.evaluate(r=>localStorage.setItem('dxo_snapcf_'+r,'99'),room);await A.unroute('**/rpc/dxo_p*');await now(A);await W(A,1500);await now(A);
 const C=await mk();await login(C,me);await now(C);
 T(await D(C,sa('T1',0))===21&&await D(C,sa('T1',1))===7&&await D(C,sa('T1',2))===13,'HP baru mendapat semua skor (salinan tidak melewatkan perubahan HP lain)',[await D(C,sa('T1',0)),await D(C,sa('T1',1)),await D(C,sa('T1',2))]);
 // turnamen baru saat login
 await D(A,TOUR('T3','Turnamen Tiga')+"D.save();");await A.evaluate(()=>window.__dxo.ac.sync());await B.evaluate(()=>window.__dxo.ac.sync());
 T(await D(B,"return db.cur==='T1'&&db.tours.some(t=>t.id==='T3')"),'turnamen baru di HP A muncul di HP B, turnamen yang sedang dibuka tidak berpindah');
 // hapus di HP → tidak muncul lagi sendiri, bisa diambil lagi
 await D(B,"db.tours=db.tours.filter(t=>t.id!=='T3');D.save();");await B.evaluate(()=>window.__dxo.ac.sync());T(await D(B,"return db.tours.length")===1,'dihapus dari HP → tidak muncul lagi sendiri');
 await B.evaluate(()=>{window.DX.go('lain');const x=[...document.querySelectorAll('[data-ls]')].find(e=>e.dataset.ls==='data');x&&x.click();});await W(B,500);
 const card=await B.evaluate(()=>{let c=document.getElementById('acCard');c=c&&c.closest('.card');return c&&c.offsetParent?c.textContent:'';});T(/menyala/.test(card)&&/Turnamen Tiga/.test(card),'kartu akun menawarkan "Ambil"',card);
 if(SHOT){const e=await B.$('.card:has(#acCard)');if(e)await e.screenshot({path:SHOT+'t30-kartu.png'});}
 const bt=await B.$('.card:has(#acCard) button:has-text("Ambil")');if(bt)await bt.click();await W(B,1500);T(await D(B,"return db.tours.some(t=>t.id==='T3')"),'tombol Ambil mengembalikannya');
 // tanpa sinyal
 await B.context().setOffline(true);await D(B,"db.cur='T1';"+score('T1',3,17));await W(B,1500);T(await D(B,sa('T1',3))===17,'tanpa sinyal tetap bisa input');
 await B.context().setOffline(false);await W(B,2500);await now(B);await now(A);T(await D(A,sa('T1',3))===17,'sinyal kembali → terkirim');
 // akun lain
 const E=await mk();await login(E,'lain'+u+'@gmail.com');T(await D(E,"return db.tours.length")===0,'akun lain tidak menerima turnamen ini');
 // anggota Tim Panitia: diaktifkan dari HP kedua akun pemilik
 await D(B,"db.cur='T1'");await B.evaluate(()=>window.__dxo.gRefresh());B.evaluate(()=>window.DX.gClaim());await B.waitForSelector('.dlg [data-y]');await B.click('.dlg [data-y]');await W(B,2000);
 await B.evaluate(async([r,e])=>{await window.DX.timEdit(-1);},[room,'']);await B.waitForSelector('#tmE');await B.fill('#tmE','lain'+u+'@gmail.com');await B.selectOption('#tmR','skor');await B.click('.dlg [data-s]');await W(B,1500);
 await E.evaluate(()=>window.__dxo.ac.sync());await W(E,800);T(await D(E,"return db.cur==='T1'")&&await E.evaluate(()=>document.body.classList.contains('opmode')),'anggota Tim Panitia: turnamen muncul sendiri dengan perannya');
 // satu turnamen ditolak server tidak menghentikan yang lain
 await A.evaluate(()=>{window.DX.acToggle();});await D(A,TOUR('T4','Tidak Diunggah')+"D.save();");await A.evaluate(()=>window.__dxo.ac.sync());T(await D(A,"return !db.tours.find(t=>t.id==='T4').sync"),'otomatis dimatikan → turnamen baru tidak diunggah');
 T(errs.length===0,'tanpa error JS',errs);console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})();
