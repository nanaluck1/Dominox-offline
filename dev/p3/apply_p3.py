import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'ops.js'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:80]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# toast tidak menimpa pesan penolakan
R("function toast(m,ms){var t=$('toast');","function toast(m,ms,force){if(!force&&toast.lockUntil&&Date.now()<toast.lockUntil)return;var t=$('toast');")
# pemeriksaan wewenang di save()
R("function save(silent){var js=JSON.stringify(db),audCh=lastJSON!==js;","function save(silent){var js=JSON.stringify(db),audCh=lastJSON!==js;if(!silent&&audCh&&lastJSON&&typeof OPS!=='undefined'&&OPS.cur){var why=null;try{why=opCheck();}catch(e){why='perubahan tidak dikenali';}if(why){db=JSON.parse(lastJSON);opDenied(why);return;}}")
# undo hanya admin
R("if(b)b.style.display=UNDO.length&&!isLocked()?'':'none';}","if(b)b.style.display=UNDO.length&&!isLocked()&&!OPS.cur?'':'none';}")
R("function doUndo(){if(!UNDO.length||isLocked())return;","function doUndo(){if(!UNDO.length||isLocked()||OPS.cur)return;")
# identitas operator di Audit Log
R("return {role:pinSet()?(isLocked()?'terkunci':'admin'):'tanpa_pin',zone:z,name:null};}","if(typeof OPS!=='undefined'&&OPS.cur)return {role:'op_'+OPS.cur.role,zone:z,name:OPS.cur.name,opId:OPS.cur.id};return {role:pinSet()?(isLocked()?'terkunci':'admin'):'tanpa_pin',zone:z,name:null};}")
R("var AUD_ROLE={admin:'Admin',terkunci:'Mode lihat',tanpa_pin:'Tanpa PIN'};","var AUD_ROLE={admin:'Admin',terkunci:'Mode lihat',tanpa_pin:'Tanpa PIN',op_skor:'Operator Skor',op_peserta:'Operator Peserta',op_wasit:'Wasit'};")
R("function audWho(e){var a=e.actor||{},s=a.name||AUD_ROLE[a.role]||a.role||'?';","function audWho(e){var a=e.actor||{},s=a.name?a.name+' ('+(AUD_ROLE[a.role]||a.role)+')':(AUD_ROLE[a.role]||a.role||'?');")
R("verifikasi_riwayat:'Periksa riwayat',ekspor_riwayat:'Ekspor riwayat'};","verifikasi_riwayat:'Periksa riwayat',ekspor_riwayat:'Ekspor riwayat',operator_masuk:'Operator masuk',operator_keluar:'Operator keluar',operator_tambah:'Operator ditambah',operator_ubah:'Operator diubah',operator_pin:'PIN operator'};")
# riwayat hanya admin
R("if(isLocked())return back+'<div class=\"card empty\"><b>🔒 Riwayat","if(isLocked()||OPS.cur)return back+'<div class=\"card empty\"><b>🔒 Riwayat")
R("function audBind(){if(V!=='audit'||isLocked())return;","function audBind(){if(V!=='audit'||isLocked()||OPS.cur)return;")
R("isLocked()?Promise.reject","(isLocked()||OPS.cur)?Promise.reject",5)
# kunci
R("function isLocked(){return pinSet()&&!UNLOCKED;}","function isLocked(){return pinSet()&&!UNLOCKED&&!OPS.cur;}")
R("b.innerHTML=pinSet()?(isLocked()?LOCK_I:UNLOCK_I):OFF_I;b.title=pinSet()?(isLocked()?'Mode lihat — ketuk untuk masuk admin':'Admin — ketuk untuk mengunci'):'Mode offline';}",
  "b.innerHTML=pinSet()?(isLocked()?LOCK_I:UNLOCK_I):OFF_I;b.title=pinSet()?(isLocked()?'Mode lihat — ketuk untuk masuk':OPS.cur?'Operator '+OPS.cur.name+' — ketuk untuk keluar':'Admin — ketuk untuk mengunci'):'Mode offline';}document.body.classList.toggle('opmode',!!OPS.cur);")
i=s.index("DX.lockTap=function(){");j=s.index("DX.pinSetup=function(){")
s=s[:i]+"""DX.lockTap=function(){if(!pinSet()){toast('PIN admin belum dipasang. Atur di ☰ Lainnya → PIN admin.');return;}
 if(OPS.cur){opMenu();return;}
 if(!isLocked()){UNLOCKED=false;lockUI();render();toast('🔒 Terkunci — mode lihat');return;}
 var act=opList().filter(function(o){return o.active;});if(!act.length){adminLogin();return;}
 dialog('<h3 style="margin:0 0 8px">Masuk sebagai</h3><div style="display:grid;gap:8px"><button data-who="">Admin utama</button>'+act.map(function(o){return '<button class="sec" data-who="'+esc(o.id)+'">'+esc(o.name)+' · '+esc(OP_ROLES[o.role].n)+'</button>';}).join('')+'<button class="ghost" data-c>Batal</button></div>',
  function(b,close){b.querySelector('[data-c]').onclick=close;[].forEach.call(b.querySelectorAll('[data-who]'),function(x){x.onclick=function(){close();var id=x.dataset.who;if(!id)adminLogin();else opLogin(act.find(function(o){return o.id===id;}));};});});};
"""+s[j:]
# pengaturan PIN admin: tidak untuk operator
R("DX.pinSetup=function(){var has=pinSet();","DX.pinSetup=function(){if(OPS.cur){toast('🚫 Hanya admin utama.');return;}var has=pinSet();")
# pembungkus aksi: periksa peran operator
R("DX[k]=function(){if(guard()||zoneDeny(k))return;return f.apply(this,arguments);};});","DX[k]=function(){if(guard()||zoneDeny(k)||opDeny(k))return;return f.apply(this,arguments);};});\n['backup','gdNow','sendTour','sendZone','pubOn','pubOff','pubNow','zoneExit','theme','themeSetup','syNow','gdSetup','restorePick','recvTour'].forEach(function(k){var f=DX[k];if(typeof f!=='function')return;DX[k]=function(){if(opDeny(k))return;return f.apply(this,arguments);};});")
# halaman operator + banner
R("var TITLES={live:'Live Center',","var TITLES={ops:'Operator',live:'Live Center',")
R("else if(V==='audit')h=vAudit();","else if(V==='audit')h=vAudit();else if(V==='ops')h=vOps();")
R("$('view').innerHTML=h;bind();try{audBind();}catch(e){}try{lcBind();}catch(e){}}","if(OPS.cur&&V!=='ops')h=opBanner()+h;$('view').innerHTML=h;bind();try{audBind();}catch(e){}try{lcBind();}catch(e){}try{opBind();}catch(e){}}")
R(" h+=gdCard();\n"," h+=gdCard();\n h+='<div class=\"card\"><h2><svg class=\"ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6\"/><path d=\"M17 11l2 2 3-4\"/></svg>Operator & hak akses</h2><p class=\"mut\" style=\"margin-top:0\">Buat akun petugas (operator skor, operator peserta, wasit) dengan PIN masing-masing, tanpa membagikan PIN admin.</p><button class=\"sec\" style=\"width:100%\" onclick=\"DX.go(\\'ops\\')\">Kelola operator</button></div>';\n")
R("'Tema','PIN',","'Tema','Operator','PIN',")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
