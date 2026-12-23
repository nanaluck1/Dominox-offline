const { chromium } = require('/opt/npm-tools/node_modules/playwright');const fs=require('fs'),crypto=require('crypto');
const FILE=process.env.F||'index-p4c-pemulihan.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const names=p=>p.evaluate(()=>window.__dxo.db.tours.map(t=>t.name).join(','));
const snaps=p=>p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('dominox_safe');q.onsuccess=()=>{const d=q.result;if(!d.objectStoreNames.contains('snap')){r([]);return;}const g=d.transaction('snap').objectStore('snap').getAll();g.onsuccess=()=>r(g.result.map(x=>({reason:x.reason,at:x.at,tours:x.sum.map(s=>s.name).join(',')})).sort((a,b)=>a.at-b.at));};}));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const ctx=await b.newContext({serviceWorkers:'block',acceptDownloads:true,viewport:{width:360,height:780},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await p.waitForTimeout(400);
 await act(p,"db.tours.unshift({id:'T1',name:'Turnamen Lama',format:'gko',cycle:'1',groups:2,qual:2,parts:[],matches:[],ko:null});db.cur='T1';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);");
 const goData=async()=>{await p.evaluate(()=>window.DX.go('lain'));await p.waitForTimeout(200);await p.click('[data-ls="data"]');await p.waitForTimeout(500);};
 const restore=async(file,mode)=>{await goData();await p.evaluate(()=>window.DX.restorePick());await p.setInputFiles('#rFile',file);await p.waitForTimeout(600);if(mode){const btn=await p.$('.dlg [data-m="'+mode+'"]');if(btn){await btn.click();await p.waitForTimeout(900);}}};
 // backup valid lain
 const good={app:'dominox-offline',v:1,at:'2026-12-01T10:00:00Z',db:{v:1,tours:[{id:'T9',name:'Dari Backup',format:'league',parts:[{id:'Q1',name:'Q1'},{id:'Q2',name:'Q2'}],matches:[{id:'X1',stage:'group',round:1,a:'Q1',b:'Q2',st:'pending'}]}]}};
 fs.writeFileSync('/tmp/good.json',JSON.stringify(good));
 await restore('/tmp/good.json');const dtext=await p.textContent('.dlg');ok('Dialog restore menampilkan ringkasan isi backup',/1 turnamen · 2 peserta · 1 partai/.test(dtext),dtext.slice(0,160));
 await p.click('.dlg [data-m="replace"]');await p.waitForTimeout(900);
 ok('Restore (ganti semua) berhasil',await names(p)==='Dari Backup');let S=await snaps(p);ok('Salinan pengaman dibuat sebelum restore',S.length===1&&S[0].reason==='restore'&&S[0].tours==='Turnamen Lama',S);
 await goData();await p.waitForSelector('[data-safer]');await p.screenshot({path:'/home/claude/patch/test/p4c-salinan.png'});
 await p.click('[data-safer]');await p.waitForTimeout(300);await p.click('.dlg [data-y]');await p.waitForTimeout(900);
 ok('Kembalikan salinan: data kembali seperti sebelum restore',await names(p)==='Turnamen Lama'&&await p.evaluate(()=>window.__dxo.db.tours[0].matches.length)===12);
 S=await snaps(p);ok('Kondisi sebelum dikembalikan juga disimpan',S.length===2&&S[1].reason==='kembalikan'&&S[1].tours==='Dari Backup',S);
 // file rusak
 const before=await p.evaluate(()=>JSON.stringify(window.__dxo.db));
 const badDup=JSON.parse(JSON.stringify(good));badDup.db.tours[0].matches.push({id:'X1',a:'Q1',b:'Q2'});fs.writeFileSync('/tmp/bad1.json',JSON.stringify(badDup));
 await restore('/tmp/bad1.json');let t=await p.textContent('.dlg');ok('Backup dengan partai ganda ditolak dengan penjelasan',/tidak bisa dipulihkan/.test(t)&&/ID ganda/.test(t),t.slice(0,160));await p.click('.dlg [data-c]');
 const badParts=JSON.parse(JSON.stringify(good));badParts.db.tours[0].parts='rusak';fs.writeFileSync('/tmp/bad2.json',JSON.stringify(badParts));
 await restore('/tmp/bad2.json');t=await p.textContent('.dlg');ok('Backup dengan peserta rusak ditolak',/peserta rusak/.test(t));await p.click('.dlg [data-c]');
 ok('Data HP tidak berubah dan tidak ada salinan tambahan setelah file ditolak',await p.evaluate(()=>JSON.stringify(window.__dxo.db))===before&&(await snaps(p)).length===2);
 const warnF=JSON.parse(JSON.stringify(good));warnF.db.tours[0].matches[0].b='HILANG';fs.writeFileSync('/tmp/warn.json',JSON.stringify(warnF));
 await restore('/tmp/warn.json');t=await p.textContent('.dlg');ok('Peringatan ditampilkan tapi restore tetap bisa',/merujuk peserta yang tidak ada/.test(t)&&!!(await p.$('.dlg [data-m="merge"]')),t.slice(0,200));await p.click('.dlg [data-m=""]');await p.waitForTimeout(300);
 // terima file
 const tf={app:'dominox-offline',type:'tour',v:1,tour:good.db.tours[0]};fs.writeFileSync('/tmp/tf.json',JSON.stringify(tf));
 let [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>window.DX.recvTour())]);await fc.setFiles('/tmp/tf.json');await p.waitForTimeout(900);
 console.log('dialog setelah terima:',(await p.textContent('.dlg').catch(()=>'')).slice(0,120));while(await p.$('.dlg button')){await p.click('.dlg button >> nth=-1');await p.waitForTimeout(300);}
 S=await snaps(p);ok('Terima file: salinan pengaman dibuat',S[S.length-1].reason==='terima_file'&&/Dari Backup/.test(await names(p)),S.map(x=>x.reason));
 const tfb={app:'dominox-offline',type:'tour',v:1,tour:{id:'TB',name:'Rusak',parts:null}};fs.writeFileSync('/tmp/tfb.json',JSON.stringify(tfb));
 [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>window.DX.recvTour())]);await fc.setFiles('/tmp/tfb.json');await p.waitForTimeout(700);
 ok('Terima file rusak ditolak',/tidak bisa diterima/.test(await p.textContent('.dlg'))&&!/Rusak/.test(await names(p)));await p.click('.dlg [data-c]');
 // hapus turnamen lalu kembalikan
 await p.evaluate(()=>{const D=window.__dxo;D.db.cur='T1';D.save();});await p.evaluate(()=>{window.DX.delTour();});await p.waitForTimeout(300);await p.click('.dlg [data-y]');await p.waitForTimeout(900);
 ok('Turnamen dihapus',!/Turnamen Lama/.test(await names(p)));S=await snaps(p);ok('Salinan dibuat sebelum hapus turnamen',S[S.length-1].reason==='hapus_turnamen');
 await goData();await p.waitForSelector('[data-safer]');await p.click('[data-safer]');await p.waitForTimeout(300);await p.click('.dlg [data-y]');await p.waitForTimeout(900);
 ok('Turnamen yang terhapus bisa dikembalikan',/Turnamen Lama/.test(await names(p)));
 // unduh salinan → file backup sah
 await goData();await p.waitForSelector('[data-safed]');const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-safed]')]);await d.saveAs('/tmp/sal.json');const sj=JSON.parse(fs.readFileSync('/tmp/sal.json','utf8'));
 ok('Unduh salinan menghasilkan file backup yang sah',sj.app==='dominox-offline'&&Array.isArray(sj.db.tours));
 // restore turnamen bersinkron → sinkron dimatikan
 const sy=JSON.parse(JSON.stringify(good));sy.db.tours[0].sync={room:'ROOMLAMA',at:1};fs.writeFileSync('/tmp/sy.json',JSON.stringify(sy));
 await restore('/tmp/sy.json','merge');ok('Restore turnamen bersinkron: sinkron dimatikan di HP ini',await p.evaluate(()=>localStorage.getItem('dxo_syoff_ROOMLAMA'))==='1'&&/Sinkron online/.test(await p.textContent('#toast')),await p.textContent('#toast'));
 S=await snaps(p);ok('Hanya 5 salinan terakhir disimpan (6 dibuat)',S.length===5&&S[0].reason==='kembalikan',S.map(x=>x.reason));
 // operator tidak bisa mengembalikan
 await p.evaluate(()=>{/* T31: mode lihat = peran Layar TV */const D=window.__dxo,t=D.db.tours.find(x=>x.id===D.db.cur);t.sync={room:'DXUJIUJIUJ22'};localStorage.setItem('dxo_syoff_DXUJIUJIUJ22','1');localStorage.setItem('dxo_gs',JSON.stringify({token:'0'.repeat(48),email:'uji@gmail.com',name:'Uji'}));localStorage.setItem('dxo_acoff','1');localStorage.setItem('dxo_gr_DXUJIUJIUJ22',JSON.stringify({owned:true,owner:'x@gmail.com',email:'uji@gmail.com',role:'tv'}));D.save();});await p.reload();await p.waitForTimeout(400);
 const n0=await names(p);await p.evaluate(()=>window.DX.safeRestore('x'));await p.waitForTimeout(200);ok('Mode terkunci: kembalikan salinan ditolak',await names(p)===n0);
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
