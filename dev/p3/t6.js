const { chromium } = require('/opt/npm-tools/node_modules/playwright');const fs=require('fs'),crypto=require('crypto');
const BASE='http://127.0.0.1:8765/',FILE=process.env.F||'index-p3-operator.html';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
async function pin(p,v){await p.waitForSelector('#pinIn');await p.fill('#pinIn',v);await p.click('.dlg [data-ok]');await p.waitForTimeout(700);}
async function login(p,who,v){await p.click('#lockBtn');await p.waitForTimeout(200);if(await p.$('.dlg [data-who]')){const sel=who?'.dlg button:has-text("'+who+'")':'.dlg [data-who=""]';await p.click(sel);await p.waitForTimeout(200);}await pin(p,v);}
async function logout(p){await p.click('#lockBtn');await p.waitForTimeout(200);if(await p.$('.dlg [data-a="out"]')){await p.click('.dlg [data-a="out"]');await p.waitForTimeout(300);}}
const last=async p=>{const L=await p.evaluate(()=>window.__dxo.audit.flush().then(()=>null));return null;};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780},deviceScaleFactor:2,acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await p.waitForTimeout(400);
 await act(p,"db.tours.unshift({id:'T1',name:'Uji Op',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,tables:4,autoCall:true});db.cur='T1';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);");
 await p.evaluate(()=>window.DX.callAll());
 // tanpa PIN admin: halaman operator minta PIN admin dulu
 await p.evaluate(()=>window.DX.go('ops'));await p.waitForTimeout(200);ok('Operator butuh PIN admin dulu',/Pasang PIN admin dulu/.test(await p.textContent('#view')));
 const h=crypto.createHash('sha256').update('dxo|1234').digest('hex');await p.evaluate(h=>localStorage.setItem('dxo_pin',h),h);await p.reload();await p.waitForTimeout(500);
 await login(p,null,'1234');ok('Admin masuk dengan PIN lama (kompatibel)',await p.evaluate(()=>!document.body.classList.contains('locked')));
 await p.evaluate(()=>window.DX.go('ops'));await p.waitForTimeout(200);
 const add=async(n,role,tb,pinv)=>{await p.click('#opAdd');await p.waitForTimeout(200);await p.fill('#opN',n);await p.selectOption('#opR',role);await p.fill('#opT',tb);await p.fill('#opP',pinv);await p.click('.dlg [data-s]');await p.waitForTimeout(600);};
 await add('Budi','skor','1-2','5555');await add('Sari','peserta','','6666');await add('Wawan','wasit','3','7777');
 await p.click('#opAdd');await p.waitForTimeout(200);await p.fill('#opN','Doni');await p.fill('#opP','1234');await p.click('.dlg [data-s]');await p.waitForTimeout(500);
 const ops=await p.evaluate(()=>JSON.parse(localStorage.getItem('dxo_ops')));
 ok('PIN operator sama dengan PIN admin ditolak',ops.length===3,ops.length);await p.evaluate(()=>{const c=document.querySelector('.dlg [data-c]');c&&c.click();});
 ok('3 operator tersimpan, PIN tidak berupa teks biasa',ops.length===3&&ops.every(o=>o.alg==='pbkdf2'&&o.pinH.length===64&&!JSON.stringify(o).includes('5555')),ops.map(o=>[o.name,o.role,o.tables]));
 await p.screenshot({path:'/home/claude/patch/test/p3-ops.png'});
 // Budi
 await logout(p);await p.waitForTimeout(200);await p.click('#lockBtn');await p.waitForTimeout(200);await p.click('#lockBtn').catch(()=>{});
 await p.evaluate(()=>{const c=document.querySelector('.dlg [data-c]');c&&c.click();});await p.waitForTimeout(200);
 ok('Terkunci setelah admin keluar',await p.evaluate(()=>document.body.classList.contains('locked')));
 await login(p,'Budi','5555');
 ok('Budi masuk, banner tampil',/Budi/.test(await p.textContent('#view'))&&/Operator Skor/.test(await p.textContent('#view')));
 ok('Tombol Undo disembunyikan untuk operator',!(await p.isVisible('#undoBtn')));
 const m1=await get(p,"return t.matches.find(m=>m.live&&m.tb===1).id"),m3=await get(p,"return t.matches.find(m=>m.live&&m.tb===3).id");
 await p.click('#nav button[data-v="jadwal"]');await p.waitForTimeout(300);await p.click('[data-tsc="'+m1+'"]');await p.waitForTimeout(300);await p.fill('.dlg [data-sa]','110');await p.fill('.dlg [data-sb]','90');await p.click('.dlg [data-save]');await p.waitForTimeout(700);
 ok('Budi isi skor meja 1 (tugasnya) lewat dialog skor: tersimpan',await get(p,"return t.matches.find(m=>m.id==='"+m1+"').st")==='done');
 await p.click('[data-tsc="'+m3+'"]');await p.waitForTimeout(300);await p.fill('.dlg [data-sa]','100');await p.fill('.dlg [data-sb]','10');await p.click('.dlg [data-save]');await p.waitForTimeout(700);
 const t3=await get(p,"return t.matches.find(m=>m.id==='"+m3+"')");const tx=await p.textContent('#toast');
 ok('Budi isi skor meja 3 (bukan tugasnya): DITOLAK, data tetap',t3.st==='pending'&&t3.sa==null&&/Tidak disimpan/.test(tx),{st:t3.st,tx});
 await p.evaluate(()=>{const c=document.querySelector('.dlg [data-c]');c&&c.click();});
 await act(p,"t.parts[0].name='Ganti Nama';");ok('Budi ubah peserta: ditolak',await get(p,"return t.parts[0].name")==='Pasangan 1');
 await act(p,"t.venue='X';");ok('Budi ubah konfigurasi: ditolak',await get(p,"return t.venue")!=='X');
 await p.evaluate(()=>window.DX.makeSched());await p.waitForTimeout(200);ok('Budi buat ulang jadwal (aksi tombol): ditolak',/tidak berwenang/.test(await p.textContent('#toast')));
 await p.evaluate(()=>window.DX.go('audit'));await p.waitForTimeout(200);ok('Budi buka Riwayat: ditolak',/hanya untuk admin/.test(await p.textContent('#view')));
 await p.evaluate(()=>window.DX.go('ops'));await p.waitForTimeout(200);ok('Budi buka Operator: ditolak',/Hanya admin utama/.test(await p.textContent('#view')));
 ok('Budi akses konsol riwayat: ditolak',await p.evaluate(()=>window.__dxo.audit.all().then(()=>'buka',e=>e.message))==='terkunci');
 await p.evaluate(()=>window.DX.backup());await p.waitForTimeout(200);ok('Budi backup/restore: ditolak',/tidak berwenang/.test(await p.textContent('#toast')));
 // ganti PIN sendiri
 await p.click('#lockBtn');await p.waitForTimeout(200);await p.click('.dlg [data-a="pin"]');await pin(p,'5555');await pin(p,'5656');await pin(p,'5656');ok('Budi ganti PIN sendiri',/PIN diganti/.test(await p.textContent('#toast')),await p.textContent('#toast'));
 await logout(p);await login(p,'Budi','5555');ok('PIN lama Budi tidak berlaku lagi',await p.evaluate(()=>document.body.classList.contains('locked')));
 await login(p,'Budi','5656');ok('Budi masuk dengan PIN baru',/Budi/.test(await p.textContent('#view')));await logout(p);
 // Sari
 await login(p,'Sari','6666');
 await act(p,"t.parts.push({id:'P9',name:'Pasangan 9',group:null});");ok('Sari tambah peserta: boleh',await get(p,"return t.parts.length")===9);
 await act(p,"var x=t.parts.find(p=>p.id==='P2');x.paid=true;x.paidAt=Date.now();x.here=true;x.hereAt=Date.now();");ok('Sari check-in & bayar: boleh',await get(p,"return t.parts.find(p=>p.id==='P2').paid")===true);
 await act(p,"t.parts=t.parts.filter(p=>p.id!=='P9');");ok('Sari hapus peserta: ditolak',await get(p,"return t.parts.length")===9);
 await act(p,"var m=t.matches.find(m=>m.st==='done');m.sa=1;");ok('Sari ubah hasil pertandingan: ditolak',await get(p,"return t.matches.find(m=>m.st==='done').sa")!==1);
 await logout(p);
 // Wawan wasit meja 3
 await login(p,'Wawan','7777');
 await act(p,"var m=t.matches.find(m=>m.live&&m.tb===3);m.sa=120;m.sb=100;m.st='done';m.at=Date.now();m.live=false;");ok('Wasit lapor hasil meja 3: boleh',await get(p,"return t.matches.find(m=>m.id==='"+m3+"').st")==='done');
 await act(p,"var m=t.matches.find(m=>m.id==='"+m3+"');m.sa=50;");ok('Wasit koreksi skor: ditolak',await get(p,"return t.matches.find(m=>m.id==='"+m3+"').sa")===120);
 await logout(p);
 // salah PIN 5x
 for(let i=0;i<5;i++)await login(p,'Wawan','0000');await p.click('#lockBtn');await p.waitForTimeout(200);await p.click('.dlg button:has-text("Wawan")');await p.waitForTimeout(300);ok('Pesan tunggu muncul',/Tunggu/.test(await p.textContent('#toast')),await p.textContent('#toast'));ok('Salah PIN 5× → dikunci 30 detik',await p.evaluate(()=>document.body.classList.contains('locked')));
 // admin: nonaktifkan Sari, cek riwayat
 await p.evaluate(()=>{window.__dxoOPSreset=1;});await p.waitForTimeout(100);
 await p.evaluate(()=>{});
 const loginAdminDirect=async()=>{await p.evaluate(()=>{});};
 await p.waitForTimeout(30500);await login(p,null,'1234');
 await p.evaluate(()=>window.DX.go('ops'));await p.waitForTimeout(200);const sid=await p.evaluate(()=>JSON.parse(localStorage.getItem('dxo_ops')).find(o=>o.name==='Sari').id);
 await p.click('[data-ope="'+sid+'"]');await p.waitForTimeout(200);await p.uncheck('#opA');await p.click('.dlg [data-s]');await p.waitForTimeout(400);
 await logout(p);await p.click('#lockBtn');await p.waitForTimeout(200);const names=await p.$$eval('.dlg [data-who]',x=>x.map(y=>y.textContent));
 ok('Operator nonaktif tidak bisa dipilih',!names.some(n=>/Sari/.test(n))&&names.some(n=>/Budi/.test(n)),names);await p.click('.dlg [data-who=""]');await pin(p,'1234');
 const L=await p.evaluate(()=>window.__dxo.audit.all());const by=n=>L.filter(e=>e.actor&&e.actor.name===n).map(e=>e.type);
 ok('Riwayat mencatat nama operator',by('Budi').includes('skor_input')&&by('Sari').includes('peserta_tambah')&&by('Wawan').includes('skor_input'),{Budi:by('Budi'),Sari:by('Sari'),Wawan:by('Wawan')});
 ok('Penolakan tidak tercatat sebagai perubahan',!L.some(e=>e.actor&&e.actor.name==='Budi'&&e.type==='peserta_ubah'));
 // backup tidak membawa operator
 const [d]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>window.DX.backup())]);await d.saveAs('/tmp/b3.json');const bj=fs.readFileSync('/tmp/b3.json','utf8');
 ok('Backup tidak membawa data/PIN operator',!/pinH|dxo_ops|"salt"/.test(bj));
 await p.reload();await p.waitForTimeout(400);ok('Reload kembali terkunci',await p.evaluate(()=>document.body.classList.contains('locked')));
 await p.screenshot({path:'/home/claude/patch/test/p3-lock.png'});
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
