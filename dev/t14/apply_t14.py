# T14: layar "Pilih Pelanggaran" (kartu per kelompok, label pasal, pilihan bulat, tombol konfirmasi)
#      menggantikan dropdown jenis pelanggaran/denda bawaan HP. <select id="dnT"> tetap ada (tersembunyi) sbg sumber nilai.
# python3 dev/t14/apply_t14.py index.html index-t14-pilih.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R("\n</style>\n</head>","""
/* ---- Pilih Pelanggaran (patch T14) ---- */
select.vp-hid{position:absolute!important;opacity:0;width:1px;height:1px;min-height:0;padding:0;border:0;pointer-events:none}
.vp-btn{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border:1.5px solid var(--ln2);border-radius:14px;padding:10px 14px;min-height:52px;color:var(--ink);font-weight:700;font-size:15px;box-shadow:none;letter-spacing:0}
.vp-btn span{flex:1;min-width:0}.vp-btn small,.vp-r small{color:var(--mut);font-weight:500}.vp-btn i{font-style:normal;color:var(--mr);font-size:18px}
.vp-bg{position:fixed;inset:0;z-index:95;background:rgba(20,8,10,.55);display:flex;align-items:flex-end;justify-content:center}
.vp{width:100%;max-width:560px;height:92vh;height:92dvh;background:var(--bg);border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden}
.vp-h{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--ln);background:var(--panel)}
.vp-h div{flex:1;min-width:0}.vp-h b{display:block;font-size:18px;color:var(--ink)}.vp-h span{font-size:12.5px;color:var(--mut)}
.vp-h button{min-height:40px;min-width:40px;padding:4px;background:transparent;border:0;box-shadow:none;color:var(--mr);font-size:20px}
.vp-b{flex:1;overflow-y:auto;padding:12px;-webkit-overflow-scrolling:touch}
.vp-g{background:var(--panel);border:1px solid var(--ln2);border-radius:14px;padding:10px 10px 6px;margin-bottom:12px}
.vp-gh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px 8px}.vp-gh b{font-size:15px;color:var(--ink)}
.vp-bd{flex:0 0 auto;font-size:11.5px;font-weight:800;border-radius:999px;padding:3px 9px;border:1px solid;white-space:nowrap}
.vp-bd.g{color:var(--ok);background:#e6f4ea;border-color:#9fd0ae}.vp-bd.r{color:#b3121b;background:#fbe6e6;border-color:#eba3a3}.vp-bd.y{color:#8a6512;background:#f8eed3;border-color:#e2c983}
.vp-r{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:2px solid transparent;border-bottom:1px solid var(--ln);border-radius:0;box-shadow:none;padding:11px 8px;min-height:0;color:var(--ink);font-weight:600;font-size:14.5px;letter-spacing:0}
.vp-r:last-child{border-bottom-color:transparent}.vp-r span{flex:1;min-width:0;line-height:1.35}
.vp-r em{flex:0 0 22px;height:22px;border-radius:50%;border:2px solid var(--in);font-style:normal;display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:900}
.vp-r.on{border:2px solid var(--mr);border-radius:12px;background:#fbeeee}.vp-r.on em{background:var(--mr);border-color:var(--mr)}
.vp-f{padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--ln);background:var(--panel)}
.vp-f button{width:100%;min-height:52px;border-radius:14px;font-weight:900;font-size:16px}
.dn-v{gap:12px;align-items:flex-start;background:var(--panel);border:1px solid var(--ln);border-radius:12px;padding:9px 12px}.dn-v b{font-size:15.5px;text-align:right;flex:1;line-height:1.35;color:var(--mr)}
</style>
</head>""")
R("function dnFmt(","""/* T14: layar Pilih Pelanggaran untuk <select> jenis pelanggaran/denda */
function vpSplit(x){var m=/^(.*?)\\s*(\\([^()]*\\))$/.exec(x);return m?[m[1],m[2]]:[x,''];}
function vpLbl(sel){var b=sel&&sel.nextElementSibling;if(!b||!b.classList.contains('vp-btn'))return;var o=sel.options[sel.selectedIndex],p=vpSplit(o?o.textContent:'— pilih —');
 b.innerHTML='<span>'+esc(p[0])+(p[1]?' <small>'+esc(p[1])+'</small>':'')+'</span><i aria-hidden="true">›</i>';}
function vpEnhance(sel){if(!sel||sel.classList.contains('vp-hid'))return;sel.classList.add('vp-hid');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
 var b=document.createElement('button');b.type='button';b.className='vp-btn';b.id=sel.id+'Btn';b.setAttribute('aria-haspopup','dialog');sel.parentNode.insertBefore(b,sel.nextSibling);
 b.onclick=function(){vpOpen(sel);};vpLbl(sel);}
function vpBadge(L){var p=/\\(([^)]+)\\)/.exec(L),n=/\\+(\\d+)/.exec(L),t=[];if(n)t.push('+'+n[1]+' lawan');if(p)t.push(p[1]);if(/ringan/i.test(L))t.push('Ringan');
 return t.length?'<span class="vp-bd '+(/ringan/i.test(L)?'g':(n||/berat/i.test(L)?'r':'y'))+'">'+esc(t.join(' · '))+'</span>':'';}
