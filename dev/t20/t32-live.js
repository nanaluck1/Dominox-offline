// Uji T20: layar publik — LIVE + skor berjalan di fase grup & bagan; slide "Sedang main" tidak ada lagi.
// Jalankan dari dev/t20 dengan server statis 127.0.0.1:8765: F=index-t20-live.html node t32-live.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index-t20-live.html',BASE='http://127.0.0.1:8765/',SHOT=process.env.SHOT||'';const R=[];
function ok(n,c,i){R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const W=(p,ms)=>p.waitForTimeout(ms||150);
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP=o=>"db.tours.unshift({id:'T1',name:'Uji Live',format:'gko',cycle:'1',pts:'3-1-0',groups:2,qual:2,third:true,koSets:'"+(o?'bo3':'1')+"',"+(o?"orado:{on:true},":"")+"parts:[],matches:[],ko:null,tables:4,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=8;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:i<=4?'A':'B'});D.genSchedule(t);";
async function grp(p){await p.evaluate(()=>window.DX.go('jadwal'));await W(p,200);const s=await p.$('[data-sk="partai"]');if(s){await s.click();await W(p,200);}}
async function pad(p,sd,v){await p.click('[data-kp-open="'+sd+'"]');await W(p,80);for(const c of String(v))await p.click('.kp [data-kp="'+c+'"]');await p.click('#kpOk');await W(p,150);}
const lv=(p,id)=>get(p,"var m=t.matches.find(x=>x.id==='"+id+"');if(!m&&t.ko){var a=[];t.ko.rounds.forEach(r=>r.forEach(x=>a.push(x)));if(t.ko.third)a.push(t.ko.third);m=a.find(x=>x.id==='"+id+"');}return m?{lv:m.lv||null,st:m.st}:null;");
async function slides(tv){const out=[];const n=await tv.evaluate(()=>{const d=document.querySelectorAll('#tv .dots i');if(d.length)return d.length;const g=document.querySelector('#tv .tv-pg');return g?+g.textContent.split(' dari ')[1]:1;});for(let i=0;i<n;i++){out.push({t:await tv.textContent('#tv .tv-ttl'),h:await tv.innerHTML('#tv .tv-body')});await tv.click('[data-tv="next"]',{force:true});await W(tv,120);}return out;}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await ctx.newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto(BASE+FILE);await W(p,500);await p.evaluate(()=>window.__dxo.audit&&window.__dxo.audit.flush());await act(p,SETUP(false));
 const G=await get(p,"return t.matches.filter(m=>m.group==='A'&&m.round===1).map(m=>({id:m.id,a:m.a,b:m.b}))");const g0=G[0];
 // layar TV di tab lain (berbagi data lewat penyimpanan perangkat)
 const tv=await ctx.newPage();tv.on('pageerror',e=>E.push('tv:'+e.message));await tv.setViewportSize({width:1280,height:720});await tv.goto(BASE+FILE+'#tv');await W(tv,600);
 let S=await slides(tv);
 ok('Slide "Sedang main" tidak ada lagi',!S.some(s=>/Sedang main/i.test(s.t)),S.map(s=>s.t));
 ok('Ada slide partai fase grup per grup (Grup A & Grup B · Ronde 1)',S.some(s=>/^Partai Grup A · Ronde 1/.test(s.t))&&S.some(s=>/^Partai Grup B · Ronde 1/.test(s.t)),S.map(s=>s.t));
 ok('Belum ada yang main: tidak ada tanda LIVE',!S.some(s=>/tv-lv/.test(s.h)));
 // operator mulai menghitung
 const L0=await p.evaluate(async()=>{await window.__dxo.audit.flush();return (await window.__dxo.audit.all()).length;});
 await grp(p);await p.click('.match[data-mid="'+g0.id+'"] [data-calc]');await W(p,250);
 let x=await lv(p,g0.id);ok('Buka penghitung tanpa ronde: belum LIVE (lv kosong)',!x.lv,x);
 await pad(p,'a',25);await pad(p,'b',10);x=await lv(p,g0.id);
 ok('Setelah input ronde: skor berjalan tersimpan di partai (25–10, 2 ronde)',x.lv&&x.lv.a===25&&x.lv.b===10&&x.lv.n===2&&x.lv.at>0&&x.st==='pending',x);
 const L1=await p.evaluate(async()=>{await window.__dxo.audit.flush();return (await window.__dxo.audit.all()).length;});
 ok('Skor berjalan tidak menambah catatan Riwayat aktivitas',L1===L0,[L0,L1]);
 await W(tv,500);S=await slides(tv);let sa=S.find(s=>/^Partai Grup A/.test(s.t));
 ok('TV: baris partai LIVE di atas, skor 25 – 10',sa&&/class="rw lv"/.test(sa.h)&&sa.h.indexOf('rw lv')<sa.h.indexOf('class="rw"')&&/LIVE<\/b><br>25 – 10/.test(sa.h),sa&&sa.h.slice(0,400));
 const kl=S.find(s=>/^Klasemen Grup A/.test(s.t));ok('TV: klasemen menandai pasangan yang sedang main (LIVE ×2)',kl&&(kl.h.match(/tv-lv/g)||[]).length===2,kl&&kl.t);
 ok('TV: Grup B tidak bertanda LIVE',!/tv-lv/.test(S.find(s=>/^Partai Grup B/.test(s.t)).h));
 if(SHOT){for(let i=0;i<S.length;i++){if(/^Partai Grup A/.test(await tv.textContent('#tv .tv-ttl')))break;await tv.click('[data-tv="next"]',{force:true});await W(tv,100);}await tv.click('[data-tv="pause"]',{force:true});await W(tv,200);await tv.screenshot({path:SHOT+'t20-grup.png'});await tv.click('[data-tv="pause"]',{force:true});}
 await pad(p,'a',30);await W(tv,500);S=await slides(tv);sa=S.find(s=>/^Partai Grup A/.test(s.t));ok('TV ikut ter-update: 55 – 10',/55 – 10/.test(sa.h));
 // simpan hasil
 await p.click('[data-skx="sum"]');await W(p,250);await p.click('.dlg [data-y]');await W(p,600);x=await lv(p,g0.id);
 ok('Hasil disimpan: skor berjalan dihapus, status selesai',!x.lv&&x.st==='done',x);
 await W(tv,500);S=await slides(tv);sa=S.find(s=>/^Partai Grup A/.test(s.t));
 ok('TV: partai selesai tampil skor akhir tanpa LIVE',sa&&!/tv-lv/.test(sa.h)&&/55 – 10/.test(sa.h)&&/Selesai/.test(sa.h),sa&&sa.h.slice(0,300));
 // penghitung dibuka lalu semua ronde dihapus → tidak LIVE
 const g1=G[1];await grp(p);await p.click('.match[data-mid="'+g1.id+'"] [data-calc]');await W(p,250);await pad(p,'a',5);x=await lv(p,g1.id);ok('Partai kedua LIVE (5–0)',x.lv&&x.lv.a===5);
 await p.click('[data-skd="0"]');await W(p);await p.click('.dlg [data-y]');await W(p,250);x=await lv(p,g1.id);ok('Ronde dihapus semua: tidak LIVE lagi',!x.lv,x);
 await p.click('[data-skx="close"]');await W(p);
 // dipanggil ke meja (fitur lama) juga LIVE tanpa skor
 await act(p,"var m=t.matches.find(x=>x.id==='"+g1.id+"');m.live=true;m.tb=2;m.calledAt=Date.now();");await W(tv,500);S=await slides(tv);sa=S.find(s=>/^Partai Grup A/.test(s.t));
 ok('Partai dipanggil ke meja: LIVE + "Meja 2"',/rw lv/.test(sa.h)&&/Meja 2/.test(sa.h),sa.h.slice(0,300));
 // lv kedaluwarsa (> 6 jam) diabaikan
 await act(p,"var m=t.matches.find(x=>x.id==='"+g1.id+"');m.live=false;m.lv={a:9,b:9,n:1,at:Date.now()-7*3600e3};");await W(tv,500);S=await slides(tv);sa=S.find(s=>/^Partai Grup A/.test(s.t));
 ok('Skor berjalan lama (> 6 jam) tidak dianggap LIVE',!/tv-lv/.test(sa.h));
 // ===== KO / bagan =====
 await act(p,"t.matches.forEach(m=>{if(m.st==='pending'){m.sa=20;m.sb=10;m.st='done';m.at=Date.now();m.live=false;delete m.lv;}});D.buildKO(t);");
 const K=await get(p,"return t.ko.rounds[0].map(m=>m.id)");await W(tv,500);
 const br0=await (async()=>{S=await slides(tv);return S.find(s=>/^Bagan/.test(s.t));})();
 await p.evaluate(()=>window.DX.go('ko'));await W(p,250);await p.click('.match[data-ko][data-mid="'+K[0]+'"] [data-calc]');await W(p,250);await pad(p,'a',12);await pad(p,'b',7);
 x=await lv(p,K[0]);ok('KO: skor berjalan tersimpan di partai bagan (12–7)',x&&x.lv&&x.lv.a===12&&x.lv.b===7,x);
 await W(tv,500);S=await slides(tv);const br1=S.find(s=>/^Bagan/.test(s.t));
 ok('TV: gambar bagan berubah saat ada partai LIVE',br0&&br1&&br0.h!==br1.h);
 // cek piksel merah label LIVE pada gambar bagan
 const red=await tv.evaluate(async h=>{const d=document.createElement('div');d.innerHTML=h;const img=d.querySelector('img');await new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const D=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let k=0;k<D.length;k+=4)if(D[k]>200&&D[k+1]<70&&D[k+2]<80)n++;r(window.__red=n);};i.src=img.src;});return window.__red;},br1.h);
 const red0=await tv.evaluate(async h=>{const d=document.createElement('div');d.innerHTML=h;const img=d.querySelector('img');return await new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const D=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let k=0;k<D.length;k+=4)if(D[k]>200&&D[k+1]<70&&D[k+2]<80)n++;r(n);};i.src=img.src;});},br0.h);
 ok('Bagan: label LIVE merah tergambar (piksel merah bertambah)',red>red0+300,[red0,red]);
 if(SHOT){for(let i=0;i<S.length;i++){if(/^Bagan/.test(await tv.textContent('#tv .tv-ttl')))break;await tv.click('[data-tv="next"]',{force:true});await W(tv,100);}await tv.click('[data-tv="pause"]',{force:true});await W(tv,300);await tv.screenshot({path:SHOT+'t20-bagan.png'});await tv.click('[data-tv="pause"]',{force:true});}
 // ekspor gambar bagan (bukan TV) tidak memakai label LIVE
 ok('Gambar bagan untuk dibagikan (di luar TV) tidak berubah oleh skor berjalan',await p.evaluate(()=>typeof BRLV==='undefined'));
 await p.click('[data-skx="sum"]').catch(()=>{});await W(p,250);const y=await p.$('.dlg [data-y]:not([disabled])');if(y){await y.click();await W(p,600);}
 x=await lv(p,K[0]);ok('KO: hasil disimpan → skor berjalan dihapus',x&&!x.lv&&x.st==='done',x);
 // ===== ORADO: set berjalan =====
 const p2=await ctx.newPage();p2.on('pageerror',e=>E.push('p2:'+e.message));await p2.goto(BASE+FILE);await W(p2,500);
 await act(p2,"db.tours=db.tours.filter(x=>x.id!=='T1');");await act(p2,SETUP(true));const O=await get(p2,"return t.matches.filter(m=>m.group==='A')[0].id");
 await grp(p2);await p2.click('.match[data-mid="'+O+'"] [data-calc]');await W(p2,250);await pad(p2,'a',40);await pad(p2,'b',15);
 x=await lv(p2,O);ok('ORADO: skor berjalan berisi set aktif (Set 1, 40–15, 0–0 set)',x.lv&&x.lv.s===1&&x.lv.a===40&&x.lv.b===15&&x.lv.wa===0&&x.lv.wb===0,x);
 await p2.click('[data-dn="add"]');await W(p2,200);await p2.click('.dlg [data-sd="b"]');await p2.selectOption('#dnT','o4');await p2.click('.dlg [data-s]');await W(p2,300);
 x=await lv(p2,O);ok('ORADO: pelanggaran +11 ikut skor berjalan (51–15)',x.lv&&x.lv.a===51&&x.lv.b===15,x);
 await W(tv,600);S=await slides(tv);sa=S.find(s=>/^Partai Grup A/.test(s.t));ok('TV ORADO: LIVE, 51 – 15, "Set 1 · 0–0"',sa&&/LIVE<\/b><br>51 – 15/.test(sa.h)&&/Set 1 · 0–0/.test(sa.h),sa&&sa.h.slice(0,300));
 ok('Tidak ada error JS',E.length===0,E);
 await b.close();const f=R.filter(x=>!x).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
