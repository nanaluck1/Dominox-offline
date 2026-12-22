# T12: kartu BALAK (gambar batu balak) menggantikan centang Balak Berjalan/OTOMATIS (balak otomatis selalu aktif),
#      dan kata "putaran" di penghitung skor diganti "ronde".
# python3 dev/t12/apply_t12.py index.html index-t12-ronde.html
import sys,re
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
# ---- 1. kartu balak ----
R("\n</style>\n</head>","""
/* ---- Kartu balak berjalan (patch T12) ---- */
.skx-bc{display:flex;align-items:center;gap:14px;background:linear-gradient(160deg,#3b301d,#211a10);border:2px solid #d4a72c;border-radius:16px;padding:12px 14px;margin-bottom:10px}
.skx-bc svg{width:104px;height:52px;flex:0 0 104px}
.skx-bc b{display:block;color:#e2b43a;font-family:var(--cond,inherit);font-size:30px;font-weight:900;letter-spacing:1.5px;line-height:1.05}
.skx-bc span{display:block;color:#f3ece0;font-size:13.5px;margin-top:2px}
</style>
</head>""")
R("'<div class=\"skx-bk\"><label class=\"skx-sw\">",
  "'<div class=\"skx-bc\" id=\"skxBc\" role=\"status\" aria-live=\"polite\"><span id=\"skxDom\"></span><div><b id=\"skxBcN\">BALAK 0</b><span id=\"skxBcS\">Ronde 1 · berganti setelah input skor</span></div></div>'+\n  '<div class=\"skx-bk\" style=\"display:none\"><label class=\"skx-sw\">")
# balak berjalan otomatis selalu aktif
R("SKX={t:t.id,id:id,ko:x.ko,key:key,d:d,ed:-1,busy:false,or:orOn(t)?orMode(t,x):null};if(SKX.or)orBkRe(d);",
  "d.bk=true;d.bka=true;SKX={t:t.id,id:id,ko:x.ko,key:key,d:d,ed:-1,busy:false,or:orOn(t)?orMode(t,x):null};if(SKX.or)orBkRe(d);else skxBkRe(d);")
# gambar batu balak n-n + teks
R("function skxDraw(){if(!SKX||!$('skx'))return;",
  "/* T12: gambar batu balak n-n (SVG) */\n"
  "function skxDomSvg(n){var P={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n]||[],c='';[0,60].forEach(function(x0){P.forEach(function(i){c+='<circle cx=\"'+(x0+15+(i%3)*15)+'\" cy=\"'+(15+Math.floor(i/3)*15)+'\" r=\"5.4\" fill=\"#2a2320\"/>';});});\n"
  " return '<svg viewBox=\"-3 -3 126 66\" aria-hidden=\"true\"><rect x=\"0\" y=\"0\" width=\"120\" height=\"60\" rx=\"12\" fill=\"#fff\" stroke=\"#d4a72c\" stroke-width=\"4\"/><line x1=\"60\" y1=\"9\" x2=\"60\" y2=\"51\" stroke=\"#c8102e\" stroke-width=\"3\"/>'+c+'</svg>';}\n"
  "function skxBcDraw(n,ronde,end){var d=$('skxDom');if(!d)return;if(d.dataset.n!==String(n)){d.innerHTML=skxDomSvg(n);d.dataset.n=String(n);}$('skxBcN').textContent='BALAK '+n;$('skxBcS').textContent=end||('Ronde '+ronde+' · berganti setelah input skor');}\n"
  "function skxDraw(){if(!SKX||!$('skx'))return;")
R(" orDraw();dnDraw();var sn=$('sktSnd');"," if(!SKX.or)skxBcDraw(skxBkNext(r),r.length+1);orDraw();dnDraw();var sn=$('sktSnd');")
R(" var ad=$('skxAdd');if(ad&&SKX.ed<0)ad.disabled=C.done;}",
  " var nr=d.r.filter(function(y){return (+y.s||0)===C.cur;}).length;skxBcDraw(C.done?skxBkLast(d.r.filter(function(y){return (+y.s||0)===C.cur;}).map(function(y){return y;})):orBkNext(d.r),nr+1,C.done?'Partai selesai':'');\n var ad=$('skxAdd');if(ad&&SKX.ed<0)ad.disabled=C.done;}")
