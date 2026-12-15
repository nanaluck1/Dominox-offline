const { chromium } = require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');const FS=require('./fakesync.js');
const FILE=process.env.F||'index-t5a-komunitas.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const raw=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('dominox_offline_v1')));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const ctx=await b.newContext({serviceWorkers:'block',acceptDownloads:true,viewport:{width:360,height:780},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 // data lama (versi 2.37) dengan 2 turnamen dan 1 musim
 await p.goto(BASE+'index-baseline.html');await p.waitForTimeout(300);
 const old={v:1,cur:'T1',seasons:[{id:'S1',name:'Musim 1',tours:['T1','T2'],pts:{}}],tours:[{id:'T1',name:'Cup RW 05',org:'PCC Depok',format:'league',parts:[{id:'P1',name:'A'},{id:'P2',name:'B'}],matches:[]},{id:'T2',name:'Cup RW 06',org:'PCC Depok',format:'league',parts:[],matches:[]}]};
 await p.evaluate(d=>localStorage.setItem('dominox_offline_v1',JSON.stringify(d)),old);
 await p.goto(BASE+FILE);await p.waitForTimeout(600);
 let d=await raw(p);ok('Migrasi: data lama masuk satu komunitas bawaan bernama dari penyelenggara',d.orgs&&d.orgs.length===1&&d.orgs[0].name==='PCC Depok'&&d.tourOrg.T1===d.orgs[0].id&&d.tourOrg.T2===d.orgs[0].id&&d.seasons[0].orgId===d.orgs[0].id,d.orgs);
 ok('Data turnamen tidak diubah oleh migrasi',JSON.stringify(d.tours)===JSON.stringify(old.tours));
 const oid=d.orgs[0].id;await p.reload();await p.waitForTimeout(400);d=await raw(p);ok('ID komunitas tetap setelah dibuka ulang',d.orgs.length===1&&d.orgs[0].id===oid);
 await p.waitForTimeout(300);const L0=await p.evaluate(()=>window.__dxo.audit.all());ok('Migrasi tercatat di Riwayat',L0.some(e=>e.type==='komunitas'&&/Data lama/.test(e.note)));
 // kartu & komunitas baru
 await p.click('#nav button[data-v="lain"]');await p.waitForTimeout(200);await p.click('[data-ls="atur"]');await p.waitForTimeout(300);
 ok('Kartu Komunitas tampil di Pengaturan',/Komunitas/.test(await p.textContent('#view'))&&/PCC Depok/.test(await p.textContent('#view')));
 await p.screenshot({path:'/home/claude/patch/test/t5a-komunitas.png'});
 await p.evaluate(()=>window.DX.orgNew());await p.waitForTimeout(200);await p.fill('#ogN','Komunitas Bogor');await p.fill('#ogS','KB');await p.fill('#ogC','Bogor');await p.click('.dlg [data-s]');await p.waitForTimeout(500);
 d=await raw(p);const kb=d.orgs.find(o=>o.name==='Komunitas Bogor');ok('Komunitas baru dibuat dan langsung aktif',kb&&d.orgCur===kb.id&&d.cur===null,{orgCur:d.orgCur,cur:d.cur});
 await p.click('#nav button[data-v="lain"]');await p.waitForTimeout(200);await p.click('[data-ls="bagikan"]').catch(()=>{});await p.waitForTimeout(200);
 const lst=await p.evaluate(()=>{const v=document.getElementById('view').textContent;return v;});ok('Daftar turnamen komunitas baru kosong',!/Cup RW 05/.test(lst));
 await act(p,"db.tours.unshift({id:'T3',name:'Bogor Open',format:'league',parts:[],matches:[]});db.cur='T3';");
 d=await raw(p);ok('Turnamen baru masuk komunitas aktif',d.tourOrg.T3===kb.id);
 await p.evaluate(()=>window.DX.go('rekap'));await p.waitForTimeout(300);ok('Rekap: musim komunitas lain tidak tampil',!/Musim 1/.test(await p.textContent('#view')));
 // pindah kembali
 await p.click('#nav button[data-v="lain"]');await p.waitForTimeout(200);await p.click('[data-ls="atur"]');await p.waitForTimeout(300);await p.click('[data-orgpick]');await p.waitForTimeout(500);
 d=await raw(p);ok('Pindah komunitas: turnamen aktif ikut berganti',d.orgCur===oid&&(d.cur==='T1'||d.cur==='T2'),{cur:d.cur});
 await p.evaluate(()=>window.DX.go('rekap'));await p.waitForTimeout(300);ok('Rekap komunitas asal menampilkan musimnya',/Musim 1/.test(await p.textContent('#view')));
 // hapus komunitas yang masih punya turnamen ditolak
 await p.evaluate(()=>{window.__dxo.db.orgCur=window.__dxo.db.orgs.find(o=>o.name==='Komunitas Bogor').id;});await p.evaluate(()=>window.DX.orgEdit());await p.waitForTimeout(200);await p.click('.dlg [data-del]');await p.waitForTimeout(300);
 ok('Hapus komunitas yang masih punya turnamen ditolak',/masih punya 1 turnamen/.test(await p.textContent('#toast'))&&(await raw(p)).orgs.length===2);
 await p.evaluate(()=>{window.__dxo.db.orgCur=window.__dxo.db.orgs[0].id;window.__dxo.save();});
 // backup → restore ganti semua di HP kosong
 await p.evaluate(()=>window.DX.go('lain'));await p.waitForTimeout(200);
 const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>window.DX.backup())]);await dl.saveAs('/tmp/bk5.json');const bk=JSON.parse(fs.readFileSync('/tmp/bk5.json','utf8'));
 ok('Backup berisi semua komunitas',bk.db.orgs.length===2&&bk.db.tourOrg.T3);
 const c2=await b.newContext({serviceWorkers:'block'});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(BASE+FILE);await q.waitForTimeout(300);
 await q.click('#nav button[data-v="lain"]');await q.waitForTimeout(200);await q.click('[data-ls="data"]');await q.waitForTimeout(300);await q.evaluate(()=>window.DX.restorePick());await q.setInputFiles('#rFile','/tmp/bk5.json');await q.waitForTimeout(500);await q.click('.dlg [data-m="replace"]');await q.waitForTimeout(900);
 const d2=await raw(q);ok('Restore di HP lain: komunitas & pembagian turnamen utuh',d2.orgs.length===2&&d2.tourOrg.T3===kb.id&&d2.tourOrg.T1===oid,{orgs:d2.orgs.map(o=>o.name)});
 // backup versi lama (tanpa komunitas) digabung → masuk komunitas aktif
 const oldb={app:'dominox-offline',v:1,at:'2026-12-01T00:00:00Z',db:{tours:[{id:'T9',name:'Lama',format:'league',parts:[],matches:[]}]}};fs.writeFileSync('/tmp/oldb.json',JSON.stringify(oldb));
 await q.evaluate(()=>window.DX.restorePick());await q.setInputFiles('#rFile','/tmp/oldb.json');await q.waitForTimeout(500);await q.click('.dlg [data-m="merge"]');await q.waitForTimeout(900);
 const d3=await raw(q);ok('Backup lama digabung: masuk komunitas aktif',d3.tourOrg.T9===d3.orgCur);
 // sinkron: komunitas tidak ikut terkirim
 const srv=FS();const mk=async()=>{const c=await b.newContext({serviceWorkers:'block'});await c.route('**/rest/v1/rpc/*',srv.h);await c.route('**/realtime/**',r=>r.abort());const pg=await c.newPage();pg.on('pageerror',e=>errs.push(e.message));await pg.goto(BASE+FILE);await pg.waitForTimeout(400);return pg;};
 const A=await mk(),B=await mk();await act(A,"db.tours.unshift({id:'TZ',name:'Zona',format:'gko',cycle:'1',groups:2,qual:2,zones:2,parts:[],matches:[],ko:null});db.cur='TZ';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'P'+i,group:i<=4?'A':'B'});t.zg={A:0,B:1};D.genSchedule(t);");
 await A.evaluate(()=>window.DX.sendZone(0));await A.waitForTimeout(1200);const code=await A.evaluate(()=>window.__dxo.db.tours[0].sync.room);
 await B.evaluate(()=>window.DX.syJoin());await B.fill('#syC',code);await B.click('.dlg [data-s]');await B.waitForTimeout(1000);await B.click('.dlg [data-z=""]');await B.waitForTimeout(1200);
 const pay=JSON.stringify(Object.values(srv.rooms)[0]);const dB=await raw(B);
 ok('Sinkron: data komunitas tidak ikut terkirim, turnamen masuk komunitas aktif di HP penerima',!/tourOrg|orgCur/.test(pay)&&dB.tourOrg.TZ===dB.orgCur);
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
