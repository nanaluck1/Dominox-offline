# T17: timer hanya 30 detik (tombol 15/30 dihapus), RESET selebar kotak, tombol +11 LEWAT 30 DTK hanya saat waktu habis,
#      banner WAKTU HABIS tidak lagi menghilang setelah berkedip (tidak ada ruang kosong).
# python3 dev/t17/apply_t17.py index.html index-t17-timer30.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R("SKX_DUR=[15,30]","SKX_DUR=[30]")
R("""'<div class="skx-tmd">'+SKX_DUR.map(function(s){return '<button class="sm sec" data-skt="'+s+'">'+s+' detik</button>';}).join('')+'<button class="sec skx-rs" data-skx="reset">RESET</button></div>'+(orOn(t)?'<div class="skx-tmc"><button class="sec or-wt" data-skx="wto">+11 LEWAT 30 DTK</button></div>':'')+'</div>'+""",
  """(orOn(t)?'<div class="skx-wtw"><button class="or-wt" data-skx="wto">+11 LEWAT 30 DTK · CATAT</button></div>':'')+'<div class="skx-tmd"><button class="sec skx-rs" data-skx="reset">RESET</button></div></div>'+""")
R("\n</style>\n</head>","""
/* ---- Timer 30 detik saja, +11 hanya saat waktu habis (patch T17) ---- */
.skx-tmd{grid-template-columns:1fr}.skx-tmd .skx-rs{min-height:44px;font-size:15px}
.skx-wtw{display:none;margin:0 0 8px}.skx-tm.over .skx-wtw{display:block}
.skx-wtw .or-wt{display:block;width:100%;margin:0;background:#fff;color:#c81e1e;border:2px solid #c81e1e;border-radius:10px;min-height:46px;font-size:15px;font-weight:900;letter-spacing:.03em;box-shadow:none}
.skx-tm.over .skx-wo{animation:skxBlink2 1s ease-in-out 6}@keyframes skxBlink2{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.skx-tm.over .skx-wo{animation:none}}
</style>
</head>""")
open(dst,'w',encoding='utf-8').write(s);print('ok')
