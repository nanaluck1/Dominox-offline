// T33: hapus untuk semua HP + pulihkan, penolakan server, link publik dari HP kedua. Butuh wrangler dev lokal.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');const FILE=process.env.F||'i33.html',SHOT=process.env.SHOT,u=Date.now().toString(36),W=(p,m)=>p.waitForTimeout(m);
let n=0,ok=0;const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,400)));};
(async()=>{const b=await chromium.launch(),errs=[];const mk=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2});await c.addInitScript(()=>localStorage.setItem('dxo_g_uji','1'));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8765/'+FILE);await W(p,400);return p;};
const login=async(p,e)=>{await p.evaluate(()=>window.DX.gLogin());await p.waitForSelector('#gU');await p.fill('#gU',e+u+'@gmail.com');await p.click('.dlg [data-y]');await W(p,2200);};
const D=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.name.startsWith('Piala'));return (new Function('D','db','t',s))(D,db,t);},s),now=async p=>{await p.evaluate(()=>window.DX.syNow());await W(p,700);},ada=p=>D(p,"return !!t"),toast=p=>p.textContent('#toast');
const rpc=(p,f,a)=>p.evaluate(async([f,a])=>{const s=JSON.parse(localStorage.getItem('dxo_gs')||'{}');const r=await fetch('http://127.0.0.1:8787/rest/v1/rpc/'+f,{method:'POST',headers:{'content-type':'application/json','x-dxo-sesi':s.token||''},body:JSON.stringify(a)});return r.json();},[f,a]);
const O=await mk();await D(O,"db.tours.unshift({id:'T1',name:'Piala',format:'league',cycle:'1',pts:'3-1-0',tables:3,parts:[1,2,3,4].map(i=>({id:'P'+i,name:'P'+i,group:'A'})),matches:[],ko:null});db.cur='T1';D.genSchedule(db.tours[0]);db.tours[0].matches.forEach((m,i)=>{m.tb=i%2+1;});D.save();");
await login(O,'o');const room=await D(O,"return t.sync.room"),set=(r,o)=>rpc(O,'dxo_team_set',Object.assign({p_room:room,p_email:r+u+'@gmail.com',p_role:r},o||{}));await set('admin');await set('skor',{p_tables:[1]});
const [A,S,O2]=await Promise.all([mk(),mk(),mk()]);await Promise.all([login(A,'admin'),login(S,'skor'),login(O2,'o')]);T(await ada(A)&&await ada(S)&&await ada(O2),'turnamen muncul di HP Admin, Operator, dan HP kedua Super Admin');
await Promise.all([A,S,O2].map(p=>D(p,"db.cur=t.id;D.render();")));
// operator normal: tidak ada penolakan
await D(S,"var m=t.matches[0];m.st='done';m.sa=21;m.sb=5;m.at=Date.now();D.save();");await now(S);await now(O);T(await D(O,"return t.matches[0].sa")===21&&!/Ditolak/.test(await toast(S)),'Operator Skor: hasil di mejanya masuk',await toast(S));
// operator yang mengakali aplikasi: ubah data langsung tanpa pemeriksaan di HP
await S.evaluate(()=>{const t=window.__dxo.db.tours[0];const m=t.matches[1];m.st='done';m.sa=1;m.sb=21;m.at=Date.now();t.matches[2].st='done';t.matches[2].sa=21;t.matches[2].sb=3;t.matches[2].at=Date.now();});
let ts='';for(let i=0;i<35&&!/Ditolak server/.test(ts);i++){await W(S,200);ts=await toast(S);}await now(O);T(await D(O,"return t.matches[1].st")!=='done'&&await D(O,"return t.matches[2].sa")===21,'server: hasil meja lain ditolak, meja sendiri tetap masuk');
T(await D(S,"return t.matches[1].st!=='done'&&t.matches[2].sa===21&&t.matches[0].sa===21"),'HP operator kembali ke isi server, hasil sah tidak hilang',await D(S,"return t.matches.slice(0,3)"));T(/Ditolak server/.test(ts),'operator diberi tahu alasannya',ts);
await now(S);await now(S);T(!/Ditolak/.test(await toast(S))&&/TERSINKRON/.test(await S.textContent('#onPill')),'sesudahnya normal lagi',[await toast(S),await S.textContent('#onPill')]);
// link publik
await O.evaluate(()=>window.DX.pubOn());await W(O,900);await now(O);const code=await D(O,"return t.pub.code"),pub=()=>rpc(O,'dxo_pub_get',{p_code:code});await now(A);await now(S);T((await pub()).data&&!!code,'link publik dibuat');
await O.context().setOffline(true);await D(A,"var m=t.matches[3];m.st='done';m.sa=21;m.sb=17;m.at=Date.now();D.save();");await now(A);await A.evaluate(()=>{window.DX.go('home');window.DX.pubNow();});await W(A,900);
{const d=JSON.stringify((await O2.evaluate(async c=>(await fetch('http://127.0.0.1:8787/rest/v1/rpc/dxo_pub_get',{method:'POST',body:JSON.stringify({p_code:c})})).json(),code)).data);T(/"17"/.test(d),'HP pembuat link mati: HP Admin memperbarui link',d.slice(0,200));}
T(await S.evaluate(()=>{window.DX.go('lain');return !document.querySelector('[onclick="DX.pubNow()"]');}),'Operator tidak melihat tombol pengelola link');
await O.context().setOffline(false);await now(O);
// hapus
A.evaluate(()=>window.DX.delTour());await W(A,300);T(/dari HP ini/.test(await A.textContent('.dlg'))&&!(await A.$('.dlg [data-all]')),'Admin hanya bisa menghapus dari HP sendiri');await A.click('.dlg [data-n]');
O.evaluate(()=>window.DX.delTour());await W(O,300);if(SHOT)await O.screenshot({path:SHOT+'t33-hapus.png'});await O.click('.dlg [data-c]');await W(O,200);T(await ada(O),'Batal: tidak ada yang dihapus');
await O2.context().setOffline(true);await D(A,"t.venue='x';D.save();");
O.evaluate(()=>window.DX.delTour());await W(O,300);await O.click('.dlg [data-all]');await W(O,1500);T(!(await ada(O)),'Super Admin: terhapus di HP-nya');
await now(A);await W(A,600);for(let i=0;i<40&&await ada(S);i++)await W(S,200);/* operator tidak boleh menekan sinkron sekarang: tunggu jadwal 6 detik */T(!(await ada(A))&&!(await ada(S)),'hilang juga di HP Admin dan Operator');T(/dihapus oleh Super Admin/.test(await toast(A)),'HP lain diberi tahu',await toast(A));
if(SHOT)await A.screenshot({path:SHOT+'t33-hp-lain.png'});
await O2.context().setOffline(false);await now(O2);await W(O2,900);T(!(await ada(O2)),'HP yang tadi tanpa sinyal ikut terhapus saat online');T((await pub()).closed===true,'link publik tertutup');
await Promise.all([O,A].map(p=>p.reload()));await W(O,2600);T(!(await ada(O))&&!(await ada(A)),'dibuka ulang: tidak muncul lagi');
// pulihkan
await O.evaluate(()=>{window.DX.go('lain');});await O.click('text=Data & backup');await W(O,300);if(SHOT)await O.screenshot({path:SHOT+'t33-sampah.png'});T(await O.isVisible('text=Tempat sampah'),'Tempat sampah tampil');await O.click('text=Pulihkan >> nth=0');await W(O,1500);
T(await D(O,"return !!t&&t.matches[0].sa===21&&t.matches[2].sa===21&&t.matches[3].sb===17"),'dipulihkan lengkap dengan hasilnya');
await Promise.all([A,S].map(p=>p.evaluate(()=>window.DX.acNow())));await W(A,1500);T(await ada(A)&&await ada(S),'muncul lagi otomatis di HP panitia');T(!!(await pub()).data,'link publik hidup lagi');
await D(A,"db.cur=t.id;t.venue='Balai';D.save();");await now(A);await now(O);T(await D(O,"return t.venue")==='Balai','setelah dipulihkan sinkron jalan',await D(O,"return t.venue"));
// hapus dari HP ini saja
await D(O,"db.cur=t.id;D.render();");O.evaluate(()=>window.DX.delTour());await W(O,300);await O.click('.dlg [data-hp]');await W(O,900);await now(A);T(!(await ada(O))&&await ada(A),'"HP ini saja": HP lain tidak terpengaruh');
T(!errs.length,'tanpa error JS',errs);console.log('HASIL: '+ok+'/'+n+' lulus');await b.close();process.exit(ok===n?0:1);})().catch(e=>{console.log(e);process.exit(1);});
