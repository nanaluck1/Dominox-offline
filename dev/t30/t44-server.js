// T30: uji server — daftar turnamen akun, salinan tidak mundur, pembersihan aman. API=http://127.0.0.1:8787 (wrangler dev --var TEST_GOOGLE:1)
const B=process.env.API||'http://127.0.0.1:8787';let n=0,ok=0;
const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x)));};
async function call(path,body,tok){const r=await fetch(B+path,{method:'POST',headers:Object.assign({'content-type':'application/json'},tok?{'x-dxo-sesi':tok}:{}),body:JSON.stringify(body)});const t=await r.text();let j=null;try{j=t?JSON.parse(t):null;}catch(e){}return {s:r.status,j};}
const rpc=(fn,a,tok)=>call('/rest/v1/rpc/'+fn,a,tok),login=async e=>(await call('/auth/google',{credential:'uji:'+e})).j.token;
const rc=()=>'DX'+Array.from({length:10},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join(''),u=Date.now().toString(36);
(async()=>{
 const A=await login('a'+u+'@gmail.com'),C=await login('c'+u+'@gmail.com'),r1=rc(),r2=rc(),adm='kunciadmin'+u;
 const mk=(room,tok)=>rpc('dxo_room_create',{p_room:room,p_admin:adm,p_tid:'t'+room,p_name:'N'+room,p_snap:{id:'t'+room,name:'N'+room}},tok);
 await mk(r1,A);await mk(r2);
 let r=await rpc('dxo_my_rooms',{});T(r.s===401,'daftar akun tanpa login ditolak');
 r=await rpc('dxo_my_rooms',{},A);T(r.s===200&&r.j.length===1&&r.j[0].room===r1&&r.j[0].role==='acct','turnamen yang dibuat saat login masuk daftar akun',r.j);
 r=await rpc('dxo_room_link',{p_room:r2,p_admin:'kuncisalah9'},C);T(r.s===403,'catat ke akun tanpa kunci pembuat ditolak');
 r=await rpc('dxo_room_link',{p_room:r2,p_admin:adm},A);T(r.j===true,'turnamen lama dicatat ke akun pembuat',r);
 r=await rpc('dxo_room_link',{p_room:r2,p_admin:adm},C);T(r.j===false,'akun lain tidak bisa merebut');
 r=await rpc('dxo_my_rooms',{},C);T(r.j.length===0,'akun lain tidak melihat turnamen itu');
 r=await rpc('dxo_push',{p_room:r1,p_dev:'x',p_payload:{v:1}});T(r.s===200,'tercatat di akun tidak mengunci: kode gabung tetap berlaku');const id=r.j;
 r=await rpc('dxo_snap',{p_room:r1,p_admin:'',p_snap:{id:'t'+r1,name:'BARU'},p_event:id},A);T(r.s===200,'HP kedua akun pemilik (tanpa kunci) boleh mengirim salinan',r);
 r=await rpc('dxo_snap',{p_room:r1,p_admin:'',p_snap:{id:'x',name:'JAHAT'},p_event:id+9},C);T(r.s===403,'akun lain tidak boleh mengirim salinan');
 r=await rpc('dxo_snap',{p_room:r1,p_admin:adm,p_snap:{id:'t'+r1,name:'LAMA'},p_event:0});r=await rpc('dxo_room_get',{p_room:r1});T(r.j[0].snap.name==='BARU'&&r.j[0].snap_event===id,'salinan lama tidak menimpa salinan baru',r.j);
 r=await rpc('dxo_room_claim',{p_room:r1,p_admin:''},C);T(r.s===403,'akun lain tidak bisa mengaktifkan Tim Panitia');
 r=await rpc('dxo_room_claim',{p_room:r1,p_admin:''},A);T(r.s===200&&r.j.role==='owner','HP kedua akun pemilik bisa mengaktifkan Tim Panitia',r);
 await rpc('dxo_team_set',{p_room:r1,p_email:'c'+u+'@gmail.com',p_role:'skor'},A);
 r=await rpc('dxo_my_rooms',{},C);T(r.j.length===1&&r.j[0].role==='skor','anggota Tim Panitia melihat turnamennya',r.j);
 r=await rpc('dxo_snap',{p_room:r1,p_admin:'',p_snap:{id:'x'},p_event:id+9},C);T(r.s===403,'Operator Skor tidak boleh mengirim salinan');
 // pembersihan harian: jalankan worker langsung di atas SQLite memori
 {const {DatabaseSync}=require('node:sqlite'),q=new DatabaseSync(':memory:'),st=sql=>{let a=[];const o={bind:(...x)=>{a=x;return o;},run:async()=>q.prepare(sql).run(...a)};return o;},DB={prepare:st,batch:async L=>{for(const x of L)await x.run();}};
  const w=(await import('data:text/javascript;base64,'+require('fs').readFileSync(__dirname+'/../../server/cloudflare/worker.js').toString('base64'))).default;await w.scheduled({}, {DB});
  q.exec("INSERT INTO rooms (room,snap_event) VALUES ('R',2);INSERT INTO rooms (room) VALUES ('N');INSERT INTO events (id,room,payload,at) VALUES (1,'R','{}',1),(2,'R','{}',1),(3,'R','{}',1),(4,'N','{}',1)");await w.scheduled({}, {DB});
  const L=q.prepare('SELECT id FROM events ORDER BY id').all().map(x=>x.id).join();T(L==='3,4','pembersihan harian: hanya menghapus perubahan yang sudah ada di salinan',L);}
 console.log('HASIL: '+ok+'/'+n+' lulus');process.exit(ok===n?0:1);})();
