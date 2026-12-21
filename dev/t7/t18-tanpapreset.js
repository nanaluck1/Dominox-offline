// Uji patch T7: fitur Preset Aturan dihapus, pengaturan format lain tetap jalan, data lama utuh.
// Jalankan dari folder dev/t7 dengan server statis di 127.0.0.1:8765 (root repo): node t18-tanpapreset.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t7-tanpapreset.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||200);
const raw=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('dominox_offline_v1')));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const reqs=[];p.on('request',q=>{const u=q.url();if(!u.startsWith(BASE)&&!/^(data|blob):/.test(u)&&!/fonts\.(googleapis|gstatic)/.test(u))reqs.push(u);});
 // data lama: turnamen yang dulu memakai preset ORADO + isi preset tersimpan di HP
 const T={id:'T1',name:'Cup Lama',format:'gko',cycle:'2s',pts:'3-1-0',koSets:'bo3',third:true,timeLimit:0,groups:4,qual:2,roundMins:40,preset:'orado',parts:[],matches:[],ko:null,tables:3,autoCall:true};
 const presetsLS=JSON.stringify({orado:{name:'ORADO',note:'Disimpan 1/12/2026',v:{format:'gko',cycle:'2s',groups:4}}});
 await p.goto(BASE+FILE);await W(p,300);
 await p.evaluate(([t,ls])=>{localStorage.setItem('dominox_offline_v1',JSON.stringify({v:1,tours:[t],cur:'T1'}));localStorage.setItem('dxo_presets',ls);},[T,presetsLS]);
 await p.reload();await W(p,600);
 const d0=await raw(p),t0=d0.tours.find(x=>x.id==='T1');
 ok('4. Turnamen lama (pernah pakai preset) tetap bisa dibuka',/Cup Lama/.test(await p.textContent('body'))&&errs.length===0,errs);
 ok('5. Konfigurasi lama tidak berubah saat dibuka (termasuk kolom preset)',['format','cycle','pts','koSets','third','groups','qual','roundMins','preset'].every(k=>JSON.stringify(t0[k])===JSON.stringify(T[k])),t0);
 await p.evaluate(()=>window.DX.go('home'));await W(p,300);
 await p.$$eval('details.sx',x=>x.forEach(d=>d.open=true));await W(p);
 const sx=await p.$$eval('details.sx>summary',x=>x.map(e=>e.textContent));
 const fmt=await p.$eval('details.sx:has(#sFormat)',e=>e.innerText).catch(()=>'');
 ok('1. Pengaturan Format tidak lagi menampilkan Preset aturan',sx.some(x=>/Format, grup/.test(x))&&fmt&&!/preset/i.test(fmt),fmt.slice(0,200));
 const UI=()=>p.evaluate(()=>{const c=document.body.cloneNode(true);c.querySelectorAll('script,style').forEach(e=>e.remove());return c.innerHTML;});const body=await UI();
 ok('2. Tidak ada tombol/menu preset tertinggal (Beranda)',!/preset/i.test(body));
 ok('Fungsi DX.presets sudah tidak ada',await p.evaluate(()=>typeof window.DX.presets==='undefined'));
 if(SHOT){await p.evaluate(()=>document.querySelector('details.sx:has(#sFormat)').scrollIntoView());await W(p);await p.screenshot({path:SHOT+'t7-format.png'});}
 ok('Elemen pertama bagian Format adalah pengaturan Format (tanpa celah kosong)',await p.$eval('details.sx:has(#sFormat)',d=>{const c=d.children[1];return !!c&&c.querySelector('#sFormat')!==null;}));
 for(const v of ['lain','peserta','jadwal','klasemen','ko']){await p.evaluate(v=>window.DX.go(v),v);await W(p,250);}
 await p.evaluate(()=>window.DX.go('lain'));await W(p);for(const s of ['bagikan','data','atur']){await p.click('[data-ls="'+s+'"]');await W(p,200);if(/preset/i.test(await p.evaluate(()=>document.getElementById('view').innerHTML)))ok('Tab '+s+' tanpa preset',false);}
 ok('2b. Tidak ada preset di halaman lain (Peserta, Jadwal, Klasemen, KO, Lainnya)',!R.some(x=>/^Tab /.test(x.n)));
 // 3. pengaturan format lain tetap berfungsi
 await p.evaluate(()=>window.DX.go('home'));await W(p,300);await p.$$eval('details.sx',x=>x.forEach(d=>d.open=true));
 await p.selectOption('#sPts','2-1-0');await p.selectOption('#sKoSets','2');const q=await p.$('#sTables');if(q)await p.fill('#sTables','5');
 await p.click('button[onclick="DX.saveSet()"]');await W(p,400);
 const t1=(await raw(p)).tours[0];
 ok('3. Simpan pengaturan: poin, sistem KO, meja berubah sesuai input',t1.pts==='2-1-0'&&t1.koSets==='2'&&t1.tables===5,{pts:t1.pts,koSets:t1.koSets,tables:t1.tables});
 ok('Pengaturan yang tidak diubah tetap (format, putaran, grup, lolos, menit/ronde, preset lama)',t1.format==='gko'&&t1.cycle==='2s'&&t1.groups===4&&t1.qual===2&&t1.roundMins===40&&t1.preset==='orado',t1);
 await p.evaluate(()=>{const D=window.__dxo,db=D.db,t=db.tours[0];for(let i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);D.save();});
 await p.reload();await W(p,500);const t2=(await raw(p)).tours[0];
 ok('Jadwal tetap bisa dibuat dengan konfigurasi lama (2 set per pertemuan)',t2.matches.length===24&&t2.matches.every(m=>m.set===1||m.set===2),t2.matches.length);
 ok('7. Data HP preset lama (dxo_presets) tidak dihapus',await p.evaluate(()=>localStorage.getItem('dxo_presets'))===presetsLS);
 ok('7b. Data tersimpan tetap JSON valid & lengkap setelah buka ulang',t2.id==='T1'&&t2.parts.length===8&&t2.preset==='orado');
 // turnamen baru
 await p.evaluate(()=>window.DX.newTour&&window.DX.newTour());await W(p,300);ok('Dialog turnamen baru tanpa preset',!!(await p.$('.dlg'))&&!/preset/i.test(await UI()));
 ok('8. Tidak ada permintaan jaringan ke luar',reqs.length===0,reqs);
 ok('6. Tidak ada error JavaScript',errs.length===0,errs);
 await b.close();const f=R.filter(x=>!x.ok);console.log('\n'+(R.length-f.length)+'/'+R.length+' lulus');process.exit(f.length?1:0);})();
