# T19: koreksi ronde (✎) memakai modul angka: dua kotak (Merah/Biru), ketuk kotak tim lalu ketik poin, SIMPAN.
# python3 dev/t19/apply_t19.py index.html index-t19-koreksi.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R("function skxEdit(i){var x=SKX&&SKX.d.r[i];if(!x)return;SKX.ed=i;$('skxA').value=x.a;$('skxB').value=x.b;$('skxK').value=x.k||0;skxDraw();$('skxA').focus();}",
"""function skxEdit(i){var x=SKX&&SKX.d.r[i];if(!x||KP||KE)return;if(x.x){toast('Baris khusus tidak bisa dikoreksi. Hapus lalu catat ulang.',3500);return;}keOpen(i);}
/* T19: koreksi ronde lewat modul angka (dua kotak: Merah & Biru) */
var KE=null;
function keOpen(i){var x=SKX.d.r[i],t=cur(),y=t&&skxFind(t,SKX.id,SKX.ko);if(!x||!y)return;
 var n=i+1;if(SKX.or){var ss=+x.s||0;n=SKX.d.r.slice(0,i+1).filter(function(z){return (+z.s||0)===ss;}).length;}
 KE={i:i,v:{a:String(x.a),b:String(x.b)},act:'a',fresh:true};var bg=document.createElement('div');bg.className='kp-bg';bg.id='keBg';
 bg.innerHTML='<div class="kp" role="dialog" aria-modal="true" aria-label="Koreksi ronde"><div class="kp-h ke-h"><small>KOREKSI RONDE '+n+(SKX.or?' · SET '+((+x.s||0)+1):'')+'</small><b>Merah '+x.a+' – Biru '+x.b+'</b><span>Ketuk kotak tim, lalu ketik poin yang benar</span></div>'+
  '<div class="ke-two"><button type="button" class="ke-f r" data-ke="a"><small>TIM MERAH · '+esc(pname(t,y.a))+'</small><b id="keA"></b></button><button type="button" class="ke-f b" data-ke="b"><small>TIM BIRU · '+esc(pname(t,y.b))+'</small><b id="keB"></b></button></div>'+
  '<div class="kp-g">'+[1,2,3,4,5,6,7,8,9].map(function(k){return '<button data-kq="'+k+'">'+k+'</button>';}).join('')+'<button class="c" data-kq="c" aria-label="Hapus semua">C</button><button data-kq="0">0</button><button data-kq="bs" aria-label="Hapus satu angka">⌫</button></div>'+
  (SKX.or?'<div class="kp-x"><button data-kq="x2">×2 Habis dua ujung</button><button data-kq="p50">+50 Balak sempurna</button></div>':'')+
  '<div class="kp-f"><button data-kq="no">BATAL</button><button data-kq="ok" id="keOk">SIMPAN KOREKSI</button></div></div>';
 document.body.appendChild(bg);
 bg.addEventListener('click',function(e){if(e.target===bg){keClose();return;}var f=e.target.closest('[data-ke]');if(f){KE.act=f.dataset.ke;KE.fresh=true;keDraw();return;}var b=e.target.closest('[data-kq]');if(b)keKey(b.dataset.kq);});
 document.addEventListener('keydown',keKb,true);keDraw();}
function keDraw(){if(!KE)return;['a','b'].forEach(function(sd){var el=$(sd==='a'?'keA':'keB');el.textContent=KE.v[sd]===''?'0':KE.v[sd];el.parentNode.classList.toggle('on',KE.act===sd);el.parentNode.setAttribute('aria-pressed',String(KE.act===sd));});$('keOk').disabled=KE.v.a===''&&KE.v.b==='';}
function keKb(e){if(!KE)return;var k=e.key;if(/^[0-9]$/.test(k))keKey(k);else if(k==='Backspace')keKey('bs');else if(k==='Enter')keKey('ok');else if(k==='Escape')keKey('no');else if(k==='Tab'){KE.act=KE.act==='a'?'b':'a';KE.fresh=true;keDraw();}else return;e.preventDefault();e.stopPropagation();}
function keKey(k){if(!KE)return;var sd=KE.act,v=KE.v[sd];
 if(/^[0-9]$/.test(k)){if(KE.fresh)v='';if(v.length<4)v=(v==='0'?'':v)+k;KE.fresh=false;}
 else if(k==='bs'){v=KE.fresh?'':v.slice(0,-1);KE.fresh=false;}else if(k==='c'){v='';KE.fresh=false;}
 else if(k==='x2'){if(!v||+v<=0){toast('Ketik dulu poin, lalu ketuk ×2.',3000);return;}v=String(+v*2);KE.fresh=false;}
 else if(k==='p50'){v=String((+v||0)+50);KE.fresh=false;}
 else if(k==='no'){keClose();return;}else if(k==='ok'){if(!$('keOk').disabled)keSave();return;}
 KE.v[sd]=v;keDraw();}
function keClose(){var b=$('keBg');if(b)b.remove();KE=null;document.removeEventListener('keydown',keKb,true);}
async function keSave(){if(!KE||!SKX)return;var i=KE.i,v=KE.v;keClose();SKX.ed=i;$('skxA').value=v.a;$('skxB').value=v.b;await skxAdd();if(SKX&&SKX.ed===i){SKX.ed=-1;skxClearIn();skxDraw();}}""")
R("function skxClose(){kpClose();","function skxClose(){kpClose();keClose();")
R("\n</style>\n</head>","""
/* ---- Koreksi ronde lewat modul angka (patch T19) ---- */
.kp-h.ke-h{border-color:#d4a72c}.kp-h.ke-h small{color:#e2b43a}
.ke-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.ke-f{display:block;text-align:center;background:#17191e;border:2px solid #3a3e46;border-radius:14px;padding:8px 6px;min-height:0;box-shadow:none;color:#fff}
.ke-f small{display:block;font-size:11px;font-weight:800;letter-spacing:.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ke-f.r small{color:#f06a5b}.ke-f.b small{color:#5b95f0}
.ke-f b{display:block;font-family:var(--cond,inherit);font-size:44px;line-height:1.05;font-weight:900}
.ke-f.on{border-color:#d4a72c;background:#22252c}
.kp-f [data-kq=no]{background:transparent;border:1.5px solid #5a5f69;color:#fff}.kp-f [data-kq=ok]{background:#8e1b22;color:#fff;border:0}.kp-f [data-kq=ok]:disabled{background:#3a3e46;color:#8a8f99}
</style>
</head>""")
open(dst,'w',encoding='utf-8').write(s);print('ok')
