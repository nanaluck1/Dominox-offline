# T29: "Login panitia" + pengajuan akses lewat akun Google (di atas T28)
# pakai: python3 apply_t29.py <index-t28> <k.html> <out-index> <out-k>
import sys
src,ksrc,dst,kdst=sys.argv[1:5]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# jendela dialog tampil di atas halaman pengunjung
R(".dlg{position:fixed;inset:0;z-index:70;",".dlg{position:fixed;inset:0;z-index:70;}body.vismode .dlg{z-index:400;}.dlg{")
# halaman depan: "Login panitia" + status pengajuan
R("'<button id=\"visAdm\" class=\"vis-adm\">Saya panitia / penyelenggara ›</button>';",
  "(panReqLocal()?'<button id=\"visWait\" class=\"vis-r\" style=\"margin:0 0 10px;max-width:420px;width:100%\"><b>⏳ Pengajuan panitia menunggu persetujuan</b><span>Lihat status ›</span></button>':'')+'<button id=\"visAdm\" class=\"vis-adm\">🔑 Login panitia ›</button>';")
R(" $('visAdm').onclick=function(){try{localStorage.setItem('dxo_panitia','1');if(/[?&]lihat\\b/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);}catch(e){}el.remove();document.body.classList.remove('vismode');render();};}",
  " $('visAdm').onclick=function(){panLogin();};if($('visWait'))$('visWait').onclick=function(){var q=panReqLocal();if(q)panWait(q.room);};}\n"
  "function visLeave(){try{localStorage.setItem('dxo_panitia','1');if(/[?&](lihat|login)\\b/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);}catch(e){}var el=document.getElementById('vis');if(el)el.remove();document.body.classList.remove('vismode');render();}")
R("else if(visFresh()||/[?&]lihat\\b/.test(location.search))visShow();",
  "else if(visFresh()||/[?&](lihat|login)\\b/.test(location.search)){visShow();if(/[?&]login\\b/.test(location.search))setTimeout(panLogin,50);}")
# gabung dari dalam aplikasi: akun belum terdaftar → tawarkan pengajuan
R("if(/akun Google/.test(M0)&&!gSess()){",
  "if(/belum terdaftar/.test(M0)&&gSess()){panCheck(c);return;}if(/akun Google/.test(M0)&&!gSess()){")
# Super Admin: jumlah pengajuan
R("return JSON.stringify([!!x.owned,x.owner||null,x.role||null,x.email||null,x.z==null?null:x.z,x.tables||[],x.groups||[]]);};",
  "return JSON.stringify([!!x.owned,x.owner||null,x.role||null,x.email||null,x.z==null?null:x.z,x.tables||[],x.groups||[],x.pending||0]);};\n if(r.role==='owner'&&(r.pending||0)!==(old.pending||0)){TIM.at=0;if(V==='tim')timLoad();}if(r.role==='owner'&&(r.pending||0)>(old.pending||0))toast('📥 Ada pengajuan panitia baru ('+r.pending+') — buka ☰ Lainnya → Tim Panitia',5000);")
R("if(g.role==='owner')h+='<button style=\"width:100%\" onclick=\"DX.go(\\'tim\\')\">Kelola Tim Panitia</button>';",
  "if(g.role==='owner')h+='<button style=\"width:100%\" onclick=\"DX.go(\\'tim\\')\">Kelola Tim Panitia'+(g.pending?' · 📥 '+g.pending+' pengajuan':'')+'</button>';")
R("var room=t.sync.room;if(TIM.room!==room){TIM.room=room;TIM.list=null;}if(TIM.list===null&&!TIM.busy)setTimeout(timLoad,0);","var room=t.sync.room;if(TIM.room!==room){TIM.room=room;TIM.list=null;}if(!TIM.busy&&(TIM.list===null||Date.now()-(TIM.at||0)>15000))setTimeout(timLoad,0);")
R("async function timLoad(){var t=cur();if(!t||!t.sync)return;TIM.busy=true;TIM.err='';try{TIM.list=await rpc('dxo_team_list',{p_room:t.sync.room})||[];",
  "async function timLoad(){var t=cur();if(!t||!t.sync)return;TIM.busy=true;TIM.err='';try{TIM.at=Date.now();TIM.reqs=await rpc('dxo_req_list',{p_room:t.sync.room})||[];TIM.list=await rpc('dxo_team_list',{p_room:t.sync.room})||[];")
