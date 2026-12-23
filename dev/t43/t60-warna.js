// T43: tanda Tim Merah / Tim Biru di halaman publik (jawaban server tiruan).
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const SHOT=process.env.SHOT||'';
let n=0,ok=0;const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,500)));};
(async()=>{const b=await chromium.launch(),errs=[],p=await(await b.newContext({serviceWorkers:'block',viewport:{width:390,height:900}})).newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(e.message));
const mt=o=>Object.assign({l:'Semifinal',a:['Naga Hitam','Klub A'],b:['Garuda Sakti',''],sa:'',sb:'',w:0,lv:null,tb:0,at:1,s:0,dt:''},o);
const ms=[mt({tb:2}),mt({a:['Elang',''],b:['Rajawali','']}),mt({s:1,tb:1,lv:[20,33,1,0,0,[],3]}),mt({s:2,sa:'0',sb:'2',w:2,dt:'50–101 · 60–101'})];
await p.route('**/dxo_pub_get',r=>r.fulfill({json:{name:'Piala',at:Date.now(),closed:false,data:{v:2,name:'Piala Uji',g:[],tbs:2,ms,ko:[{lb:'',r:[{n:'Semifinal',m:[ms[1],{bye:1,a:['Bebas','']}]}],th:null,ch:'',ru:'',tw:''}]}}}));
await p.goto('http://127.0.0.1:8765/k.html?c=ABCD2345');await p.waitForTimeout(900);
const baca=()=>p.$$eval('#out .mc',x=>x.map(c=>[...c.querySelectorAll('.sd')].map(s=>[(s.querySelector('.tm')||{}).textContent||'',s.querySelector('.nm').textContent,s.className])));
const cek=k=>k.length&&k.every(c=>c.length===2&&c[0][0]==='MERAH'&&c[1][0]==='BIRU');
let k=await baca();T(cek(k)&&k.length===2,'LIVE & Hasil: tanda merah dan biru',k);T(k.some(c=>/ w /.test(c[1][2]+' ')),'pemenang tetap ditandai',k);
await p.click('[data-t="j"]');await p.waitForTimeout(200);k=await baca();T(cek(k)&&k.length===2&&/Naga Hitam/.test(k[0][0][1])&&/Garuda/.test(k[0][1][1]),'Jadwal: tim pertama merah, kedua biru',k);if(SHOT)await p.screenshot({path:SHOT+'t43-jadwal.png'});
T(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'tidak melebar di HP');
await p.fill('#q','garuda');await p.waitForTimeout(500);k=await baca();T(k.length===1&&cek(k),'pencarian nama tetap jalan',k);await p.fill('#q','');await p.waitForTimeout(400);
await p.click('[data-t="b"]');await p.waitForTimeout(200);k=await baca();T(cek([k[0]])&&k[1].length===1&&k[1][0][0]==='','Bagan: ada tanda, BYE tanpa warna',k);
T(!errs.length,'tanpa error JS',errs);console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1);});