function vpOpen(sel){var or=/^o\\d/.test(sel.value||'o'),v=sel.value,bg=document.createElement('div');bg.className='vp-bg';bg.id='vpBg';
 var gs=[].map.call(sel.querySelectorAll('optgroup'),function(g){var L=g.label;return '<div class="vp-g"><div class="vp-gh"><b>'+esc(L.replace(/\\s*\\([^)]*\\)/,'').replace(/\\s*\\+\\d+\\s*$/,''))+(/\\(/.test(L)?' ('+esc(/\\(([^)]+)\\)/.exec(L)[1])+')':'')+'</b>'+vpBadge(L)+'</div>'+
  [].map.call(g.querySelectorAll('option'),function(o){var p=vpSplit(o.textContent);return '<button type="button" class="vp-r" role="radio" data-vp="'+esc(o.value)+'"><span>'+esc(p[0])+(p[1]?' <small>'+esc(p[1])+'</small>':'')+'</span><em aria-hidden="true"></em></button>';}).join('')+'</div>';}).join('');
 bg.innerHTML='<div class="vp" role="dialog" aria-modal="true" aria-label="Pilih pelanggaran"><div class="vp-h"><button type="button" data-vpx aria-label="Kembali">←</button><div><b>'+(or?'Pilih Pelanggaran':'Pilih Jenis Denda')+'</b><span>'+(or?'Pasal & aturan permainan ORADO':'Jenis pelanggaran & nilai denda')+'</span></div><button type="button" data-vpx aria-label="Tutup">✕</button></div>'+
  '<div class="vp-b" role="radiogroup">'+gs+'</div><div class="vp-f"><button type="button" id="vpOk">'+(or?'Konfirmasi Pelanggaran':'Konfirmasi')+'</button></div></div>';
 document.body.appendChild(bg);
 function mark(){[].forEach.call(bg.querySelectorAll('[data-vp]'),function(r){var on=r.dataset.vp===v;r.classList.toggle('on',on);r.setAttribute('aria-checked',String(on));r.querySelector('em').textContent=on?'✓':'';});}
 function close(){bg.remove();document.removeEventListener('keydown',kb,true);var b=$(sel.id+'Btn');if(b)b.focus();}
 function kb(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}}
 bg.addEventListener('click',function(e){if(e.target===bg||e.target.closest('[data-vpx]')){close();return;}var r=e.target.closest('[data-vp]');if(r){v=r.dataset.vp;mark();return;}
  if(e.target.closest('#vpOk')){if(sel.value!==v){sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));}vpLbl(sel);close();}});
 document.addEventListener('keydown',kb,true);mark();var on=bg.querySelector('.vp-r.on');if(on)on.scrollIntoView({block:'center'});}
function dnFmt(""")
R("T.onchange=function(){pl();draw();};","T.onchange=function(){pl();draw();vpLbl(T);};vpEnhance(T);",2)
open(dst,'w',encoding='utf-8').write(s);print('ok')
