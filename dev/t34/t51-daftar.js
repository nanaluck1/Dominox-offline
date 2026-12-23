// T34: daftar turnamen publik. Butuh wrangler dev lokal.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FILE=process.env.F||'i34.html',SHOT=process.env.SHOT,u=Date.now().toString(36),NM='Piala '+u,B='http://127.0.0.1:8765/',W=(p,m)=>p.waitForTimeout(m);
let n=0,ok=0;const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,400)));};
const rpc=async(f,a,t)=>{const r=await fetch('http://127.0.0.1:8787/rest/v1/rpc/'+f,{method:'POST',headers:{'content-type':'application/json',...(t?{'x-dxo-sesi':t}:{})},body:JSON.stringify(a)});return {s:r.status,j:await r.json().catch(()=>null)};},list=async()=>(await rpc('dxo_pub_list',{})).j,ada=async()=>(await list()).find(r=>r.name===NM);
(async()=>{const b=await chromium.launch(),errs=[];const mk=async g=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2});await c.addInitScript(g=>{localStorage.setItem(g?'dxo_g_uji':'dxo_vis_uji','1');},g);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(B+FILE);await W(p,600);return p;};
const D=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours[0];return (new Function('D','db','t',s))(D,db,t);},s);
// pengunjung, daftar kosong
const V=await mk(false);T(await V.isVisible('#vis')&&/Belum ada turnamen|berjalan|datang/i.test(await V.textContent('#visList')),'pengunjung: daftar tampil tanpa login dan tanpa kode',await V.textContent('#vis'));
// panitia membuat turnamen lewat formulir, belum login
const P=await mk(true);const baru=async(nm,pub)=>{await P.evaluate(()=>window.DX.newTour());await W(P,200);await P.fill('#nN',nm);if(!pub)await P.uncheck('#nPub');if(SHOT&&pub)await P.screenshot({path:SHOT+'t34-baru.png'});await P.click('.dlg [data-s]');await W(P,400);};
await baru(NM,true);await D(P,"t.format='league';t.org='PB Uji';t.venue='Balai';t.tables=2;t.parts=[1,2,3,4].map(i=>({id:'P'+i,name:'Pasangan '+i,group:'A',paid:true,paidAmt:777123,phone:'0812999'}));D.genSchedule(t);D.save();");
await W(P,300);await P.evaluate(()=>{window.DX.go('lain');});await W(P,300);await P.click('text=Bagikan & cetak');await W(P,300);T(/setelah tersimpan online/.test(await P.textContent('#view'))&&!(await ada()),'belum login: tidak dikirim ke publik');
await P.evaluate(()=>window.DX.gLogin());await P.waitForSelector('#gU');await P.fill('#gU','o'+u+'@gmail.com');await P.click('.dlg [data-y]');let r;for(let i=0;i<34&&!(r=await ada());i++)await W(P,500);
T(r&&r.s===0&&r.n===4&&r.o==='PB Uji'&&r.v==='Balai','setelah login: tampil otomatis di daftar tanpa menekan apa pun',r);
{const j=JSON.stringify([await list(),(await rpc('dxo_pub_get',{p_code:r.code})).j]);T(!/777123|0812999|@gmail/.test(j),'pembayaran, nomor HP, dan email tidak ikut');}
await V.reload();await W(V,900);T(/Akan datang/i.test(await V.textContent('#visList'))&&(await V.textContent('#visList')).includes(NM),'pengunjung melihatnya di "Akan datang"');
const push=async()=>{await P.evaluate(()=>window.DX.syNow());await W(P,700);await P.evaluate(()=>window.DX.pubNow());await W(P,600);};
await D(P,"var m=t.matches[0];m.st='done';m.sa=21;m.sb=5;m.at=Date.now();t.matches[1].live=true;t.matches[1].tb=1;D.save();");await push();await V.evaluate(()=>window.dispatchEvent(new Event('online')));await W(V,600);
T(/Sedang berjalan/i.test(await V.textContent('#visList'))&&/1\/6 partai/.test(await V.textContent('#visList'))&&/LIVE 1/.test(await V.textContent('#visList')),'berjalan: progres & LIVE diperbarui',await V.textContent('#visList'));if(SHOT)await V.screenshot({path:SHOT+'t34-pengunjung.png'});
await Promise.all([V.waitForNavigation(),V.click('.vis-t2:has-text("'+NM+'")')]);await W(V,900);T(/k\.html\?c=/.test(V.url())&&(await V.textContent('#nm'))===NM,'ketuk → halaman turnamen terbuka',V.url());
await V.goto(B+FILE);await W(V,700);await V.context().setOffline(true);await V.evaluate(()=>window.dispatchEvent(new Event('online')));await W(V,500);T((await V.textContent('#visList')).includes(NM)&&/Tidak tersambung/.test(await V.textContent('#visList')),'tanpa sinyal: daftar terakhir tetap tampil dengan tanda');await V.context().setOffline(false);
// sembunyikan / tampilkan / tutup
await P.evaluate(()=>window.DX.go('lain'));await W(P,300);await P.click('text=Bagikan & cetak');await W(P,300);if(SHOT)await P.screenshot({path:SHOT+'t34-kartu.png',fullPage:true});T(/Tampil di daftar peserta/.test(await P.textContent('#view')),'kartu panitia menjelaskan statusnya');
await P.click('text=Sembunyikan dari daftar');await W(P,900);T(!(await ada())&&!!(await rpc('dxo_pub_get',{p_code:r.code})).j.data,'disembunyikan: hilang dari daftar, link tetap jalan');
await P.click('button:has-text("Tampilkan di daftar")');await W(P,900);T(!!(await ada()),'ditampilkan lagi');
await P.click('text=Tutup halaman publik');await W(P,200);await P.click('.dlg [data-y]');await W(P,900);T(!(await ada())&&(await rpc('dxo_pub_get',{p_code:r.code})).j.closed,'ditutup: hilang dan link tertutup');
await P.click('text=Tampilkan ke publik');await W(P,1200);T((await ada()||{}).code===r.code,'dibuka lagi dengan link yang sama');
await D(P,"t.matches.forEach((m,i)=>{m.st='done';m.live=false;m.sa=21;m.sb=5+i;m.at=Date.now();});D.save();");await push();{const x=await ada();T(x.s===2&&x.ch,'selesai: juara tampil',x);}
const SES=await P.evaluate(()=>JSON.parse(localStorage.getItem('dxo_gs')).token),room=await D(P,"return t.sync.room");
// turnamen tersembunyi & turnamen lama
await baru('Rahasia '+u,false);T(await D(P,"return !t.pub"),'centang dilepas: tidak publik');await D(P,"t.parts=[{id:'a',name:'A'},{id:'b',name:'B'}];D.save();");await W(P,300);await P.evaluate(()=>window.DX.pubNow());await W(P,900);T(!(await list()).some(x=>x.name==='Rahasia '+u),'tidak muncul di daftar');
await baru('Kosong '+u,true);await P.evaluate(()=>window.DX.acNow());await W(P,1500);await P.evaluate(()=>window.DX.pubNow());await W(P,900);T(!(await list()).some(x=>x.name==='Kosong '+u),'turnamen tanpa peserta belum masuk daftar');
// server
T((await rpc('dxo_pub_set',{p_code:'SPAM'+u.toUpperCase().slice(-6),p_admin:'kuncispam1',p_name:'SPAM',p_data:{},p_list:true,p_info:{s:1}})).s===200&&!(await list()).some(x=>x.name==='SPAM'),'tanpa turnamen ber-Super Admin tidak bisa masuk daftar');
await rpc('dxo_room_del',{p_room:room},SES);T(!(await ada()),'turnamen dihapus: hilang dari daftar');
T(!errs.length,'tanpa error JS',errs);console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})().catch(e=>{console.log(e);process.exit(1);});