R(" var L=TIM.list||[],h=back+'<div class=\"card\"><h2>👑 Tim Panitia</h2>",
  " var L=TIM.list||[],RQ=TIM.reqs||[],ZN=isZ(t)?zCount(t):0,rOpt=function(sel){return Object.keys(G_ROLES).filter(function(k){return k!=='owner'&&(k!=='zona'||ZN);}).map(function(k){return '<option value=\"'+k+'\"'+(k===sel?' selected':'')+'>'+esc(G_ROLES[k].n)+'</option>';}).join('');},h=back;\n"
  " if(RQ.length)h+='<div class=\"card\" style=\"border:2px solid #d9a52b\"><h2>📥 Pengajuan <span style=\"background:#c0392b;color:#fff;border-radius:99px;padding:1px 9px;font-size:14px;margin-left:4px\">'+RQ.length+'</span></h2>'+RQ.map(function(q,i){return '<div style=\"padding:10px 0;border-bottom:1px dashed #e3d6bf\"><div style=\"display:flex;gap:10px;align-items:center\">'+gAvatar({name:q.name,email:q.email})+'<div style=\"min-width:0;flex:1\"><b>'+esc(q.name||q.email)+'</b><div class=\"mut\" style=\"font-size:12px\">'+esc(q.email)+' · '+esc(audTime(q.at).slice(0,16))+'</div></div></div><div class=\"mut\" style=\"font-size:13px;margin:6px 0\">Minta: <b>'+esc((G_ROLES[q.role]||{n:q.role}).n)+'</b>'+(q.note?' — “'+esc(q.note)+'”':'')+'</div><div class=\"row\" style=\"gap:8px\"><select id=\"rqR'+i+'\" style=\"flex:1.3\">'+rOpt(q.role)+'</select><button class=\"sm ghost\" style=\"flex:.7\" onclick=\"DX.rqDo('+i+',0)\">Tolak</button><button class=\"sm\" style=\"flex:1\" onclick=\"DX.rqDo('+i+',1)\">Setujui</button></div></div>';}).join('')+'<p class=\"mut\" style=\"font-size:12px;margin:10px 0 0\">Peran bisa diubah sebelum disetujui. Meja/grup/zona bisa diatur lewat Ubah setelah disetujui.</p></div>';\n"
  " h+='<div class=\"card\"><h2>👑 Tim Panitia</h2>")
