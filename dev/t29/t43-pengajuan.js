// T29: Login panitia + pengajuan akses (server lokal TEST_GOOGLE=1, login Google tiruan)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'i29.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'';let n=0,ok=0;
const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,300)));};
const W=(p,ms)=>p.waitForTimeout(ms||300);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
(async()=>{const b=await chromium.launch();const errs=[];
 const mk=async(vis)=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});await c.addInitScript(v=>{localStorage.setItem('dxo_g_uji','1');if(v)localStorage.setItem('dxo_vis_uji','1');},vis);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await W(p,600);return p;};
 const login=async(p,email)=>{await p.waitForSelector('#gU');await p.fill('#gU',email);await p.click('.dlg [data-y]');await W(p,1500);};
 // Super Admin menyiapkan turnamen + Tim Panitia
 const A=await mk(false);
 await act(A,"db.tours.unshift({id:'TP',name:'Piala Garuda',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,koSets:'1',tables:6,parts:[],matches:[],ko:null});db.cur='TP';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);");
 await A.evaluate(()=>window.DX.gClaim());await login(A,'owner@gmail.com');await A.waitForSelector('.dlg [data-y]');await A.click('.dlg [data-y]');await W(A,2500);
 const room=await get(A,"return t.sync&&t.sync.room");T(!!room,'Super Admin mengaktifkan Tim Panitia ('+room+')');
 // HP baru (pengunjung)
 const P=await mk(true);
 T(/Login panitia/.test(await P.textContent('#visAdm')),'halaman depan: tulisan kecil "Login panitia"');
 await P.click('#visAdm');await W(P);const d1=await P.textContent('.dlg');
 T(/Masuk dengan Google/.test(d1)&&/Buat \/ kelola turnamen sendiri/.test(d1),'pilihan login: Google + kelola turnamen sendiri');
 if(SHOT)await P.screenshot({path:SHOT+'t29-pilihan.png'});
 await P.click('.dlg [data-a="g"]');await login(P,'rudi@gmail.com');
 T(!!(await P.$('#pnC')),'setelah masuk Google → diminta kode turnamen');
 await P.fill('#pnC',room);await P.click('.dlg [data-y]');await W(P,1500);
 const d2=await P.textContent('.dlg');T(/Ajukan akses panitia/.test(d2)&&/Piala Garuda/.test(d2)&&/owne…@gmail.com/.test(d2),'akun belum terdaftar → formulir Ajukan akses (nama turnamen & Super Admin tersamar)',d2.slice(0,200));
 await P.fill('#pnN','Rudi Hartono');await P.selectOption('#pnR','wasit');await P.fill('#pnT','Wasit meja 3-5');
 if(SHOT)await P.screenshot({path:SHOT+'t29-ajukan.png'});
 await P.click('.dlg [data-y]');await W(P,1800);
 T(/Pengajuan terkirim/.test(await P.textContent('.dlg'))&&/Wasit/.test(await P.textContent('.dlg')),'layar menunggu persetujuan');
 if(SHOT)await P.screenshot({path:SHOT+'t29-menunggu.png'});
 // Super Admin melihat & menyetujui
 await A.evaluate(()=>window.__dxo.gRefresh());await W(A,800);
 await A.evaluate(()=>window.DX.go('tim'));await W(A,1500);const tv=await A.textContent('body');
 T(/Pengajuan/.test(tv)&&/Rudi Hartono/.test(tv)&&/Wasit meja 3-5/.test(tv),'HP Super Admin: kartu Pengajuan berisi pemohon');
 if(SHOT)await A.screenshot({path:SHOT+'t29-superadmin.png'});
 await A.selectOption('#rqR0','skor');await A.click('button[onclick="DX.rqDo(0,1)"]');await W(A,1800);
 T(/Operator Skor/.test(await A.textContent('body'))&&!(await A.$('#rqR0')),'disetujui (peran diubah ke Operator Skor) → pindah ke daftar Tim Panitia');
 // pemohon otomatis masuk (memeriksa tiap 15 detik)
 await P.waitForFunction(()=>window.__dxo.db.tours.length>0,null,{timeout:30000}).catch(()=>{});await W(P,1500);
 T((await get(P,"return t&&t.name"))==='Piala Garuda'&&!(await P.$('#vis')),'pemohon otomatis masuk aplikasi panitia setelah disetujui');
 await P.evaluate(()=>window.__dxo.gRefresh());await P.evaluate(()=>window.__dxo.render());await W(P);
 T(await P.evaluate(()=>document.body.classList.contains('opmode')),'peran Operator Skor langsung berlaku');
 // ditolak
 const Q=await mk(true);await Q.click('#visAdm');await W(Q);await Q.click('.dlg [data-a="g"]');await login(Q,'iseng@gmail.com');await Q.fill('#pnC',room);await Q.click('.dlg [data-y]');await W(Q,1500);await Q.click('.dlg [data-y]');await W(Q,1500);
 await A.evaluate(()=>window.DX.timLoad());await W(A,1500);A.once('dialog',()=>{});await A.click('button[onclick="DX.rqDo(0,0)"]');await A.waitForSelector('.dlg [data-y]');await A.click('.dlg [data-y]');await W(A,1500);
 await Q.waitForFunction(()=>/ditolak/.test(document.body.textContent),null,{timeout:30000}).catch(()=>{});
 T(/Pengajuan ditolak/.test(await Q.textContent('body'))&&(await Q.evaluate(()=>window.__dxo.db.tours.length))===0,'pengajuan ditolak → pemohon diberi tahu, tidak bisa melihat data');
 // tetap bisa kelola turnamen sendiri tanpa akun
 const S=await mk(true);await S.click('#visAdm');await W(S);await S.click('.dlg [data-a="self"]');await W(S,500);
 T(!(await S.$('#vis'))&&!(await S.$('.dlg')),'"Buat / kelola turnamen sendiri" → aplikasi panitia seperti biasa');
 // link "Login panitia" dari halaman peserta
 const k=require('fs').readFileSync(__dirname+'/../../k-t29-pengajuan.html','utf8');T(/href="\.\/\?login"[^>]*>🔑 Login panitia/.test(k),'halaman peserta: tautan kecil "Login panitia"');
 const L=await mk(false);await L.goto(BASE+FILE+'?login');await W(L,800);T(!!(await L.$('#vis'))&&/Login panitia/.test(await L.textContent('.dlg')),'?login membuka halaman depan + jendela Login panitia');
 T(errs.length===0,'tanpa error JS',errs);
 console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();})();
