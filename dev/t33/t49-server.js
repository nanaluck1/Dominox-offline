// T33: uji server — wewenang peran, hapus/pulihkan, link publik. API=http://127.0.0.1:8787 (wrangler dev --var TEST_GOOGLE:1)
const B=process.env.API||'http://127.0.0.1:8787';let n=0,ok=0;
const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,400)));};
async function call(path,body,tok){const r=await fetch(B+path,{method:'POST',headers:Object.assign({'content-type':'application/json'},tok?{'x-dxo-sesi':tok}:{}),body:JSON.stringify(body)});const t=await r.text();let j=null;try{j=t?JSON.parse(t):null;}catch(e){}return {s:r.status,j};}
const rpc=(fn,a,tok)=>call('/rest/v1/rpc/'+fn,a,tok),u=Date.now().toString(36),em=x=>x+u+'@gmail.com',login=async x=>(await call('/auth/google',{credential:'uji:'+em(x)})).j.token;
const rc=()=>'DX'+Array.from({length:10},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
const h32=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36)+'.'+s.length;},F=['st','sa','sb','w','sets','aggA','aggB','agg','ta','pa','pb'],rh=m=>h32(JSON.stringify(F.map(f=>m&&m[f]!=null?m[f]:null))),H=x=>h32(JSON.stringify(x)),cp=x=>JSON.parse(JSON.stringify(x));
(async()=>{const O=await login('o'),R={};for(const r of ['admin','skor','peserta','wasit','zona','tv','luar'])R[r]=await login(r);
 const room=rc(),adm='kunciadmin'+u,mt=(id,g,tb)=>({id,stage:'group',group:g,round:1,no:1,a:'p1',b:'p2',tb,st:'pending'}),ko=(id,tb)=>({id,r:1,i:0,pa:null,pb:null,tb,st:'pending'});
 const snap={id:'t'+u,name:'Piala',tables:4,zg:{A:0,B:1},parts:[{id:'p1',name:'Budi “é”',group:'A'},{id:'p2',name:'Ani',group:'A'},{id:'p3',name:'Cici',group:'B'}],matches:[mt('m1','A',1),mt('m2','A',2),mt('m3','B',3)],ko:{size:4,rounds:[[ko('k1',1),ko('k2',2)],[ko('k3',null)]]},kos:[{size:2,rounds:[[ko('z0',1)]]},{size:2,rounds:[[ko('z1',3)]]}],wait:[]};
 await rpc('dxo_room_create',{p_room:room,p_admin:adm,p_tid:snap.id,p_name:snap.name,p_snap:snap},O);await rpc('dxo_room_claim',{p_room:room,p_admin:adm},O);
 const set=(r,o)=>rpc('dxo_team_set',Object.assign({p_room:room,p_email:em(r),p_role:r},o),O);
 await set('admin');await set('skor',{p_tables:[1,2]});await set('wasit',{p_tables:[1]});await set('peserta');await set('tv');await set('zona',{p_z:0});
 let last=0;const push=async(r,pl)=>{const x=await rpc('dxo_push',{p_room:room,p_dev:'d-'+r,p_payload:Object.assign({v:1},pl),p_v:2},r==='o'?O:R[r]);if(x.s!==200)return {err:x.s,j:x.j};const g=await rpc('dxo_pull',{p_room:room,p_after:x.j.id-1,p_limit:5},O),P=g.j.find(e=>e.id===x.j.id).payload;last=x.j.id;return {cut:x.j.cut,P};};
 const m=id=>cp([...snap.matches,...snap.ko.rounds.flat(),...snap.kos.flatMap(k=>k.rounds.flat())].find(x=>x.id===id)),mb=(...L)=>Object.fromEntries(L.map(x=>[x.id,rh(x)])),done=(x,a,b)=>Object.assign(cp(x),{st:'done',sa:a,sb:b,at:Date.now()});
 let x,M1=m('m1'),d1=done(M1,21,5);
 x=await push('skor',{m:[d1],mb:mb(M1)});T(!x.cut.length&&x.P.m[0].sa===21,'skor: isi hasil di mejanya diterima',x);
 x=await push('skor',{m:[done(m('m3'),21,1)],mb:mb(m('m3'))});T(x.cut.length===1&&!x.P.m,'skor: meja di luar tugas dibuang',x);
 x=await push('skor',{m:[Object.assign(m('m2'),{a:'p3'})],mb:mb(m('m2'))});T(x.cut[0]==='jadwal'&&!x.P.m,'skor: ganti pasangan dibuang',x);
 x=await push('skor',{m:[Object.assign(m('m3'),{group:'A',tb:1,id:'baru'})]});T(!x.P.m&&x.cut[0]==='jadwal','skor: membuat partai dibuang',x);
 x=await push('skor',{mi:['m1'],w:[1],t:{name:'JAHAT',viol:[{id:'v1',sanksi:'denda'},{id:'v2',sanksi:'dq'}]},tc:['name']});T(!x.P.mi&&!x.P.w&&x.P.tc.length===0&&x.P.t.viol.length===1,'skor: pengaturan, susunan, antrean dibuang; denda diterima',x);
 x=await push('skor',{p:[],pb:Object.fromEntries(snap.parts.map(p=>[p.id,H(p)]))});T(!x.P.p,'skor: hapus peserta dibuang',x);
 x=await push('skor',{k:{'K:ko':null},kb:{}});T(!x.P.k&&x.cut[0]==='bagan','skor: hapus bagan dibuang',x);
 {const K=cp(snap.ko),b=mb(...K.rounds.flat());Object.assign(K.rounds[0][0],{st:'done',sa:9,sb:21,pa:'p1',pb:'p2',at:5});Object.assign(K.rounds[1][0],{st:'done',sa:1,sb:2,at:5});K.size=99;x=await push('skor',{k:{'K:ko':K},kb:b});const k=x.P.k['K:ko'];T(k.rounds[0][0].sa===9&&x.P.kb.k1!==rh(k.rounds[0][0])&&k.rounds[1][0].st==='pending'&&x.P.kb.k3===rh(k.rounds[1][0])&&k.size===4&&x.cut.length===1,'skor: bagan — partai mejanya diterima, partai lain dikembalikan',x);}
 x=await push('wasit',{m:[done(d1,1,21)],mb:mb(d1)});T(!x.P.m&&x.cut[0]==='koreksi skor','wasit: koreksi hasil yang sudah ada dibuang',x);
 x=await push('wasit',{m:[done(M1,1,21)],mb:mb(M1)});T(x.P.m&&!x.cut.length,'wasit: diisi bersamaan tetap diteruskan (jadi konflik di HP admin)',x);
 x=await push('wasit',{m:[done(m('m2'),3,21)],mb:mb(m('m2'))});T(!x.P.m,'wasit: meja lain dibuang',x);
 {const o=m('k2');const c=Object.assign(cp(o),{tb:1,live:true,calledAt:9});const K=cp(snap.ko);K.rounds[0][1]=c;await push('admin',{k:{'K:ko':K},kb:mb(...snap.ko.rounds.flat())});
  const stale=cp(snap.ko);stale.rounds[1][0].tb=4;await push('admin',{k:{'K:ko':stale},kb:mb(...snap.ko.rounds.flat())});
  const K2=cp(K);Object.assign(K2.rounds[0][1],{st:'done',sa:21,sb:2,at:10});x=await push('wasit',{k:{'K:ko':K2},kb:mb(...K.rounds.flat())});T(x.P.k['K:ko'].rounds[0][1].sa===21,'wasit: hasil di bagan diterima walau kiriman HP lain belum lengkap',x);}
 const pb=Object.fromEntries(snap.parts.map(p=>[p.id,H(p)])),P=cp(snap.parts);
 {const q=cp(P);q[0].here=true;q[0].hereAt=1;q[1].dq=true;q[2].group='A';q.push({id:'p9',name:'Baru'});x=await push('peserta',{p:q,pb});const y=x.P.p;T(y[0].here&&!y[1].dq&&y[2].group==='B'&&y[3].id==='p9'&&x.P.pb.p2===H(y[1]),'peserta: hadir & tambah diterima; DQ & pindah grup dikembalikan',x);T(x.cut.length===2,'peserta: jenis yang ditolak dilaporkan',x.cut);}
 x=await push('peserta',{p:[P[0]],pb});T(!('p3' in x.P.pb)&&x.cut.includes('hapus peserta'),'peserta: hapus peserta dibuat netral',x);
 x=await push('peserta',{m:[done(m('m2'),3,21)],mb:mb(m('m2'))});T(!x.P.m,'peserta: hasil dibuang',x);
 x=await push('zona',{m:[done(m('m2'),21,3),done(m('m3'),21,3)],mb:mb(m('m2'),m('m3')),t:{zg:{A:1,B:0},note:'x'},tc:['zg','note']});T(x.P.m.length===1&&x.P.m[0].id==='m2'&&x.P.tc.join()==='note','zona: hanya partai & pengaturan zonanya',x);
 {const a=cp(snap.kos[0]),b=cp(snap.kos[1]);a.rounds[0][0]=done(a.rounds[0][0],2,1);b.rounds[0][0]=done(b.rounds[0][0],2,1);x=await push('zona',{k:{'K:kos:0':a,'K:kos:1':b},kb:mb(m('z0'),m('z1'))});T(x.P.k['K:kos:0'].rounds[0][0].sa===2&&x.P.k['K:kos:1'].rounds[0][0].st==='pending','zona: bagan zona lain dikembalikan',x);}
 x=await push('zona',{m:[done(m('m3'),5,3)],mb:mb(m('m3'))});T(!x.P.m,'zona: pemalsuan pembagian zona sebelumnya tidak berpengaruh',x);
 x=await push('admin',{t:{name:'Baru'},tc:['name'],mi:['m1'],p:[]});T(x.P.mi&&x.P.t.name==='Baru'&&x.P.p&&!x.P.lim,'admin: tidak dibatasi',x);
 x=await push('tv',{});T(x.err===403,'TV ditolak');x=await push('luar',{});T(x.err===403,'akun luar ditolak');
 x=await rpc('dxo_push',{p_room:room,p_dev:'lama',p_payload:{v:1}},R.skor);T(typeof x.j==='number','aplikasi versi lama tetap menerima nomor biasa',x);
 x=await rpc('dxo_snap',{p_room:room,p_admin:adm,p_snap:snap,p_event:last},R.skor);T(x.s===403,'kunci HP pembuat tidak melewati peran');
 // salinan yang jauh
 await rpc('dxo_snap',{p_room:room,p_admin:'',p_snap:Object.assign(cp(snap),{matches:[d1,m('m2'),m('m3')]}),p_event:last},R.admin);x=await push('wasit',{m:[done(d1,1,21)],mb:mb(d1)});T(!x.P.m,'wasit: hasil di salinan juga diperiksa',x);
 // link publik
 const code='U'+u.toUpperCase().slice(-7),pd=(t,o,a)=>rpc('dxo_pub_set',Object.assign({p_code:code,p_admin:'',p_room:room,p_name:'x',p_data:{t}},o),a),get=async()=>(await rpc('dxo_pub_get',{p_code:code})).j;
 x=await pd('1',{p_admin:'kuncilink12',p_event:10},O);T(x.s===200&&(await get()).data.t==='1','link dibuat',x);
 x=await pd('2',{p_event:12},R.admin);T(x.s===200&&(await get()).data.t==='2','Admin dari HP lain bisa memperbarui link',x);
 x=await pd('lama',{p_event:11,p_admin:'kuncilink12'},O);T(x.j&&x.j.old&&(await get()).data.t==='2','data lebih lama tidak menimpa');
 for(const r of ['skor','luar'])T((await pd('j',{p_event:99},R[r])).s===403,'link: '+r+' ditolak');T((await pd('j',{p_event:99})).s===403,'link: tanpa login ditolak');T((await pd('j',{p_event:99,p_admin:'kuncilink12'},R.luar)).s===403,'link: kunci lama tanpa peran ditolak');
 {const c2='V'+code.slice(1);await rpc('dxo_pub_set',{p_code:c2,p_admin:'kuncilama12',p_name:'x',p_data:{}});x=await rpc('dxo_pub_set',{p_code:c2,p_admin:'',p_room:room,p_name:'x',p_data:{}},O);T(x.s===403,'link turnamen lain tidak bisa direbut');x=await rpc('dxo_pub_set',{p_code:c2,p_admin:'kuncilama12',p_name:'y',p_data:{}});T(x.s===200,'link lama (tanpa ruang) tetap jalan',x);}
 // hapus & pulihkan
 for(const r of ['admin','skor','luar'])T((await rpc('dxo_room_del',{p_room:room},R[r])).s===403,'hapus untuk semua: '+r+' ditolak');T((await rpc('dxo_room_del',{p_room:room})).s===401,'hapus tanpa login ditolak');
 x=await rpc('dxo_room_del',{p_room:room},O);T(x.s===200,'Super Admin menghapus');
 const G=await Promise.all([rpc('dxo_pull',{p_room:room,p_after:0},R.admin),rpc('dxo_push',{p_room:room,p_payload:{}},O),rpc('dxo_room_get',{p_room:room},O),rpc('dxo_snap',{p_room:room,p_admin:adm,p_snap:snap,p_event:9e9},O),rpc('dxo_room_create',{p_room:room,p_admin:adm,p_snap:snap},O),rpc('dxo_me',{p_room:room},O),rpc('dxo_room_claim',{p_room:room,p_admin:adm},O)]);T(G.every(g=>g.s===410),'setelah dihapus: semua akses dijawab 410',G.map(g=>g.s));
 T((await get()).closed,'link publiknya ikut tertutup');T((await rpc('dxo_my_rooms',{},R.admin)).j.length===0,'hilang dari daftar akun panitia');
 x=await rpc('dxo_my_trash',{},O);T(x.j.length===1&&x.j[0].until-x.j[0].deleted===30*864e5,'masuk tempat sampah Super Admin',x);T((await rpc('dxo_my_trash',{},R.admin)).j.length===0,'tidak tampil di tempat sampah orang lain');
 T((await rpc('dxo_room_restore',{p_room:room},R.admin)).s===403,'pulihkan: selain Super Admin ditolak');await rpc('dxo_room_restore',{p_room:room},O);
 T((await rpc('dxo_my_rooms',{},R.admin)).j.length===1&&(await get()).data.t==='2','dipulihkan: turnamen, tim, dan link kembali');
 // pembersihan permanen (SQLite memori)
 {const {DatabaseSync}=require('node:sqlite'),q=new DatabaseSync(':memory:'),st=sql=>{let a=[];const o={bind:(...x)=>{a=x;return o;},run:async()=>q.prepare(sql).run(...a)};return o;},DB={prepare:st,batch:async L=>{for(const x of L)await x.run();}};
  const w=(await import('data:text/javascript;base64,'+require('fs').readFileSync(__dirname+'/../../server/cloudflare/worker.js').toString('base64'))).default;await w.scheduled({}, {DB});const t=Date.now(),D=864e5;
  q.exec(`INSERT INTO rooms (room,snap,owner,name,deleted) VALUES ('L','{}','e','n',${t-31*D}),('B','{}','e','n',${t-29*D}),('H','{}','e','n',NULL);INSERT INTO events (room,payload,at) VALUES ('L','{}',${t}),('B','{}',${t}),('H','{}',${t});INSERT INTO team (room,email,role) VALUES ('L','x','skor'),('H','x','skor');INSERT INTO pubs (code,admin,room) VALUES ('PL','a','L'),('PH','a','H'),('PN','a',NULL)`);await w.scheduled({}, {DB});
  const g=s=>q.prepare(s).all().map(x=>Object.values(x).join(':')).join();T(g('SELECT room FROM events ORDER BY room')==='B,H'&&g('SELECT room FROM team')==='H'&&g('SELECT code FROM pubs ORDER BY code')==='PH,PN'&&g("SELECT room,snap IS NULL,owner IS NULL,deleted IS NULL FROM rooms ORDER BY room")==='B:0:0:0,H:0:0:1,L:1:1:0','hapus permanen hanya yang > 30 hari; kode ruang tetap tercatat',g('SELECT room,snap,owner,deleted FROM rooms'));}
 console.log('HASIL: '+ok+'/'+n+' lulus');process.exit(ok===n?0:1);})().catch(e=>{console.log(e);process.exit(1);});
