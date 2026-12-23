// T32: dua HP mengubah data saat salah satunya tanpa sinyal → hasil akhir harus SAMA. Butuh wrangler dev lokal (lihat dev/t30/README.md)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FILE=process.env.F||'i32.html',u=Date.now().toString(36),W=(p,m)=>p.waitForTimeout(m);
let n=0,ok=0;const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c?'':' — '+JSON.stringify(x).slice(0,400)));};
(async()=>{const b=await chromium.launch(),errs=[];const mk=async()=>{const c=await b.newContext({serviceWorkers:'block'});await c.addInitScript(()=>localStorage.setItem('dxo_g_uji','1'));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,400);return p;};
const login=async p=>{await p.evaluate(()=>window.DX.gLogin());await p.waitForSelector('#gU');await p.fill('#gU','d'+u+'@gmail.com');await p.click('.dlg [data-y]');await W(p,2300);};
const D=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db;return (new Function('D','db','t',s))(D,db,db.tours[0]);},s),now=async p=>{await p.evaluate(()=>window.DX.syNow());await W(p,650);};
const A=await mk(),B=await mk();await D(A,"db.tours.unshift({id:'T1',name:'Uji',venue:'-',note:'lama',format:'league',cycle:'1',pts:'3-1-0',tables:2,parts:[1,2,3,4].map(i=>({id:'P'+i,name:'P'+i,group:'A'})),wait:[],matches:[],ko:null});db.cur='T1';D.genSchedule(db.tours[0]);D.save();");
await login(A);await login(B);await now(B);
const beda=async(a,bb,mid)=>{await B.context().setOffline(true);await D(B,bb+'D.save();');await D(A,a+'D.save();');await now(A);if(mid)await mid();await B.context().setOffline(false);for(let i=0;i<3;i++){await now(B);await now(A);}};
const all="const o=JSON.parse(JSON.stringify(t));delete o.sync;delete o.zsync;const s=x=>Array.isArray(x)?x.map(s):x&&typeof x==='object'?Object.keys(x).sort().reduce((r,k)=>(r[k]=s(x[k]),r),{}):x;return JSON.stringify(s(o));";
const sama=async m=>{const a=await D(A,all),c=await D(B,all);let i=0;while(i<a.length&&a[i]===c[i])i++;T(a===c,m+': isi kedua HP sama persis',[a.slice(Math.max(0,i-60),i+80),c.slice(Math.max(0,i-60),i+80)]);};
await beda("t.venue='Balai';","t.tables=9;");const v=await D(A,"return [t.venue,t.tables]");T(v[0]==='Balai'&&v[1]===9,'dua pengaturan berbeda: keduanya dipakai',v);await sama('pengaturan berbeda');
await beda("t.venue='Dari A';","t.venue='Dari B';");T(await D(A,"return t.venue")==='Dari B','pengaturan yang sama: yang terakhir terkirim dipakai',await D(A,"return t.venue"));await sama('pengaturan sama');
await beda("delete t.note;","t.tables=5;");T(await D(B,"return t.note===undefined&&t.tables===5"),'pengaturan yang dikosongkan ikut terkirim');await sama('pengaturan dikosongkan');
await beda("t.parts[0].name='A1';t.parts[1].club='Klub A';t.parts[0].paid=true;t.parts[0].paidAt=Date.now();","t.parts[0].name='B1';t.parts[0].here=true;t.parts[0].hereAt=Date.now();t.parts[2].name='B3';");
const p=await D(A,"return t.parts");T(p[0].name==='B1'&&p[0].paid&&p[0].here&&p[1].club==='Klub A'&&p[2].name==='B3','peserta sama diubah di dua HP: digabung',p);await sama('peserta');
await beda("t.wait=[{id:'wa',name:'WA'}];","t.wait=[{id:'wb',name:'WB'}];");await sama('daftar tunggu');
await beda("var m=t.matches[0];m.st='done';m.sa=21;m.sb=5;m.at=Date.now();","var m=t.matches[1];m.st='done';m.sa=9;m.sb=21;m.at=Date.now();t.venue='X';");T(await D(B,"return t.matches[0].sa===21&&t.matches[1].sa===9"),'skor partai berbeda: keduanya masuk');await sama('skor');
// sinkron dimatikan di satu HP, diubah, dinyalakan lagi
const room=await D(A,"return t.sync.room");await B.evaluate(r=>localStorage.setItem('dxo_syoff_'+r,'1'),room);await D(B,"t.tables=7;D.save();");await D(A,"t.venue='Baru';D.save();");await now(A);
await B.evaluate(()=>window.DX.syToggle());for(let i=0;i<3;i++){await now(B);await now(A);}
T(await D(A,"return t.tables===7&&t.venue==='Baru'"),'sinkron dinyalakan lagi: perubahan selama mati ikut terkirim',await D(A,"return [t.tables,t.venue]"));await sama('sinkron dinyalakan lagi');
// tidak saling mengirim tanpa henti
for(const q of [A,B])q.on('request',r=>{if(/dxo_push/.test(r.url())&&!/"ping":1/.test(r.postData()||''))q.__p=(q.__p||0)+1;});for(let i=0;i<3;i++){await now(B);await now(A);}
T(!A.__p&&!B.__p,'setelah sama tidak ada kiriman berulang',[A.__p,B.__p]);T(!errs.length,'tanpa error JS',errs);
console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})().catch(e=>{console.log(e);process.exit(1);});
