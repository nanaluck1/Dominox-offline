const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs=require('fs');
const BASE='http://127.0.0.1:8765/';
const R=[];function ok(name,cond,info){R.push({name,ok:!!cond,info:info===undefined?'':info});console.log((cond?'PASS ':'FAIL ')+name+(info!==undefined?' — '+JSON.stringify(info).slice(0,300):''));}
async function ctxPage(browser,file,opts){const ctx=await browser.newContext(Object.assign({serviceWorkers:'block',acceptDownloads:true},opts||{}));const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::|fonts|googleapis/.test(m.text()))errs.push(m.text());});await page.goto(BASE+file);await page.waitForTimeout(500);return {ctx,page,errs};}
const log=async p=>p.evaluate(async()=>{await window.__dxo.audit.flush();return (await window.__dxo.audit.all()).sort((a,b)=>a.seq-b.seq);});
const last=async p=>{const L=await log(p);return L[L.length-1];};
// ubah data lalu save, persis seperti aksi aplikasi
const act=(p,fnSrc,arg)=>p.evaluate(([s,a])=>{const D=window.__dxo;const db=D.db;const t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t','a',s))(D,db,t,a);D.save();},[fnSrc,arg]);
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 let {ctx,page,errs}=await ctxPage(browser,(process.env.F||'index-p1a-auditcore.html'));
 ok('Aplikasi terbuka tanpa error JS',errs.length===0,errs);
 let n0=(await log(page)).length;ok('Log kosong saat awal',n0===0,n0);
 await act(page,`var tt={id:'T1',name:'Uji Cup',date:'2026-12-14',venue:'',org:'',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,created:Date.now()};db.tours.unshift(tt);db.cur='T1';`);
 let e=await last(page);ok('Turnamen dibuat tercatat 1 kali',e&&e.type==='turnamen_baru'&&(await log(page)).length===1,e&&e.note);
 await act(page,`for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'A'+i,p2:'B'+i,club:'K'+(i%3),seed:null,group:null});`);
 e=await last(page);ok('Tambah 8 peserta = 1 catatan dengan 8 perubahan',e.type==='peserta_tambah'&&e.n===8,{type:e.type,n:e.n,note:e.note});
 ok('Catatan punya field wajib',['id','at','dev','actor','type','module','ref','note','changes','h','ph','seq'].every(k=>k in e)&&'a' in e.changes[0],Object.keys(e));
 await act(page,`P=t.parts.find(x=>x.id==='P3');P.name='Pasangan Tiga';`.replace('P=','var P='));
 e=await last(page);ok('Ubah nama peserta: sebelum & sesudah',e.type==='peserta_ubah'&&e.changes[0].b.name==='Pasangan 3'&&e.changes[0].a.name==='Pasangan Tiga',e.changes[0]);
 await act(page,`t.parts=t.parts.filter(x=>x.id!=='P8');`);
 e=await last(page);ok('Hapus peserta',e.type==='peserta_hapus'&&e.changes[0].b.name==='Pasangan 8',e.note);
 await act(page,`t.parts.forEach((p,i)=>p.group=i%2?'B':'A');`);
 e=await last(page);ok('Pembagian grup',e.type==='grup_zona'&&e.n===7,{type:e.type,n:e.n});
 await act(page,`D.genSchedule(t);`);
 e=await last(page);ok('Buat jadwal = 1 catatan ringkasan',e.type==='jadwal_buat'&&e.n>0,{n:e.n,disimpan:e.changes.length,note:e.note});
 let n1=(await log(page)).length; await page.evaluate(()=>window.__dxo.save()); n1b=(await log(page)).length;
 ok('Save tanpa perubahan tidak membuat catatan',n1===n1b,[n1,n1b]);
 await act(page,`var m=t.matches[0];m.live=true;m.tb=3;m.calledAt=Date.now();m.startedAt=Date.now();`);
 e=await last(page);ok('Panggil ke meja',e.type==='panggil_meja',e.note);
 await act(page,`t.matches[0].tb=5;`);
 e=await last(page);ok('Ganti nomor meja: 3 → 5',e.type==='meja_ubah'&&e.changes[0].b.tb===3&&e.changes[0].a.tb===5,e.changes[0]);
 await act(page,`t.matches[0].timeUp=true;`);
 n1=(await log(page)).length;ok('Tanda waktu habis (otomatis) tidak dicatat',n1===n1b+2,n1-n1b);
 await act(page,`var m=t.matches[0];m.sa=101;m.sb=87;m.st='done';m.at=Date.now();m.live=false;`);
 e=await last(page);ok('Input skor',e.type==='skor_input'&&/101–87/.test(e.note),e.note);
 await act(page,`var m=t.matches[0];m.sa=99;m.at=Date.now();`);
 e=await last(page);ok('Ubah skor 101 → 99',e.type==='skor_ubah'&&e.changes[0].b.sa===101&&e.changes[0].a.sa===99,e.note);
 await act(page,`var m=t.matches[0];m.sa=null;m.sb=null;m.st='pending';m.at=null;`);
 e=await last(page);ok('Batalkan hasil',e.type==='hasil_batal',e.note);
 await act(page,`t.startTime='09:00';`);
 e=await last(page);ok('Ubah jadwal (jam mulai)',e.type==='jadwal_ubah',e.note);
 await act(page,`t.venue='GOR Depok';`);
 e=await last(page);ok('Ubah konfigurasi',e.type==='konfigurasi_ubah'&&e.ref==='venue',e.note);
 await act(page,`t.crit=['pts','diff'];`);
 e=await last(page);ok('Ubah kriteria klasemen',e.type==='klasemen_ubah',e.note);
 // Undo lewat tombol aplikasi
 let before=(await log(page)).length;
 const undoVisible=await page.isVisible('#undoBtn');
 if(undoVisible){await page.click('#undoBtn');await page.waitForTimeout(300);}
 let L=await log(page);e=L[L.length-1];
 ok('Undo tercatat dan riwayat tidak terhapus',undoVisible&&e.type==='undo'&&L.length===before+1&&e.changes.some(c=>c.ref==='crit'),{visible:undoVisible,type:e&&e.type,len:[before,L.length]});
 ok('Data benar-benar di-undo',await page.evaluate(()=>{const t=window.__dxo.db.tours[0];return t.crit===undefined;}));
 // reload: persisten
 await page.reload();await page.waitForTimeout(600);
 L=await log(page);ok('Riwayat tetap ada setelah reload',L.length===before+1,L.length);
 let v=await page.evaluate(()=>window.__dxo.audit.verify());ok('Verifikasi rantai hash OK',v.ok,v);
 ok('Hash memakai SHA-256',L.every(x=>x.alg==='sha256'));
 await act(page,`t.org='PCC';`);e=await last(page);ok('Setelah reload pencatatan tetap jalan, seq lanjut',e.seq===L.length+1,e.seq);
 // backup file
 const [dl]=await Promise.all([page.waitForEvent('download'),page.evaluate(()=>window.DX.backup())]);
 const bpath='/tmp/backup-p1a.json';await dl.saveAs(bpath);const B=JSON.parse(fs.readFileSync(bpath,'utf8'));
 ok('Backup berisi db + audit',B.db&&B.audit&&B.audit.entries.length>=L.length,{entries:B.audit&&B.audit.entries.length,kb:Math.round(fs.statSync(bpath).size/1024)});
 e=await last(page);ok('Backup tercatat',e.type==='backup',e.note);
 // manipulasi
 let det=await page.evaluate(async()=>{const d=await new Promise(r=>{const q=indexedDB.open('dominox_audit');q.onsuccess=()=>r(q.result);});
  const tx=d.transaction('log','readwrite');const s=tx.objectStore('log');const g=await new Promise(r=>{const q=s.get(5);q.onsuccess=()=>r(q.result);});g.note='DIUBAH';s.put(g);await new Promise(r=>tx.oncomplete=r);
  const v1=await window.__dxo.audit.verify();const tx2=d.transaction('log','readwrite');tx2.objectStore('log').delete(8);await new Promise(r=>tx2.oncomplete=r);const v2=await window.__dxo.audit.verify();return [v1,v2];});
 ok('Deteksi isi catatan diubah',!det[0].ok&&det[0].bad.some(b=>b.seq===5&&/isi/.test(b.why)),det[0].bad);
 ok('Deteksi catatan dihapus',!det[1].ok&&det[1].bad.some(b=>/hilang/.test(b.why)),det[1].bad);
 const dbBefore=await page.evaluate(()=>JSON.stringify(window.__dxo.db.tours));
 await ctx.close();
 // restore di perangkat baru
 ({ctx,page,errs}=await ctxPage(browser,(process.env.F||'index-p1a-auditcore.html')));
 await page.click('#nav button[data-v="lain"]');await page.waitForTimeout(300);await page.click('[data-ls="data"]');await page.waitForTimeout(300);await page.evaluate(()=>{window.DX.restorePick();});
 await page.setInputFiles('#rFile',bpath);await page.waitForSelector('[data-m="replace"]');await page.click('[data-m="replace"]');await page.waitForTimeout(800);
 const dbAfter=await page.evaluate(()=>JSON.stringify(window.__dxo.db.tours));
 ok('Restore: data identik dengan sebelum backup',dbAfter===dbBefore);
 const imp=await page.evaluate(()=>window.__dxo.audit.imported());L=await log(page);
 ok('Restore: riwayat backup diimpor terpisah',imp.length===B.audit.entries.length,imp.length);
 ok('Restore tercatat sebagai 1 catatan',L.length===1&&L[0].type==='restore',L.map(x=>x.note));
 ok('Tidak ada error JS selama restore',errs.length===0,errs);
 await ctx.close();
 // backup lama (tanpa audit) tetap bisa dipulihkan
 const old={app:'dominox-offline',v:1,at:'2026-12-01T10:00:00Z',db:B.db};fs.writeFileSync('/tmp/old.json',JSON.stringify(old));
 ({ctx,page,errs}=await ctxPage(browser,(process.env.F||'index-p1a-auditcore.html')));
 await page.click('#nav button[data-v="lain"]');await page.waitForTimeout(300);await page.click('[data-ls="data"]');await page.waitForTimeout(300);await page.evaluate(()=>{window.DX.restorePick();});await page.setInputFiles('#rFile','/tmp/old.json');await page.waitForSelector('[data-m="merge"]');await page.click('[data-m="merge"]');await page.waitForTimeout(800);
 ok('Backup format lama tetap bisa dipulihkan',await page.evaluate(()=>window.__dxo.db.tours.length===1)&&errs.length===0,errs);
 await ctx.close();
 // data localStorage lama (dari versi baseline) terbaca
 ({ctx,page,errs}=await ctxPage(browser,'index-baseline.html'));
 await page.evaluate(d=>{localStorage.setItem('dominox_offline_v1',JSON.stringify(d));},B.db);
 await page.goto(BASE+(process.env.F||'index-p1a-auditcore.html'));await page.waitForTimeout(600);
 ok('Data localStorage versi lama terbaca tanpa catatan palsu',await page.evaluate(()=>window.__dxo.db.tours[0].name==='Uji Cup')&&(await log(page)).length===0&&errs.length===0,errs);
 await ctx.close();
 // pemangkasan (build uji MAX=50, PRUNE=10)
 ({ctx,page,errs}=await ctxPage(browser,'index-p1a-prunetest.html'));
 await act(page,`db.tours.unshift({id:'T9',name:'Prune',format:'league',parts:[],matches:[]});db.cur='T9';`);
 for(let i=0;i<70;i++)await act(page,`t.venue='v${'${a}'}';`.replace('${a}',''),i).catch(()=>{});
 for(let i=0;i<70;i++)await page.evaluate(i=>{const t=window.__dxo.db.tours[0];t.venue='v'+i;window.__dxo.save();},i);
 v=await page.evaluate(()=>window.__dxo.audit.verify());
 ok('Batas penyimpanan: catatan lama dipangkas, rantai tetap valid',v.ok&&v.count<=50&&v.pruned>0,v);
 await ctx.close();
 fs.writeFileSync('/home/claude/patch/test/t1-result.json',JSON.stringify(R,null,1));
 console.log('\n'+R.filter(x=>x.ok).length+'/'+R.length+' lulus');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
