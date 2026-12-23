// T28: uji server Tim Panitia (login Google tiruan, hanya di server lokal dengan TEST_GOOGLE=1)
const B=process.env.API||'http://127.0.0.1:8787';let n=0,ok=0;
const T=(c,m,x)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m+(c||x===undefined?'':' — '+JSON.stringify(x)));};
async function call(path,body,tok){const r=await fetch(B+path,{method:'POST',headers:Object.assign({'content-type':'application/json'},tok?{'x-dxo-sesi':tok}:{}),body:JSON.stringify(body)});const t=await r.text();let j=null;try{j=t?JSON.parse(t):null;}catch(e){}return {s:r.status,j};}
const rpc=(fn,a,tok)=>call('/rest/v1/rpc/'+fn,a,tok);
const login=async e=>(await call('/auth/google',{credential:'uji:'+e})).j;
(async()=>{
 const room='DXTIMPANIT22',adm='kunciadminutama1',R={p_room:room};
 await rpc('dxo_room_create',{p_room:room,p_admin:adm,p_tid:'t1',p_name:'Uji Tim',p_snap:{id:'t1',name:'Uji Tim'}});
 let r=await rpc('dxo_push',{p_room:room,p_dev:'x',p_payload:{v:1}});T(r.s===200,'ruang lama (belum aktif Tim Panitia) tetap terbuka tanpa login');
 const A=await login('Super@Gmail.com'),B1=await login('skor1@gmail.com'),C=await login('asing@gmail.com'),TV=await login('tv@gmail.com');
 T(A&&/^[a-f0-9]{48}$/.test(A.token)&&A.email==='super@gmail.com','login Google → sesi dibuat, email huruf kecil');
 r=await call('/auth/google',{credential:'bukan.token.asli'});T(r.s>=400,'token Google palsu ditolak',r);
 r=await rpc('dxo_room_claim',{p_room:room,p_admin:'kuncisalah99'},A.token);T(r.s===403,'aktifkan Tim Panitia tanpa kunci admin utama ditolak');
 r=await rpc('dxo_room_claim',{p_room:room,p_admin:adm});T(r.s===401,'aktifkan tanpa login ditolak');
 r=await rpc('dxo_room_claim',{p_room:room,p_admin:adm},A.token);T(r.s===200&&r.j.role==='owner','HP pembuat + login → jadi Super Admin',r.j);
 r=await rpc('dxo_room_claim',{p_room:room,p_admin:adm},C.token);T(r.s===409,'akun lain tidak bisa merebut Super Admin');
 r=await rpc('dxo_push',{p_room:room,p_dev:'x',p_payload:{v:1}});T(r.s===401&&/masuk dengan akun Google/.test(r.j.message),'setelah aktif: kirim tanpa login ditolak',r.j);
 r=await rpc('dxo_pull',{p_room:room,p_after:0});T(r.s===401,'setelah aktif: tarik data tanpa login ditolak');
 r=await rpc('dxo_room_get',R,C.token);T(r.s===403&&/belum terdaftar/.test(r.j.message),'akun bukan anggota tidak bisa gabung',r.j);
 r=await rpc('dxo_team_set',{p_room:room,p_email:'skor1@gmail.com',p_role:'skor',p_tables:[1,2,3]},B1.token);T(r.s===403,'anggota biasa tidak bisa mengatur tim');
 r=await rpc('dxo_team_set',{p_room:room,p_email:'SKOR1@gmail.com',p_role:'skor',p_tables:[1,2,3],p_name:'Budi'},A.token);T(r.s===200,'Super Admin menambah Operator Skor');
 await rpc('dxo_team_set',{p_room:room,p_email:'tv@gmail.com',p_role:'tv'},A.token);
 r=await rpc('dxo_team_set',{p_room:room,p_email:'bukan-email',p_role:'skor'},A.token);T(r.s===400,'email tidak valid ditolak');
 r=await rpc('dxo_team_set',{p_room:room,p_email:'x@gmail.com',p_role:'raja'},A.token);T(r.s===400,'peran tidak dikenal ditolak');
 r=await rpc('dxo_team_list',R,A.token);T(r.s===200&&r.j.length===2&&r.j[0].email==='skor1@gmail.com'&&r.j[0].tables.join()==='1,2,3','daftar tim terbaca Super Admin',r.j);
 r=await rpc('dxo_me',R,B1.token);T(r.j.owned&&r.j.role==='skor'&&r.j.tables.length===3&&r.j.name==='Budi','peran anggota terbaca (Operator Skor, meja 1-3)',r.j);
 r=await rpc('dxo_me',R,C.token);T(r.j.owned&&r.j.role===null,'akun asing: tanpa peran');
 r=await rpc('dxo_push',{p_room:room,p_dev:'b',p_payload:{v:1,m:[1]}},B1.token);T(r.s===200,'anggota tim bisa mengirim perubahan');
 r=await rpc('dxo_pull',{p_room:room,p_after:0},TV.token);T(r.s===200&&r.j.length>=2,'Layar TV bisa menarik data');
 r=await rpc('dxo_push',{p_room:room,p_dev:'tv',p_payload:{v:1}},TV.token);T(r.s===403,'Layar TV tidak bisa mengirim perubahan');
 r=await rpc('dxo_room_get',R,B1.token);T(r.s===200&&r.j[0].snap.name==='Uji Tim','anggota bisa gabung (ambil salinan turnamen)');
 r=await rpc('dxo_team_del',{p_room:room,p_email:'skor1@gmail.com'},A.token);r=await rpc('dxo_push',{p_room:room,p_dev:'b',p_payload:{v:1}},B1.token);T(r.s===403,'anggota dicabut → langsung tidak bisa mengirim');
 r=await rpc('dxo_room_create',{p_room:room,p_admin:adm,p_tid:'t1',p_name:'x',p_snap:{}});T(r.s===409,'ruang ber-Tim Panitia tidak bisa ditimpa ulang');
 r=await call('/auth/logout',{},C.token);r=await rpc('dxo_me',R,C.token);T(r.j.email===null,'keluar → sesi tidak berlaku lagi');
 r=await rpc('dxo_room_release',R,B1.token);T(r.s===403,'hanya Super Admin yang bisa menonaktifkan');
 r=await rpc('dxo_room_release',R,A.token);r=await rpc('dxo_push',{p_room:room,p_dev:'x',p_payload:{v:1}});T(r.s===200,'dinonaktifkan → kembali terbuka dengan kode');
 r=await fetch(B+'/rest/v1/rpc/dxo_me',{method:'OPTIONS'});T(/x-dxo-sesi/.test(r.headers.get('access-control-allow-headers')||''),'CORS mengizinkan header sesi');
 console.log('HASIL: '+ok+'/'+n+' lulus');})();
