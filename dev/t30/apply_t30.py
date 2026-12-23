# T30: sinkron otomatis lewat akun Google + perbaikan salinan server (di atas T29)
# pakai: python3 apply_t30.py <index-t29> <out-index>
import sys,os
src,dst=sys.argv[1:3]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# salinan lengkap: dulu dikirim SEBELUM menarik perubahan HP lain tapi ditandai sudah memuatnya → sekarang setelah tarik
a=s.index("  var A=localStorage.getItem('dxo_adm_'+room);if(A){var c0=");b=s.index("\n return n;}\nfunction syApply(")
s=s[:a]+"  sySnapN(room,1);}"+s[b:]
R("async function syPush(t){",r'''function sySnapN(room,n){var k='dxo_snapcf_'+room,c=localStorage.getItem(k);try{localStorage.setItem(k,String((c==null?40:+c||0)+n));}catch(e){}}
function sySnapOk(t){var room=t.sync.room;if(localStorage.getItem('dxo_adm_'+room))return true;var i=gInfo(room),s=gSess();return !!(s&&i&&i.email===s.email&&(i.owned?(i.role==='owner'||i.role==='admin'):i.acct));}
/* dipanggil sesudah kirim + tarik: isi t sudah memuat semua perubahan s.d. syLast(room) */
async function sySnap(t){var room=t.sync.room,k='dxo_snapcf_'+room,n=+localStorage.getItem(k)||0,ka='dxo_snapat_'+room,ls=+localStorage.getItem(ka)||0;
 if(!n||!sySnapOk(t)||(n<40&&Date.now()-ls<600000))return;
 try{await rpc('dxo_snap',{p_room:room,p_admin:localStorage.getItem('dxo_adm_'+room)||'',p_snap:t,p_event:syLast(room)});localStorage.setItem(k,'0');localStorage.setItem(ka,String(Date.now()));}catch(e){}}
async function syPush(t){''')
R("last=r.id;});syLast(room,last);","last=r.id;});syLast(room,last);sySnapN(room,rows.filter(function(r){return r.dev!==devId()&&!(r.payload&&r.payload.ping);}).length);")
# satu turnamen yang ditolak server tidak lagi menghentikan turnamen lain; turnamen yang tidak dibuka diperiksa lebih jarang
R("SY.busy=true;var changed=0;","SY.busy=true;var changed=0,er='';SY.due=SY.due||{};")
R("try{for(var i=0;i<T.length;i++){var t=T[i];await gTick(t);",
  "try{for(var i=0;i<T.length;i++){var t=T[i],rm=t.sync.room,isC=t.id===db.cur;if(!isC&&Date.now()-(SY.due[rm]||0)<(acDone(t)?600000:60000)&&!Object.keys(syDiff(t).ch).length)continue;SY.due[rm]=Date.now();try{await gTick(t);")
R("changed+=await syPull(t);}SY.lastOk=Date.now();SY.err='';}","changed+=await syPull(t);await sySnap(t);}catch(e){if(isC||T.length===1)er=e.message||String(e);}}SY.err=er;if(!er)SY.lastOk=Date.now();}")
R("DX.syNow=function(){toast('Menyinkronkan…');","DX.syNow=function(){SY.due={};toast('Menyinkronkan…');")
# membuat ruang: kode baru dipasang ke turnamen hanya setelah server menerima; tidak dobel bila ditekan bersamaan
a=s.index("async function syCreate(t){");b=s.index("function syAdopt(t){")
s=s[:a]+r'''var SYMK={};
function syCreate(t){if(t.sync&&t.sync.room)return Promise.resolve(t.sync.room);var id=t.id;if(!SYMK[id])SYMK[id]=syCreate1(t).then(function(r){delete SYMK[id];return r;},function(e){delete SYMK[id];throw e;});return SYMK[id];}
async function syCreate1(t){var room='DX'+rndCode(10,'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'),adm=rndCode(28,'abcdefghijkmnopqrstuvwxyz23456789'),id=t.id,S=JSON.parse(JSON.stringify(t));
 S.sync={room:room,at:Date.now()};await rpc('dxo_room_create',{p_room:room,p_admin:adm,p_tid:id,p_name:t.name||'',p_snap:S});
 try{localStorage.setItem('dxo_adm_'+room,adm);localStorage.setItem('dxo_snapcf_'+room,'0');localStorage.setItem('dxo_snapat_'+room,String(Date.now()));}catch(e){}
 sigInit(S);syLast(room,0);var L=db.tours.find(function(x){return x.id===id;})||t;L.sync=S.sync;t.sync=S.sync;acMark(room);save(true);wsEnsure();return room;}
'''+s[b:]
# login → sinkron akun
R("render();if(cb)cb();}catch(e){toast('⚠ Gagal masuk: '","await acSync();render();if(cb)cb();}catch(e){toast('⚠ Gagal masuk: '")
R("filter(function(t){return t.sync&&gOf(t)&&gOf(t).role;});\n if(!vis)","filter(function(t){return t.sync&&((gOf(t)&&gOf(t).role)||acMine(t.sync.room));});\n if(!vis)")
R("try{localStorage.removeItem('dxo_gs');}catch(e){}try{google.","try{localStorage.removeItem('dxo_gs');}catch(e){}AC.list=null;AC.err='';try{google.")
# HP kedua milik akun yang sama juga boleh mengaktifkan Tim Panitia
R("else if(t.sync&&!localStorage.getItem('dxo_adm_'+t.sync.room))h+=","else if(t.sync&&!localStorage.getItem('dxo_adm_'+t.sync.room)&&!(info&&info.acct))h+=")
R(" h+=syCard(t);"," h+=acCard()+syCard(t);")
R("Untuk format zona, sinkron menyala otomatis saat turnamen dikirim ke admin zona.","Sinkron menyala otomatis setelah masuk dengan Google (kartu di atas).")
J=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'akun.js'),encoding='utf-8').read()
i=s.index("/* ================= T29: Login panitia");s=s[:i]+J+s[i:]
R("window.__dxo={","window.__dxo={ac:{sync:function(){return acSync();},state:AC,done:acDone},")
open(dst,'w',encoding='utf-8').write(s)
