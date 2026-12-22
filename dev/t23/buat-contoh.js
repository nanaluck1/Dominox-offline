const { chromium } = require('/opt/npm-tools/node_modules/playwright');const OUT='/tmp/claude-0/s/219260795495/scratchpad/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const E=[];
 for(const mode of ['live','selesai']){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:1280,height:720},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>E.push(e.message));
 await p.goto('http://127.0.0.1:8765/index-t23-layar.html');await p.waitForTimeout(400);
 const info=await p.evaluate(mode=>{const D=window.__dxo,db=D.db,N=32;
  db.tours.unshift({id:'TB',name:'Orado Cup 2026',format:'gko',cycle:'1',pts:'3-1-0',groups:8,qual:4,third:true,koSets:'bo3',orado:{on:true},parts:[],matches:[],ko:null,tables:0,date:'2026-12-22'});db.cur='TB';const t=db.tours[0];
  const P=['Andi / Budi','Cahyo / Dedi','Eko / Fajar','Gilang / Hadi','Imam / Joko','Kurnia / Lukman','Mamat / Nanang','Oki / Putra','Rudi / Slamet','Taufik / Udin','Wawan / Yanto','Zainal / Arif','Bayu / Candra','Dodi / Edi','Feri / Gani','Heru / Iwan','Jaka / Koko','Lutfi / Mul','Nur / Omar','Pandu / Rian','Sigit / Tono','Ucok / Vino','Wahyu / Yogi','Zaki / Agus','Bambang / Cecep','Darto / Eman','Firman / Gugun','Hendra / Ipul','Jajang / Kosim','Lili / Maman','Nandar / Opik','Parto / Roni'];
  const C=['PB Garuda','Domino Jaya','Kartu Sakti','Balak Enam','PD Merdeka','Sinar Kartu','Gaplek Muda','Domino 45'];
  for(let i=0;i<N;i++)t.parts.push({id:'P'+i,name:P[i],club:C[(i*3)%8],group:'G'+String.fromCharCode(65+Math.floor(i/4))});
  D.genSchedule(t);t.matches.forEach((m,i)=>{m.st='done';m.sa=101;m.sb=40+(i%40);m.at=Date.now()-1e6;});D.buildKO(t);
  const nR=t.ko.rounds.length,stop=mode==='live'?2:nR;let k=0;
  for(let r=0;r<stop;r++){const R=D.resolveKO(t);R.rounds[r].forEach((x,i)=>{if(!x.a||!x.b)return;const m=x.m;m.st='done';m.sa=2;m.sb=(i+r)%2;m.pa=x.a;m.pb=x.b;m.at=Date.now()-1e5+(k++);});}
  if(mode==='live'){const R=D.resolveKO(t);const a=R.rounds[2];a[0].m.lv={a:63,b:48,s:2,wa:1,wb:0,n:7,at:Date.now()};a[3].m.lv={a:27,b:35,s:1,wa:0,wb:0,n:3,at:Date.now()};}
  else{const R=D.resolveKO(t);const th=R.third;if(th&&th.a&&th.b){th.m.st='done';th.m.sa=2;th.m.sb=1;th.m.pa=th.a;th.m.pb=th.b;th.m.at=Date.now();}}
  D.save();const R=D.resolveKO(t);return {champ:R.champ,third:!!R.thirdW};},mode);
 await p.goto('http://127.0.0.1:8765/index-t23-layar.html#tv');await p.waitForTimeout(900);await p.click('[data-tv="pause"]',{force:true});
 for(let i=0;i<60;i++){const tt=await p.textContent('#tv .tv-ttl');if(/^Bagan/.test(tt))break;await p.click('[data-tv="next"]',{force:true});await p.waitForTimeout(120);}
 await p.waitForTimeout(500);await p.screenshot({path:OUT+'contoh-'+mode+'.png'});console.log(mode,JSON.stringify(info));await ctx.close();}
 console.log('err',E);await b.close();})();
