# T38: tata letak Penghitung skor lebih rapi (di atas T37). Perhitungan tidak berubah.
# pakai: python3 apply_t38.py <index-t37> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# nama pemain tidak diulang bila nama pasangan sudah memuat nama yang sama, apa pun pemisahnya
R("return a.length&&a.join(' & ')!==p.name?a.join(' · '):'';}","var z=function(v){return String(v||'').toLowerCase().replace(/[\\s\\/&·,+\\-]+/g,' ').trim();};return a.length&&z(a.join(' '))!==z(p.name)?a.join(' · '):'';}")
R("else note='Draf ronde sebelumnya dipulihkan ('+d.r.length+' ronde).';","else if(d.r.length)note='Draf ronde sebelumnya dipulihkan ('+d.r.length+' ronde).';")
# timer: angka di kiri, RESET di kanan
R("<button class=\"skx-tmn idle\" id=\"sktTap\"","<div class=\"skx-tmw\"><button class=\"skx-tmn idle\" id=\"sktTap\"")
R("<i id=\"sktHint\"></i></button><div class=\"skx-bar\">","<i id=\"sktHint\"></i></button><button class=\"sec skx-rs\" data-skx=\"reset\">RESET</button></div><div class=\"skx-bar\">")
R("+'<div class=\"skx-tmd\"><button class=\"sec skx-rs\" data-skx=\"reset\">RESET</button></div></div>'+","+'</div>'+")
# kedudukan set di atas kotak skor
R("  '<div class=\"skx-pn\"><div class=\"skx-p r\">","  '<div class=\"skx-st\" id=\"skxSt\"></div><div class=\"skx-pn\"><div class=\"skx-p r\">")
R("  '<div class=\"skx-st\" id=\"skxSt\"></div><div id=\"skxH\">","  '<div id=\"skxH\">")
R("  '<span>Berat set ini: Merah <b>'+C.berat.a+'</b> · Biru <b>'+C.berat.b+'</b></span>';","  (C.berat.a||C.berat.b?'<span class=\"wd\">Berat set ini: Merah <b>'+C.berat.a+'</b> · Biru <b>'+C.berat.b+'</b></span>':'');")
R("' · berganti setelah input skor')","' · ganti otomatis')")
R("Ronde 1 · berganti setelah input skor","Ronde 1 · ganti otomatis")
R("/* ---- Timer 30 detik saja, +11 hanya saat waktu habis (patch T17) ---- */","/* ---- Timer 30 detik saja, +11 hanya saat waktu habis (patch T17) ---- */\n/*T38*/")
i=s.index("</style>",s.index("/*T38*/"))
s=s[:i]+"""
/* ---- Penghitung skor lebih rapi (patch T38) ---- */
.skx-top{margin-bottom:10px}.skx-top button{min-height:46px;padding:0}
.skx-tm{border-width:1px;padding:8px 10px 10px}.skx-tmh{margin-bottom:6px}.skx-tmh button{white-space:nowrap}
.skx-tmw{display:grid;grid-template-columns:1fr 92px;gap:8px;align-items:stretch}.skx-tmn span{display:block;font-size:56px;line-height:1}
button.skx-tmn{padding:6px 0;border-width:1.5px}
.skx-tmw .skx-rs{min-height:0;padding:4px;font-size:15px;font-weight:900;letter-spacing:.06em;color:var(--mr);border-radius:14px}
.skx-bar{margin:8px 0 0}.skx-tm.over .skx-wo{margin:8px 0 0}.skx-wtw{margin:8px 0 0}
#skx .skx-st{gap:0;border:1px solid var(--ln2);border-radius:12px;background:var(--panel);overflow:hidden}
#skx .skx-st span{border:0;border-radius:0;background:transparent;padding:8px 6px;flex:1 1 0}#skx .skx-st span+span{border-left:1px solid var(--ln)}
#skx .skx-st span.wd{flex:1 1 100%;border-left:0;border-top:1px solid var(--ln);padding:5px 6px;font-size:12px;color:#b3121c}#skx .skx-st span.wd b{font-size:13px}
.skx-p{padding:10px}.skx-p .skx-tot{margin:8px 0 0}#skx:not(.skx-ed) .skx-p .skx-tot{margin-top:auto}#skx:not(.skx-ed) .skx-p .skx-tot::before{content:none}
#skx .skx-p>b,#skx .skx-p>span{margin-bottom:6px}
.skx-bc{padding:8px 14px;border-width:1.5px;border-radius:14px}.skx-bc svg{width:84px;height:42px;display:block}.skx-bc>span{flex:0 0 84px;margin:0}.skx-bc b{font-size:24px}.skx-bc span{font-size:13px}
.or-hp{margin:0 0 10px}.skx-tmn i{min-height:1.3em}.skx-ft button{white-space:nowrap}
@media (max-width:380px){.skx-ft button{font-size:14px;padding-left:10px;padding-right:10px}.skx-ft button.grow{font-size:15px}}
@media (max-height:700px){.skx-tmn span{font-size:46px}.skx-tot{font-size:52px}}
"""+s[i:]
open(dst,'w',encoding='utf-8').write(s)
