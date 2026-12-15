const { chromium } = require('/opt/npm-tools/node_modules/playwright');const T=require('./tstub.js');
const BASE='http://127.0.0.1:8765/',FILE=process.env.F||'index-ocr2-kamera.html';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+(process.env.CAMVID||'/home/claude/patch/ocr/cam.y4m')+'']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2,permissions:['camera']});await T.install(ctx);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await p.waitForTimeout(400);
 await act(p,"db.tours.unshift({id:'T1',name:'Uji Kamera',format:'league',cycle:'1',pts:'3-1-0',parts:[],matches:[],ko:null});db.cur='T1';t=db.tours[0];t.parts.push({id:'P1',name:'Tim Merah',group:'A'},{id:'P2',name:'Tim Biru',group:'A'});t.parts.forEach(p=>p.group='A');D.genSchedule(t);");
 await p.click('#nav button[data-v="jadwal"]');await p.waitForTimeout(400);
 const has=await p.$('[data-ocr]');ok('Tombol baca skor ada di kartu partai',!!has);
 await p.click('[data-ocr]');await p.waitForTimeout(300);const ch=await p.textContent('.dlg');ok('Pilihan Kamera langsung / Pilih foto muncul',/Kamera langsung/.test(ch)&&/Pilih foto/.test(ch),ch);
 await p.click('.dlg [data-k="cam"]');
 let st='';for(let i=0;i<40;i++){await p.waitForTimeout(500);const dis=await p.$eval('#ocUse',e=>e.disabled).catch(()=>true);st=await p.textContent('#ocS').catch(()=>'');if(!dis)break;}
 await p.screenshot({path:'/home/claude/patch/test/kamera.png'});
 ok('Kamera membaca skor stabil 101 – 87',new RegExp((process.env.EXA||'101')+'\\s*–\\s*'+(process.env.EXB||'87')).test(st),st);
 await p.click('#ocUse');await p.waitForTimeout(300);
 const v=await p.evaluate(()=>{const c=document.querySelector('.match[data-mid]');return [c.querySelector('[data-sa]').value,c.querySelector('[data-sb]').value];});
 ok('Skor terisi ke kartu (belum disimpan, tunggu Simpan)',v[0]===(process.env.EXA||'101')&&v[1]===(process.env.EXB||'87')&&await p.evaluate(()=>window.__dxo.db.tours[0].matches[0].st)==='pending',v);
 const tracks=await p.evaluate(()=>document.querySelectorAll('video').length);ok('Kamera dimatikan setelah dialog ditutup',tracks===0);
 // foto & baca penuh dari kamera
 await p.click('[data-ocr]');await p.waitForTimeout(300);await p.click('.dlg [data-k="cam"]');await p.waitForTimeout(2500);await p.click('#ocSnap');
 let body='';for(let i=0;i<30;i++){await p.waitForTimeout(700);body=await p.textContent('#ocrBody').catch(()=>'');if(/Ketuk skor|tidak ada angka|Isi skor/i.test(body))break;}
 ok('"Foto & baca penuh" menjalankan pembacaan foto',body.includes(process.env.EXA||'101')&&body.includes(process.env.EXB||'87'),body.slice(0,200));
 // tanpa izin kamera
 const ctx2=await b.newContext({serviceWorkers:'block'});await T.install(ctx2);const p2=await ctx2.newPage();await p2.addInitScript(()=>{navigator.mediaDevices.getUserMedia=()=>Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'}));});
 await p2.goto(BASE+FILE);await p2.waitForTimeout(300);await act(p2,"db.tours.unshift({id:'T1',name:'X',format:'league',cycle:'1',parts:[{id:'P1',name:'A',group:'A'},{id:'P2',name:'B',group:'A'}],matches:[]});db.cur='T1';D.genSchedule(db.tours[0]);");
 await p2.click('#nav button[data-v="jadwal"]');await p2.waitForTimeout(300);await p2.click('[data-ocr]');await p2.waitForTimeout(200);await p2.click('.dlg [data-k="cam"]');await p2.waitForTimeout(800);
 ok('Izin kamera ditolak: pesan jelas',/izin kamera ditolak/.test(await p2.textContent('#ocM')));
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