# ---- 2. "putaran" → "ronde" hanya di modul penghitung, denda, sinkron denda & ORADO ----
a=s.index("/* ---------------- Penghitung Skor, Balak Berjalan, Match Timer");b=s.index("/* ---------------- Dialog ---------------- */")
seg=s[a:b];n0=len(re.findall('putaran',seg,re.I))
seg=seg.replace('PUTARAN','RONDE').replace('Putaran','Ronde').replace('putaran','ronde')
s=s[:a]+seg+s[b:]
R("rd:'Rincian putaran'","rd:'Rincian ronde'")
assert n0>30,n0
# baris status tidak lagi mengulang "Balak berikut" (sudah di kartu balak)
R("+(d.bk?'<span>Balak berikut <b>'+skxBkNext(r)+'</b></span>':'');","+'';")
R("+(d.bk&&!C.done?'<span>Balak berikut <b>'+orBkNext(d.r)+'</b></span>':'')+","+")
# ---- 3. input skor lewat modul angka: ketuk angka skor tim (kotak input terpisah disembunyikan) ----
R("/* ---- Kartu balak berjalan (patch T12) ---- */","""/* ---- Kartu balak berjalan (patch T12) ---- */
#skx:not(.skx-ed) .skx-p input,#skx:not(.skx-ed) .skx-add{display:none}
.skx-tot{cursor:pointer;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);border-radius:14px;padding:8px 4px 6px;-webkit-tap-highlight-color:transparent;user-select:none}
.skx-tot:active{background:rgba(255,255,255,.22)}.skx-p .skx-tot>span{display:block;font-size:inherit;opacity:1;color:#fff}.skx-tot small{display:block;font-family:var(--sans,inherit);font-size:12px;font-weight:600;letter-spacing:0;opacity:.75;margin-top:4px}
.kp-bg{position:fixed;inset:0;z-index:90;background:rgba(10,8,8,.55);display:flex;align-items:flex-end;justify-content:center}
.kp{width:100%;max-width:560px;background:#23262d;color:#fff;border-radius:22px 22px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.4)}
.kp-h{border-left:6px solid #3b7be0;padding-left:12px;margin-bottom:12px}.kp-h.r{border-color:#e0443b}
.kp-h small{display:block;font-size:13px;font-weight:900;letter-spacing:.12em;color:#5b95f0}.kp-h.r small{color:#f06a5b}
.kp-h b{display:block;font-size:22px;margin:2px 0}.kp-h span{font-size:13.5px;opacity:.8}
.kp-d{border:2px solid #d4a72c;border-radius:16px;background:#17191e;text-align:right;font-family:var(--cond,inherit);font-weight:900;font-size:56px;line-height:1;padding:12px 18px;color:#fff;min-height:84px}
.kp-d.z{color:#7d828c}.kp-hint{text-align:right;font-size:13px;opacity:.75;margin:6px 2px 10px}
.kp-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.kp-g button{background:#30343c;color:#fff;border:0;border-radius:12px;font-size:28px;font-weight:800;min-height:58px;box-shadow:none}
.kp-g button:active{background:#454a54}.kp-g .c{color:#e2b43a}
.kp-x{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.kp-x button{background:#3a2f17;color:#f0c75a;border:1px solid #6b5521;border-radius:12px;font-weight:800;min-height:44px;font-size:15px;box-shadow:none}
.kp-f{display:grid;grid-template-columns:2fr 3fr;gap:10px;margin-top:12px}
.kp-f button{min-height:56px;border-radius:14px;font-weight:900;letter-spacing:.12em;font-size:17px;box-shadow:none}
.kp-f [data-kp=no]{background:transparent;border:1.5px solid #5a5f69;color:#fff}.kp-f [data-kp=ok]{background:#8e1b22;color:#fff;border:0}.kp-f [data-kp=ok]:disabled{background:#3a3e46;color:#8a8f99}""")
R("""'<div class="skx-tot" id="skxTA">0</div>""","""'<div class="skx-tot" data-kp-open="a" role="button" tabindex="0" aria-label="Ketuk untuk input poin Tim Merah"><span id="skxTA">0</span><small>ketuk untuk input</small></div>""")
R("""'<div class="skx-tot" id="skxTB">0</div>""","""'<div class="skx-tot" data-kp-open="b" role="button" tabindex="0" aria-label="Ketuk untuk input poin Tim Biru"><span id="skxTB">0</span><small>ketuk untuk input</small></div>""")
R("[].forEach.call(el.querySelectorAll('#skxA,#skxB,#skxK'),","[].forEach.call(el.querySelectorAll('[data-kp-open]'),function(o){o.addEventListener('click',function(){kpOpen(o.dataset.kpOpen);});o.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();kpOpen(o.dataset.kpOpen);}});});\n [].forEach.call(el.querySelectorAll('#skxA,#skxB,#skxK'),")
R("function skxClearIn(){","""/* T12: modul angka input poin ronde (ketuk angka skor tim) */
var KP=null;
function kpOpen(sd){if(!SKX||KP)return;if(SKX.ed>=0){toast('Selesaikan atau batalkan koreksi ronde dulu.',3000);return;}
 if(SKX.or){var C=orNow();if(C&&C.done){toast('Partai sudah selesai. Ketuk SELESAI · RINGKASAN.',3500);return;}}
 var t=cur(),x=t&&skxFind(t,SKX.id,SKX.ko);if(!x)return;var d=SKX.d,n,bk;
 if(SKX.or){var C2=orNow();n=d.r.filter(function(y){return (+y.s||0)===C2.cur;}).length+1;bk=orBkNext(d.r);}else{n=d.r.length+1;bk=skxBkNext(d.r);}
 var now=$(sd==='a'?'skxTA':'skxTB').textContent;
 var bg=document.createElement('div');bg.className='kp-bg';bg.id='kpBg';
 bg.innerHTML='<div class="kp" role="dialog" aria-modal="true" aria-label="Input poin"><div class="kp-h '+(sd==='a'?'r':'b')+'"><small>INPUT POIN · TIM '+(sd==='a'?'MERAH':'BIRU')+'</small><b>'+esc(pname(t,sd==='a'?x.a:x.b))+'</b><span>Ronde '+n+' · Balak '+bk+' · Skor sekarang '+esc(now)+'</span></div>'+
  '<div class="kp-d z" id="kpD" aria-live="polite">0</div><div class="kp-hint">Ketik poin ronde dengan tombol angka</div>'+
  '<div class="kp-g">'+[1,2,3,4,5,6,7,8,9].map(function(i){return '<button data-kp="'+i+'">'+i+'</button>';}).join('')+'<button class="c" data-kp="c" aria-label="Hapus semua">C</button><button data-kp="0">0</button><button data-kp="bs" aria-label="Hapus satu angka">⌫</button></div>'+
  (SKX.or?'<div class="kp-x"><button data-kp="x2">×2 Habis dua ujung</button><button data-kp="p50">+50 Balak sempurna</button></div>':'')+
  '<div class="kp-f"><button data-kp="no">BATAL</button><button data-kp="ok" id="kpOk" disabled>SIMPAN</button></div></div>';
 document.body.appendChild(bg);KP={sd:sd,v:''};
 bg.addEventListener('click',function(e){if(e.target===bg){kpClose();return;}var b=e.target.closest('[data-kp]');if(b)kpKey(b.dataset.kp);});
 document.addEventListener('keydown',kpKb,true);}
function kpKb(e){if(!KP)return;var k=e.key;if(/^[0-9]$/.test(k))kpKey(k);else if(k==='Backspace')kpKey('bs');else if(k==='Enter')kpKey('ok');else if(k==='Escape')kpKey('no');else return;e.preventDefault();e.stopPropagation();}
function kpKey(k){if(!KP)return;var v=KP.v;
 if(/^[0-9]$/.test(k)){if(v.length<4)v=(v==='0'?'':v)+k;}else if(k==='bs')v=v.slice(0,-1);else if(k==='c')v='';
 else if(k==='x2'){if(!v||+v<=0){toast('Ketik dulu poin ronde, lalu ketuk ×2.',3000);return;}v=String(+v*2);}
 else if(k==='p50')v=String((+v||0)+50);
 else if(k==='no'){kpClose();return;}else if(k==='ok'){if(v!=='')kpSave();return;}
 KP.v=v;var d=$('kpD');d.textContent=v===''?'0':v;d.classList.toggle('z',v==='');$('kpOk').disabled=v==='';}
function kpClose(){var b=$('kpBg');if(b)b.remove();KP=null;document.removeEventListener('keydown',kpKb,true);}
async function kpSave(){if(!KP||!SKX)return;var sd=KP.sd,v=KP.v;kpClose();
 $('skxA').value=sd==='a'?v:'';$('skxB').value=sd==='b'?v:'';await skxAdd();}
function skxClearIn(){""")
R("if(!SKT.iv)SKT.iv=setInterval(sktTick,200);skxDraw();sktDraw();setTimeout(function(){var i=$('skxA');if(i)i.focus();},60);}",
  "if(!SKT.iv)SKT.iv=setInterval(sktTick,200);skxDraw();sktDraw();}")
R(" skxBkRe(SKX.d);skxPersist();skxClearIn();skxDraw();var i=$('skxA');if(i)i.focus();}"," skxBkRe(SKX.d);skxPersist();skxClearIn();skxDraw();}")
R("var ed=SKX.ed>=0;$('skxAdd').textContent=","var ed=SKX.ed>=0;$('skx').classList.toggle('skx-ed',ed);$('skxAdd').textContent=")
# tombol ×2/+50 kini di modul angka; baris bantu hanya 7 Balak
R("""'<div class="or-hp"><button class="sec sm" data-skx="x2">×2 Habis dua ujung</button><button class="sec sm" data-skx="p50">+50 Balak sempurna</button><button class="sec sm" data-skx="b7">""","""'<div class="or-hp"><button class="sec sm" data-skx="b7">""")
R("function skxClose(){var el=$('skx');","function skxClose(){kpClose();var el=$('skx');")
R("Belum ada ronde. Isi skor Merah dan/atau Biru (yang kosong = 0) lalu ketuk Tambah ronde.","Belum ada ronde. Ketuk angka skor Tim Merah atau Tim Biru untuk input poin ronde.")
open(dst,'w',encoding='utf-8').write(s);print('ok',n0,'kata diganti')
