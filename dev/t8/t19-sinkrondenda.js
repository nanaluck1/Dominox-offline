// Uji patch T8: sinkron pelanggaran & denda per catatan (online 2 HP + Terima file + izin operator).
// Jalankan dari folder dev/t8 dengan server statis di 127.0.0.1:8765 (root repo): node t19-sinkrondenda.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FS=require('./fakesync.js');const crypto=require('crypto');
const FILE=process.env.F||'index-t8-sinkrondenda.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const sync=async(...ps)=>{for(let r=0;r<2;r++)for(const p of ps){await p.evaluate(()=>window.DX.syNow());await p.waitForTimeout(900);}};
const ids=async p=>(await get(p,"return (t.viol||[]).map(v=>v.id+':'+(v.tot||0)).sort().join(',')"));
const DN=(id,mid,side,tot,at)=>"{id:'"+id+"',set:'',sanksi:'denda',at:"+at+",pid:'"+(side==='a'?'P1':'P2')+"',mid:'"+mid+"',side:'"+side+"',vt:'d2',kind:'Salah giliran',cat:'Permainan',scope:'ind',pts:1,n:"+tot+",tot:"+tot+",pl:'',plN:'',note:''}";
// hapus lewat jalur aplikasi (sama dengan tombol Hapus): tinggalkan penanda hapus bila fitur T8 ada
// (sama dengan vmTomb di aplikasi; jalur tombol Hapus yang sebenarnya diuji di bagian operator)
const DEL=id=>"var v=(t.viol||[]).find(x=>x.id==='"+id+"');(t.violDel=t.violDel||{})['"+id+"']={at:Date.now(),s:v.sanksi||''};t.viol=t.viol.filter(x=>x.id!=='"+id+"');";
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const srv=FS();const errs=[];
 const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});await c.route('**/rest/v1/rpc/*',srv.h);await c.route('**/realtime/**',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+FILE);await p.waitForTimeout(400);return p;};
 const A=await mk(),B=await mk();
 await act(A,"db.tours.unshift({id:'TZ',name:'Uji Sinkron Denda',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,zones:2,hereOn:true,parts:[],matches:[],ko:null});db.cur='TZ';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});t.zg={A:0,B:1};D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);t.viol=["+DN('V0','M0','a',1,1000)+"];");
 await A.evaluate(()=>window.DX.sendZone(0));await W(A,1200);const room=await get(A,"return t.sync&&t.sync.room");
 ok('HP A membuat ruang sinkron',!!room,room);
 await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',room);await B.click('.dlg [data-s]');await W(B,1000);if(await B.$('.dlg [data-z=""]')){await B.click('.dlg [data-z=""]');await W(B,1200);}
 await sync(A,B);ok('HP B menerima turnamen + catatan awal',(await ids(B))==='V0:1',await ids(B));
 // 1. dua HP mencatat denda bersamaan (sebelum saling sinkron)
 await act(A,"t.viol.push("+DN('VA','M0','a',2,Date.now())+");");await act(B,"t.viol.push("+DN('VB','M1','b',3,Date.now())+");");
 await sync(A,B);const a1=await ids(A),b1=await ids(B);
 ok('1. Catat bersamaan di 2 HP: tidak ada yang hilang (A)',a1==='V0:1,VA:2,VB:3',a1);ok('1. Catat bersamaan di 2 HP: tidak ada yang hilang (B)',b1===a1,b1);
 // 2. koreksi di A terkirim ke B
 await act(A,"var v=t.viol.find(x=>x.id==='VB');v.n=5;v.tot=5;v.ed=Date.now();");await sync(A,B);
 ok('2. Koreksi denda di HP A terkirim ke HP B',(await ids(B))==='V0:1,VA:2,VB:5',await ids(B));
 // 3. hapus di B terkirim ke A, dan tidak hidup lagi
 await act(B,DEL('VA'));await sync(A,B);
 ok('3. Hapus denda di HP B terkirim ke HP A',(await ids(A))==='V0:1,VB:5',await ids(A));
 ok('3. Penanda hapus tersimpan di kedua HP',await get(A,"return !!(t.violDel&&t.violDel.VA&&t.violDel.VA.s==='denda')")&&await get(B,"return !!(t.violDel&&t.violDel.VA)"));
 // 4. hapus di A sementara B mencatat baru bersamaan
 await act(A,DEL('V0'));await act(B,"t.viol.push("+DN('VC','M2','a',1,Date.now())+");");await sync(A,B);
 ok('4. Hapus di A + catat baru di B bersamaan: keduanya berlaku',(await ids(A))==='VB:5,VC:1'&&(await ids(B))==='VB:5,VC:1',[await ids(A),await ids(B)]);
 // 5. koreksi bersamaan: yang paling baru menang
 await act(A,"var v=t.viol.find(x=>x.id==='VC');v.n=2;v.tot=2;v.ed=Date.now();");await W(A,30);await act(B,"var v=t.viol.find(x=>x.id==='VC');v.n=4;v.tot=4;v.ed=Date.now();");await sync(A,B);
 ok('5. Koreksi bersamaan: koreksi terbaru dipakai di kedua HP',(await ids(A))==='VB:5,VC:4'&&(await ids(B))==='VB:5,VC:4',[await ids(A),await ids(B)]);
 // 6. pelanggaran non-denda ikut aturan yang sama
 await act(A,"t.viol.push({id:'VW',pid:'P3',mid:'M3',set:'',kind:'Terlambat',sanksi:'peringatan',at:Date.now()});");await sync(A,B);
 ok('6. Pelanggaran biasa tersinkron',/VW/.test(await ids(B)));
 await act(B,DEL('VW'));await sync(A,B);ok('6. Hapus pelanggaran biasa terkirim',!/VW/.test(await ids(A)),await ids(A));
 // 7. data lain di pengaturan turnamen tetap tersinkron
 await act(A,"t.name='Uji Sinkron Denda 2';");await sync(A,B);ok('7. Perubahan pengaturan lain (nama) tetap tersinkron',(await get(B,"return t.name"))==='Uji Sinkron Denda 2');
 // 8. tidak terus-menerus mengirim ulang
 await sync(A,B);const n0=srv.log.length;await sync(A,B);ok('8. Setelah sama, tidak ada kiriman berulang',srv.log.length===n0,srv.log.length-n0);
 ok('Tidak ada error JS (sinkron)',errs.length===0,errs);
 // ================= TERIMA FILE (gabung) =================
 const r9=await get(A,`const L={parts:[],matches:[],viol:[${DN('F1','M0','a',1,1000)},${DN('F2','M0','b',2,1000)},${DN('F3','M1','a',3,1000)}]};
  const Rr=JSON.parse(JSON.stringify(L));Rr.viol=Rr.viol.filter(v=>v.id!=='F1');Rr.violDel={F1:{at:5000,s:'denda'}};Rr.viol.find(v=>v.id==='F2').tot=7;Rr.viol.find(v=>v.id==='F2').ed=6000;Rr.viol.push(${DN('F4','M2','b',1,7000)});
  L.viol.find(v=>v.id==='F3').tot=9;L.viol.find(v=>v.id==='F3').ed=8000;
  window.DX.__merge(L,Rr);return L.viol.map(v=>v.id+':'+v.tot).sort().join(',')+'|'+Object.keys(L.violDel||{}).join(',');`).catch(e=>'ERR '+e.message);
 ok('9. Terima file: hapus, koreksi terbaru & catatan baru ikut tergabung',r9==='F2:7,F3:9,F4:1|F1',r9);
 const r10=await get(A,`const L={parts:[],matches:[],viol:[${DN('G1','M0','a',1,1000)}]};const Rr={parts:[],matches:[]};window.DX.__merge(L,Rr);return L.viol.length+'|'+JSON.stringify(L.violDel||null);`).catch(e=>'ERR '+e.message);
 ok('10. Terima file dari versi lama (tanpa penanda hapus): catatan lokal tetap',r10==='1|null',r10);
 const r11=await get(A,`const L={parts:[],matches:[],viol:[],violDel:{H1:{at:5000,s:'denda'}}};const Rr={parts:[],matches:[],viol:[${DN('H1','M0','a',1,1000)}]};window.DX.__merge(L,Rr);return L.viol.length;`).catch(e=>'ERR '+e.message);
 ok('11. Catatan yang sudah dihapus tidak hidup lagi dari file lama',r11===0,r11);
 await A.context().close();await B.context().close();
 // ================= OPERATOR menghapus denda (izin & Riwayat) =================
 const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE+FILE);await W(p,500);
 await act(p,"db.tours.unshift({id:'T1',name:'Uji Op',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);t.matches.forEach((m,i)=>m.id='M'+i);t.viol=["+DN('Q1','M0','a',1,1000)+"];");
 const h=crypto.createHash('sha256').update('dxo|1234').digest('hex');await p.evaluate(h=>localStorage.setItem('dxo_pin',h),h);await p.reload();await W(p,500);
 await p.click('#lockBtn');await W(p,200);if(await p.$('.dlg [data-who]'))await p.click('.dlg [data-who=""]');await W(p,200);await p.fill('#pinIn','1234');await p.click('.dlg [data-ok]');await W(p,700);
 await p.evaluate(()=>window.DX.go('ops'));await W(p,200);await p.click('#opAdd');await W(p,200);await p.fill('#opN','Budi');await p.selectOption('#opR','skor');await p.fill('#opT','');await p.fill('#opP','5555');await p.click('.dlg [data-s]');await W(p,700);
 await p.click('#lockBtn');await W(p,200);if(await p.$('.dlg [data-a="out"]')){await p.click('.dlg [data-a="out"]');await W(p,300);}
 await p.click('#lockBtn');await W(p,200);await p.click('.dlg button:has-text("Budi")');await W(p,200);await p.fill('#pinIn','5555');await p.click('.dlg [data-ok]');await W(p,800);
 await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const s=await p.$('[data-sk="partai"]');if(s){await s.click();await W(p,200);}
 await p.click('.match[data-mid="M0"] [data-calc]');await W(p,250);await p.click('[data-dn="del"][data-v="Q1"]');await W(p);await p.click('.dlg [data-y]');await W(p,400);
 ok('12. Operator skor dapat menghapus denda (tidak ditolak izin)',(await get(p,"return (t.viol||[]).length"))===0&&await get(p,"return !!(t.violDel&&t.violDel.Q1)"),await get(p,"return [(t.viol||[]).length,t.violDel]"));
 ok('Tidak ada error JS (operator)',p.errs.length===0,p.errs);await c.close();
 await b.close();const f=R.filter(r=>!r.ok).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