G=r'''
/* ================= T29: Login panitia & pengajuan akses ================= */
var GLOGO='<svg width="18" height="18" viewBox="0 0 48 48" style="flex:none"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
function panReqLocal(){try{return JSON.parse(localStorage.getItem('dxo_greq')||'null');}catch(e){return null;}}
function panReqSet(o){try{if(o)localStorage.setItem('dxo_greq',JSON.stringify(o));else localStorage.removeItem('dxo_greq');}catch(e){}}
function panChip(s){return '<div style="display:flex;align-items:center;gap:10px;background:#f6efe2;border-radius:12px;padding:8px 10px;margin:4px 0 6px">'+gAvatar(s)+'<div style="min-width:0"><b style="display:block">'+esc(s.name||s.email)+'</b><span class="mut" style="font-size:12px">'+esc(s.email)+'</span></div></div>';}
function panLab(x){return '<label class="mut" style="display:block;margin:10px 0 4px;font-size:13px">'+x+'</label>';}
/* 1) pilihan login */
function panLogin(){var s=gSess();
 dialog('<h3 style="margin:0 0 4px">Login panitia</h3><p class="mut" style="margin:0 0 12px">Untuk Super Admin, admin, operator, wasit, dan layar TV turnamen.</p>'+
  (s?panChip(s)+'<button style="width:100%" data-a="go">Lanjut sebagai '+esc(s.name||s.email)+'</button><button class="ghost" style="width:100%;margin-top:8px" data-a="sw">Ganti akun Google</button>'
    :'<button data-a="g" style="width:100%;display:flex;align-items:center;justify-content:center;gap:10px;background:#fff;color:#1f1f1f;border:1px solid #dadce0;box-shadow:none;font-weight:600">'+GLOGO+'Masuk dengan Google</button><p class="mut" style="font-size:12px;margin:10px 0 0;text-align:center">Akun yang belum terdaftar bisa langsung <b>mengajukan akses</b> setelah masuk.</p>')+
  '<div style="border-top:1px dashed #e3d6bf;margin-top:14px;padding-top:12px"><button class="ghost" style="width:100%" data-a="self">Buat / kelola turnamen sendiri di HP ini ›</button><p class="mut" style="font-size:12px;margin:8px 0 0;text-align:center">Tanpa akun — data tersimpan di HP ini (bisa diberi PIN).</p></div><button class="ghost" style="width:100%;margin-top:10px" data-a="x">Batal</button>',
  function(b,close){[].forEach.call(b.querySelectorAll('[data-a]'),function(x){x.onclick=function(){close();var a=x.dataset.a;
   if(a==='g'||a==='sw')gLogin(panAfter);else if(a==='go')panAfter();else if(a==='self')visLeave();};});});}
/* 2) setelah masuk: kode turnamen */
function panAfter(){var q=panReqLocal();if(q){panWait(q.room);return;}
 var vis=!!document.getElementById('vis'),T=(db&&db.tours||[]).filter(function(t){return t.sync&&gOf(t)&&gOf(t).role;});
 if(!vis){render();return;}
 if(T.length&&!document.getElementById('visC').value){visLeave();return;}
 dialog('<h3 style="margin:0 0 4px">Gabung sebagai panitia</h3><p class="mut" style="margin:0 0 6px">Masukkan kode turnamen dari panitia (kode gabung <b>DX…</b>).</p>'+panChip(gSess())+panLab('Kode turnamen')+'<input id="pnC" placeholder="DX……" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:2px;font-weight:800"><div id="pnE" class="mut" style="font-size:12px;margin-top:4px;color:#c0392b"></div>'+
  '<div class="row" style="margin-top:14px"><button class="ghost grow" data-c>Batal</button><button class="grow" data-y>Lanjut</button></div><button class="ghost" style="width:100%;margin-top:10px" data-self>Buat / kelola turnamen sendiri di HP ini ›</button>',
  function(b,close){b.querySelector('[data-c]').onclick=close;b.querySelector('[data-self]').onclick=function(){close();visLeave();};
   b.querySelector('[data-y]').onclick=function(){var c=b.querySelector('#pnC').value.trim().toUpperCase().replace(/^DXS:/,'').replace(/[^A-Z0-9]/g,'');if(!/^DX[A-Z2-9]{10}$/.test(c)){b.querySelector('#pnE').textContent='Kode tidak valid. Kode gabung diawali DX, 12 huruf/angka.';return;}close();panCheck(c);};});}
/* 3) periksa kode: anggota → gabung, belum → ajukan */
async function panCheck(c){if(!navigator.onLine){toast('Butuh sinyal.');return;}toast('Memeriksa…');var i;
 try{i=await rpc('dxo_req_info',{p_room:c});}catch(e){toast('⚠ '+(e.message||e),5000);return;}
 if(i.role){panReqSet(null);if(document.getElementById('vis'))visLeave();syJoinCode(c);return;}
 if(!i.owned){dialog('<h3 style="margin:0 0 6px">'+esc(i.name||'Turnamen')+'</h3><p class="mut" style="margin-top:0">Turnamen ini belum memakai <b>Tim Panitia</b>, jadi tidak perlu pengajuan. Anda bisa langsung gabung dengan kode ini (minta PIN ke penyelenggara bila HP dikunci).</p><div class="row"><button class="ghost grow" data-c>Batal</button><button class="grow" data-y>Gabung</button></div>',function(b,close){b.querySelector('[data-c]').onclick=close;b.querySelector('[data-y]').onclick=function(){close();if(document.getElementById('vis'))visLeave();syJoinCode(c);};});return;}
 if(i.req&&i.req.status==='pending'){panReqSet({room:c,name:i.name});panWait(c);return;}
 panReq(i);}
/* 4) formulir pengajuan */
function panReq(i){var s=gSess(),rej=i.req&&i.req.status==='rejected';
 dialog('<h3 style="margin:0 0 4px">Ajukan akses panitia</h3><p class="mut" style="margin:0 0 6px">Akun Anda belum terdaftar. Kirim pengajuan ke Super Admin turnamen.</p>'+panChip(s)+
  '<div class="mut" style="font-size:12px;margin:2px 0 4px">✓ '+esc(i.name||'Turnamen')+' · Super Admin: '+esc(i.owner||'')+'</div>'+(rej?'<div style="font-size:12px;color:#c0392b;margin:4px 0">Pengajuan sebelumnya ditolak. Anda boleh mengajukan lagi.</div>':'')+
  panLab('Nama')+'<input id="pnN" maxlength="60" value="'+esc(s.name||'')+'">'+panLab('Peran yang diminta')+'<select id="pnR">'+['skor','wasit','peserta','admin','zona','tv'].map(function(k){return '<option value="'+k+'">'+esc(G_ROLES[k].n)+'</option>';}).join('')+'</select><p id="pnD" class="mut" style="font-size:12px;margin:6px 0 0"></p>'+
  panLab('Catatan untuk Super Admin')+'<input id="pnT" maxlength="200" placeholder="mis. Wasit meja 3–5, dari PB Garuda">'+
  '<div class="row" style="margin-top:14px"><button class="ghost grow" data-c>Batal</button><button class="grow" data-y>Kirim pengajuan</button></div>',
  function(b,close){var q=function(x){return b.querySelector(x);},u=function(){q('#pnD').textContent=G_ROLES[q('#pnR').value].d;};q('#pnR').onchange=u;u();q('[data-c]').onclick=close;
   q('[data-y]').onclick=async function(){q('[data-y]').disabled=true;try{await rpc('dxo_req_send',{p_room:i.room,p_name:q('#pnN').value.trim(),p_role:q('#pnR').value,p_note:q('#pnT').value.trim()});close();panReqSet({room:i.room,name:i.name,at:Date.now()});try{audEvent('pengajuan_kirim','Pengajuan panitia ke '+(i.name||i.room)+' sebagai '+G_ROLES[q('#pnR').value].n,{module:'akun'});}catch(e){}panWait(i.room);}catch(e){q('[data-y]').disabled=false;toast('⚠ '+(e.message||e),5000);}};});}
/* 5) menunggu persetujuan (memeriksa tiap 15 detik) */
var PANW=null;
function panWait(room){var L=panReqLocal()||{room:room},s=gSess();if(!s){gLogin(function(){panWait(room);});return;}
 dialog('<div style="text-align:center;font-size:44px;margin:4px 0">⏳</div><h3 style="margin:0 0 6px;text-align:center">Pengajuan terkirim</h3><p class="mut" style="margin:0 0 12px;text-align:center">Menunggu persetujuan Super Admin <b>'+esc(L.name||room)+'</b>.<br>Halaman ini otomatis berubah begitu disetujui.</p>'+panChip(s)+
  '<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px dashed #e3d6bf"><span class="mut">Peran diminta</span><b data-r>…</b></div><div style="display:flex;justify-content:space-between;padding:10px 0"><span class="mut">Dikirim</span><b data-t>…</b></div><p data-m class="mut" style="font-size:12px;text-align:center;margin:4px 0 0"></p>'+
  '<button class="ghost" style="width:100%;margin-top:10px" data-x>Batalkan pengajuan</button><button class="ghost" style="width:100%;margin-top:8px" data-v>Tutup (lihat turnamen sebagai penonton)</button>',
  function(b,close){var stop=function(){clearInterval(PANW);PANW=null;};var done=function(){stop();close();};
   b.querySelector('[data-v]').onclick=done;
   b.querySelector('[data-x]').onclick=async function(){if(!(await confirmBox('Batalkan pengajuan ke '+(L.name||room)+'?','Batalkan')))return;try{await rpc('dxo_req_cancel',{p_room:room});}catch(e){}panReqSet(null);done();toast('Pengajuan dibatalkan');if(document.getElementById('vis')){document.getElementById('vis').remove();visShow();}};
   var chk=async function(){if(!document.body.contains(b)){stop();return;}var i;try{i=await rpc('dxo_req_info',{p_room:room});}catch(e){b.querySelector('[data-m]').textContent=navigator.onLine?'⚠ '+(e.message||e):'Tanpa sinyal — akan diperiksa lagi.';return;}
    if(i.role){done();panReqSet(null);toast('✓ Disetujui sebagai '+G_ROLES[i.role].n+' — mengambil data turnamen…',4000);if(document.getElementById('vis'))visLeave();syJoinCode(room);return;}
    var r=i.req;if(!r||r.status==='cancelled'){done();panReqSet(null);return;}
    if(r.status==='rejected'){done();panReqSet(null);dialog('<div style="text-align:center;font-size:40px">🚫</div><h3 style="margin:0 0 6px;text-align:center">Pengajuan ditolak</h3><p class="mut" style="text-align:center;margin-top:0">Super Admin <b>'+esc(i.name||room)+'</b> menolak pengajuan Anda. Hubungi panitia bila ini keliru.</p><button style="width:100%" data-c>Tutup</button>',function(b2,c2){b2.querySelector('[data-c]').onclick=c2;});if(document.getElementById('vis')){document.getElementById('vis').remove();visShow();}return;}
    b.querySelector('[data-r]').textContent=(G_ROLES[r.role]||{n:r.role}).n;b.querySelector('[data-t]').textContent=audTime(r.at).slice(0,16);b.querySelector('[data-m]').textContent='Diperiksa '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});};
   stop();chk();PANW=setInterval(chk,15000);});}
/* Super Admin: putuskan pengajuan */
DX.rqDo=async function(i,ok){var t=cur(),q=(TIM.reqs||[])[i];if(!t||!q)return;var role=(document.getElementById('rqR'+i)||{}).value||q.role;
 if(!ok&&!(await confirmBox('Tolak pengajuan '+(q.name||q.email)+'?','Tolak')))return;
 try{await rpc('dxo_req_decide',{p_room:t.sync.room,p_email:q.email,p_ok:!!ok,p_role:role});try{audEvent(ok?'pengajuan_setuju':'pengajuan_tolak','Pengajuan '+q.email+(ok?' disetujui sebagai '+G_ROLES[role].n:' ditolak'),{module:'akun'});}catch(e){}
  toast(ok?'✓ '+(q.name||q.email)+' disetujui sebagai '+G_ROLES[role].n:'Pengajuan ditolak',3500);try{await gRefresh(t);}catch(e){}}catch(e){toast('⚠ '+(e.message||e),5000);}DX.timLoad();};
'''
R("function lockTap0(){",G.strip('\n')+"\nfunction lockTap0(){")
R("window.__dxo={","window.__dxo={panLogin:function(){panLogin();},")
open(dst,'w',encoding='utf-8').write(s)
k=open(ksrc,encoding='utf-8').read()
a='<a class="oth" href="./?lihat">Lihat turnamen lain</a>'
assert k.count(a)==1
k=k.replace(a,a+'<a class="oth" href="./?login" style="font-weight:600;opacity:.75;font-size:12px">🔑 Login panitia</a>')
open(kdst,'w',encoding='utf-8').write(k)
print('ok',dst,kdst)
