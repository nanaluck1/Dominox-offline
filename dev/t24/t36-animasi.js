// T24: teks berjalan, pop-up HASIL BARU, perayaan juara di layar TV
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const F=process.env.F||'index-t24-animasi.html',SHOT=process.env.SHOT||'';
let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m);};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:1280,height:720},deviceScaleFactor:SHOT?2:1});const p=await ctx.newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+F);await p.waitForTimeout(400);
 await p.evaluate(()=>{const D=window.__dxo,db=D.db,N=16;
  db.tours.unshift({id:'TA',name:'Domino Cup 2 Set',format:'gko',cycle:'1',pts:'3-1-0',groups:4,qual:4,third:true,koSets:'2',parts:[],matches:[],ko:null,tables:0,date:'2026-12-22'});db.cur='TA';const t=db.tours[0];
  const P=['Andi / Budi','Cahyo / Dedi','Eko / Fajar','Gilang / Hadi','Imam / Joko','Kurnia / Lukman','Mamat / Nanang','Oki / Putra','Rudi / Slamet','Taufik / Udin','Wawan / Yanto','Zainal / Arif','Bayu / Candra','Dodi / Edi','Feri / Gani','Heru / Iwan'];
  for(let i=0;i<N;i++)t.parts.push({id:'P'+i,name:P[i],club:['PB Garuda','Domino 45','Balak Enam'][i%3],group:'G'+String.fromCharCode(65+Math.floor(i/4))});
  D.genSchedule(t);t.matches.forEach((m,i)=>{m.st='done';m.sa=101;m.sb=40+i;m.at=Date.now()-1e7+i;});D.buildKO(t);let k=0;
  const nR=t.ko.rounds.length;
  for(let r=0;r<nR-1;r++){const R=D.resolveKO(t);R.rounds[r].forEach((x,i)=>{if(!x.a||!x.b)return;const ag=i%2===1;
    Object.assign(x.m,{st:'done',sets:ag?[[101,80],[85,101],null]:[[101,70],[101,90],null],sa:ag?1:2,sb:ag?1:0,aggA:ag?186:202,aggB:ag?181:160,agg:ag,w:'a',pa:x.a,pb:x.b,at:Date.now()-1e6+(k++)});});}
  const R=D.resolveKO(t);R.third.m.lv={a:63,b:48,n:5,at:Date.now()};
  t.ann={text:'Final dimulai pukul 21.00',on:true,at:Date.now()};D.save();});
 await p.goto('http://127.0.0.1:8765/'+F+'#tv');await p.waitForTimeout(1200);
 const tk=await p.evaluate(()=>{const e=document.querySelector('#tv .tv-tick2');return e?e.textContent:'';});
 T(/LIVE/.test(tk)&&/63–48/.test(tk),'teks berjalan memuat skor LIVE');
 T(/HASIL/.test(tk)&&/MENANG POIN/.test(tk),'teks berjalan memuat hasil terbaru + MENANG POIN');
 T(/Final dimulai pukul 21\.00/.test(tk),'teks berjalan memuat pengumuman');
 T(!(await p.$('#tv .tv-tick')),'pita pengumuman lama tidak dobel');
 const x1=await p.evaluate(()=>document.getElementById('tvTk').style.transform);await p.waitForTimeout(700);
 const x2=await p.evaluate(()=>document.getElementById('tvTk').style.transform);
 T(x1&&x2&&x1!==x2,'teks bergerak ('+x1+' → '+x2+')');
 await p.click('[data-tv="pause"]',{force:true});
 const xa=await p.evaluate(()=>parseFloat(document.getElementById('tvTk').style.transform.slice(11)));
 await p.click('[data-tv="next"]',{force:true});await p.waitForTimeout(80);
 const xb=await p.evaluate(()=>parseFloat(document.getElementById('tvTk').style.transform.slice(11)));
 T(Math.abs(xb-xa)<60,'ganti layar: posisi teks berjalan tidak melompat ('+Math.round(xa)+' → '+Math.round(xb)+')');
 T(!(await p.$('#tvPop.on'))&&!(await p.$('#tvCeleb.on')),'saat layar dibuka: tidak ada pop-up untuk hasil lama');
 // partai perebutan juara 3 selesai dari perangkat/tab lain
 await p.evaluate(()=>{const D=window.__dxo,t=D.db.tours[0],R=D.resolveKO(t),x=R.third;
  Object.assign(x.m,{st:'done',sets:[[101,99],[99,101],null],sa:1,sb:1,aggA:200,aggB:200,agg:false,w:'a',pa:x.a,pb:x.b,at:Date.now()});
  x.m.sets[2]=[101,77];x.m.sa=2;delete x.m.lv;localStorage.setItem('dominox_offline_v1',JSON.stringify(D.db));window.dispatchEvent(new StorageEvent('storage',{key:'dominox_offline_v1'}));});
 await p.waitForTimeout(900);
 const pop=await p.evaluate(()=>{const e=document.querySelector('#tvPop.on');return e?e.textContent:'';});
 T(/HASIL BARU/.test(pop)&&/Perebutan Juara 3/.test(pop)&&/menang/.test(pop)&&/101–77/.test(pop),'pop-up HASIL BARU muncul: '+pop.slice(0,90));
 if(SHOT)await p.screenshot({path:SHOT+'t24-popup.png'});
 const tk2=await p.evaluate(()=>document.querySelector('#tv .tv-tick2').textContent);
 T(!/63–48/.test(tk2)&&/Perebutan Juara 3/.test(tk2),'teks berjalan diperbarui (LIVE hilang, hasil baru masuk)');
 await p.waitForTimeout(6900);
 T(!(await p.$('#tvPop.on')),'pop-up hilang setelah 6 detik');
 // final selesai
 await p.evaluate(()=>{const D=window.__dxo,t=D.db.tours[0],R=D.resolveKO(t),x=R.rounds[R.rounds.length-1][0];
  Object.assign(x.m,{st:'done',sets:[[101,90],[95,101],null],sa:1,sb:1,aggA:196,aggB:191,agg:true,w:'a',pa:x.a,pb:x.b,at:Date.now()});
  localStorage.setItem('dominox_offline_v1',JSON.stringify(D.db));window.dispatchEvent(new StorageEvent('storage',{key:'dominox_offline_v1'}));});
 await p.waitForTimeout(1800);
 const cb=await p.evaluate(()=>{const e=document.querySelector('#tvCeleb.on');const D=window.__dxo,t=D.db.tours[0],R=D.resolveKO(t);return {tx:e?e.textContent:'',champ:R.champ&&t.parts.find(q=>q.id===R.champ).name,conf:e?e.querySelectorAll('i').length:0};});
 T(cb.tx&&cb.tx.indexOf(cb.champ)>=0&&/JUARA 1/.test(cb.tx)&&/Juara 2/.test(cb.tx)&&/Juara 3/.test(cb.tx),'layar perayaan juara: '+cb.champ);
 T(cb.conf>=60,'konfeti ada ('+cb.conf+')');
 if(SHOT)await p.screenshot({path:SHOT+'t24-juara.png'});
 await p.waitForTimeout(14500);
 T(!(await p.$('#tvCeleb.on')),'perayaan selesai setelah 15 detik, kembali ke rotasi');
 if(SHOT){await p.waitForTimeout(1000);await p.screenshot({path:SHOT+'t24-tekberjalan.png'});}
 // buka ulang layar TV: tidak merayakan ulang juara lama
 await p.evaluate(()=>{location.hash='';});await p.waitForTimeout(500);
 T(!(await p.$('#tvPop'))&&!(await p.$('#tvCeleb')),'keluar TV: pop-up & perayaan dibersihkan');
 await p.evaluate(()=>{location.hash='#tv';});await p.waitForTimeout(1200);
 T(!(await p.$('#tvCeleb.on'))&&!(await p.$('#tvPop.on')),'buka ulang TV: juara lama tidak dirayakan ulang');
 T(E.length===0,'tanpa error JS '+JSON.stringify(E));
 console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})();
