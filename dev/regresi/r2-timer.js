// Regresi timer (pengganti t9/t20-timer.js sejak T17: hanya 30 detik). F=index.html node r2-timer.js (dari dev/regresi)
// Uji patch T9: RESET langsung berjalan + suara peringatan 10 detik (bunyi pemanggilan meja).
// Jalankan dari folder dev/t9 dengan server statis di 127.0.0.1:8765 (root repo): node t20-timer.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FILE=process.env.F||'index.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const get=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);return (new Function('D','db','t',s))(D,db,t);},s);
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();D.render();},s);
const SETUP="db.tours.unshift({id:'T1',name:'Uji Timer',format:'gko',cycle:'1',pts:'3-1-0',groups:1,qual:2,parts:[],matches:[],ko:null,tables:2,autoCall:false});db.cur='T1';t=db.tours[0];for(var i=1;i<=4;i++)t.parts.push({id:'P'+i,name:'Pasangan '+i,p1:'Ali'+i,p2:'Budi'+i,group:'A'});D.genSchedule(t);";
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 // catat setiap nada: jenis gelombang + frekuensi (ding-dong = 2 nada sine 659/523, masing-masing dengan 2 nada atas sejak T43; bunyi akhir = 1 nada square 880)
 await p.addInitScript(()=>{window.__tones=[];window.__vib=[];navigator.vibrate=v=>{window.__vib.push(v);return true;};const A=window.AudioContext;window.AudioContext=function(){const c=new A();const o=c.createOscillator.bind(c);c.createOscillator=function(){const x=o();const st=x.start.bind(x);x.start=function(t){window.__tones.push(x.type+':'+Math.round(x.frequency.value));return st(t);};return x;};return c;};});
 await p.clock.install();await p.goto(BASE+FILE);await p.clock.runFor(600);await act(p,SETUP);
 await p.evaluate(()=>window.DX.go('jadwal'));await p.clock.runFor(200);const sk=await p.$('[data-sk="partai"]');if(sk){await sk.click();await p.clock.runFor(200);}
 const mid=await get(p,"return t.matches[0].id");await p.click('.match[data-mid="'+mid+'"] [data-calc]');await p.clock.runFor(200);
 const tv=async()=>({n:await p.textContent('#sktNum'),st:await p.textContent('#sktSt'),hint:await p.textContent('#sktHint'),warn:await p.$eval('#sktBox',e=>e.classList.contains('warn'))});
 const tones=()=>p.evaluate(()=>window.__tones.slice());
 let s=await tv();ok('Buka halaman: timer diam 00:30',s.n==='00:30'&&/siap/.test(s.st),s);
 // ---- RESET saat berjalan: kembali penuh dan langsung berjalan ----
 await p.click('#sktTap');await p.clock.runFor(7300);s=await tv();ok('Ketuk angka: berjalan (00:23)',s.n==='00:23'&&/berjalan/.test(s.st),s);
 await p.click('[data-skx="reset"]');await p.clock.runFor(300);s=await tv();ok('1. RESET saat berjalan: kembali 00:30 dan langsung berjalan',s.n==='00:30'&&/berjalan/.test(s.st),s);
 await p.clock.runFor(2000);s=await tv();ok('1. Setelah RESET waktu terus berkurang (00:28)',s.n==='00:28',s);
 ok('Suara OFF: tidak ada bunyi peringatan',(await tones()).length===0);
 // ---- RESET saat WAKTU HABIS ----
 await p.clock.runFor(29000);s=await tv();ok('Habis: 00:00 + WAKTU HABIS + petunjuk RESET',s.n==='00:00'&&s.st==='WAKTU HABIS'&&/RESET untuk mulai lagi/.test(s.hint),s);
 await p.click('[data-skx="reset"]');await p.clock.runFor(1300);s=await tv();ok('1. RESET saat habis: mulai lagi dari 00:30 dan berjalan (00:29)',s.n==='00:29'&&/berjalan/.test(s.st),s);
 // ---- Suara ON: peringatan 10 detik ----
 await p.click('#sktSnd');await p.click('[data-skx="reset"]');await p.clock.runFor(19500);ok('Suara ON, sisa 00:11: belum ada peringatan',(await tones()).length===0,await tones());
 await p.clock.runFor(700);s=await tv();let T=await tones();
 ok('2. Sisa 10 detik: bunyi ding-dong pemanggilan meja',s.n==='00:10'&&s.warn&&T.join()==='sine:659,sine:1318,sine:1977,sine:523,sine:1046,sine:1569',[s,T]);
 ok('2. Getar singkat saat peringatan',(await p.evaluate(()=>window.__vib)).some(v=>v===200));
 await p.clock.runFor(5000);ok('2. Peringatan hanya sekali per hitungan',(await tones()).length===6,await tones());
 await p.clock.runFor(5500);T=await tones();ok('Pada 0 tetap bunyi akhir seperti sebelumnya',T.length===7&&T[6]==='square:880',T);
 // ---- ikut pilihan bunyi pembuka Suara pemanggil ----
 // pilih bunyi pembuka 'Bel 3 nada' (sama dengan Lainnya → Suara pemanggil)
 await p.click('[data-skx="close"]');await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('dxo_voice')||'{}');o.chime='bel';localStorage.setItem('dxo_voice',JSON.stringify(o));});const vb2=true;
 await p.evaluate(()=>window.__tones.length=0);
 await p.evaluate(()=>window.DX.go('jadwal'));await p.clock.runFor(200);const sk2=await p.$('[data-sk="partai"]');if(sk2){await sk2.click();await p.clock.runFor(200);}
 await p.click('.match[data-mid="'+mid+'"] [data-calc]');await p.clock.runFor(200);await p.click('#sktTap');await p.clock.runFor(20300);T=await tones();s=await tv();
 ok('3. Peringatan di 00:10 memakai bunyi pembuka yang dipilih (Bel 3 nada)',!!vb2&&s.n==='00:10'&&T.join()==='sine:784,sine:1568,sine:2352,sine:988,sine:1976,sine:2964,sine:1175,sine:2350,sine:3525',[!!vb2,s,T]);
 // ---- buka ulang tetap diam ----
 await p.click('[data-skx="close"]');await p.click('.match[data-mid="'+mid+'"] [data-calc]');await p.clock.runFor(2000);s=await tv();
 ok('Buka ulang halaman: timer tetap diam (tidak berjalan sendiri)',/siap/.test(s.st)&&s.n==='00:30',s);
 ok('Tidak ada tombol durasi (selalu 30 detik)',(await p.$$('[data-skt]')).length===0);
 ok('Tidak ada error JS',errs.length===0,errs);
 await b.close();const f=R.filter(r=>!r.ok).length;console.log('\nHASIL: '+(R.length-f)+'/'+R.length+' lulus');process.exit(f?1:0);})();
