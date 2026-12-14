const { chromium } = require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
const BASE='http://127.0.0.1:8765/',FILE=process.env.F||'index-p2-livecenter.html';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const txt=async(p,s)=>(await p.textContent(s)).replace(/\s+/g,' ');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await p.waitForTimeout(500);
 await act(p,"db.tours.unshift({id:'T1',name:'Uji Live',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,third:true,koSets:'1',parts:[],matches:[],ko:null,tables:4,autoCall:true,timeLimit:1});db.cur='T1';for(var i=1;i<=8;i++)t=db.tours[0],t.parts.push({id:'P'+i,name:'Pasangan '+i,group:i<=4?'A':'B'});D.genSchedule(t);");
 await p.evaluate(()=>window.DX.callAll());await p.waitForTimeout(200);
 const st=await p.evaluate(()=>{const t=window.__dxo.db.tours[0];return {live:t.matches.filter(m=>m.live).length,tot:t.matches.length};});
 // satu partai selesai, satu terlambat (mulai 2 menit lalu)
 await act(p,"var L=t.matches.filter(m=>m.live);L[1].startedAt=Date.now()-120000;var d=t.matches.find(m=>!m.live);d.sa=101;d.sb=50;d.st='done';d.at=Date.now();");
 await p.click('#nav button[data-v="lain"]');await p.waitForTimeout(200);
 ok('Kartu Live Center ada di Lainnya',await p.locator('text=Buka Live Center').count()>0);
 await p.click('text=Buka Live Center');await p.waitForTimeout(500);
 const view=await txt(p,'#view');
 const exp=await p.evaluate(()=>{const t=window.__dxo.db.tours[0];const M=t.matches;return {live:M.filter(m=>m.live&&m.st==='pending').length,done:M.filter(m=>m.st!=='pending').length,wait:M.filter(m=>!m.live&&m.st==='pending').length,tot:M.length};});
 const tiles=await p.$$eval('#view .card:first-of-type div[style*="grid-template-columns:repeat(3"] > div',d=>d.map(x=>x.innerText.replace(/\s+/g,' ').trim()));
 ok('Ringkasan cocok dengan data pertandingan',tiles.includes('4/4 Meja aktif')&&tiles.includes(exp.live+' Berjalan')&&tiles.includes(exp.wait+' Menunggu')&&tiles.includes(exp.done+' Selesai')&&tiles.includes('0 Meja kosong')&&tiles.includes('1 Terlambat'),{tiles,exp});
 ok('Progres turnamen',view.includes(Math.round(exp.done*100/exp.tot)+'%'),Math.round(exp.done*100/exp.tot));
 ok('Bagian Terlambat tampil',/Terlambat \(1\)/.test(view));
 ok('Hasil terbaru menampilkan skor',/101 – 50/.test(view));
 ok('Antrean tampil',/Antrean berikutnya/.test(view));
 await p.screenshot({path:'/home/claude/patch/test/p2-top.png'});
 await p.selectOption('#lcG','B');await p.waitForTimeout(300);
 const tg=await p.$$eval('#view .card:first-of-type div[style*="grid-template-columns:repeat(3"] > div',d=>d.map(x=>x.innerText.replace(/\s+/g,' ').trim()));
 const expB=await p.evaluate(()=>window.__dxo.db.tours[0].matches.filter(m=>m.group==='B'&&m.live).length);
 ok('Filter grup mengubah hitungan',tg.includes(expB+' Berjalan')&&/terfilter/.test(await txt(p,'#view')),tg);
 await p.click('#lcReset');await p.waitForTimeout(300);
 const rounds=await p.$$eval('#lcR option',o=>o.map(x=>x.textContent));ok('Filter babak berisi babak',rounds.includes('Babak 1'),rounds);
 await p.click('[data-lcs="selesai"]');await p.waitForTimeout(300);const n1=await p.$$eval('.card:last-of-type .list [data-lcm]',x=>x.length);ok('Filter status SELESAI',n1===exp.done,n1);
 await p.click('[data-lcs=""]');await p.waitForTimeout(300);
 // isi skor lewat Live Center -> dialog skor existing
 const mid=await p.evaluate(()=>window.__dxo.db.tours[0].matches.find(m=>m.live).id);
 await p.click('.tbs [data-lcm="'+mid+'"]');await p.waitForTimeout(300);ok('Detail partai terbuka',/LIVE di Meja/.test(await txt(p,'.dlg')));
 await p.screenshot({path:'/home/claude/patch/test/p2-detail.png'});
 await p.click('.dlg [data-sc]');await p.waitForTimeout(300);await p.fill('.dlg [data-sa]','120');await p.fill('.dlg [data-sb]','80');await p.click('.dlg [data-save]');await p.waitForTimeout(600);
 const after=await p.evaluate(id=>{const m=window.__dxo.db.tours[0].matches.find(x=>x.id===id);return {st:m.st,sa:m.sa,sb:m.sb,live:m.live};},mid);
 ok('Isi skor dari Live Center memakai input skor existing',after.st==='done'&&+after.sa===120&&!after.live,after);
 const nl=await p.evaluate(()=>window.__dxo.db.tours[0].matches.filter(m=>m.live).length);ok('Panggil otomatis sama dengan baseline (meja grup A kosong karena pasangan sisa sedang main)',nl===3,nl);
 const L=await p.evaluate(()=>window.__dxo.audit.all());const e=L.sort((a,b)=>a.seq-b.seq).pop();ok('Perubahan skor tercatat di Audit Log',e.type==='skor_input'&&/120–80/.test(e.note),e.note);
 const dup=await p.evaluate(()=>{const M=window.__dxo.db.tours[0].matches;return M.length===new Set(M.map(m=>m.id)).size;});ok('Tidak ada pertandingan ganda',dup);
 ok('Masih di Live Center setelah simpan',(await p.textContent('#pTitle'))==='Live Center');
 // buka di tab skor
 const did=await p.evaluate(()=>window.__dxo.db.tours[0].matches.find(m=>!m.live&&m.st==='pending').id);
 await p.click('[data-lcm="'+did+'"] >> nth=0');await p.waitForTimeout(300);await p.click('.dlg [data-go]');await p.waitForTimeout(500);
 ok('Akses cepat ke tab Skor',(await p.textContent('#pTitle'))==='Input Skor');
 // KO
 await act(p,"t.matches.forEach(m=>{if(m.st==='pending'){m.sa=100;m.sb=90;m.st='done';m.at=Date.now();m.live=false;}});var e=D.buildKO(t);");
 await p.evaluate(()=>window.DX.go('live'));await p.waitForTimeout(400);const kv=await txt(p,'#view');
 ok('Partai KO tampil di Live Center',/Semifinal|Final/.test(kv),kv.slice(0,0));
 for(const v of ['home','peserta','jadwal','klasemen','ko','lain']){await p.click('#nav button[data-v="'+v+'"]');await p.waitForTimeout(150);}
 // tanpa meja
 await act(p,"t.tables=0;");await p.evaluate(()=>window.DX.go('live'));await p.waitForTimeout(300);ok('Tanpa jumlah meja tetap tampil',/Jumlah meja belum diatur/.test(await txt(p,'#view')));
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
