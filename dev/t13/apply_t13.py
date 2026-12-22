# T13: kotak Match Timer lebih ringkas: 15 dtk · 30 dtk · RESET satu baris, tombol lebih pendek, +11 sejajar.
# python3 dev/t13/apply_t13.py index.html index-t13-timer.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R("""'</div><div class="skx-tmc"><button class="sec" data-skx="reset">RESET</button>'+(orOn(t)?'<button class="sec or-wt" data-skx="wto">+11 LEWAT 30 DTK</button>':'')+'</div></div>'+""",
  """'<button class="sec skx-rs" data-skx="reset">RESET</button></div>'+(orOn(t)?'<div class="skx-tmc"><button class="sec or-wt" data-skx="wto">+11 LEWAT 30 DTK</button></div>':'')+'</div>'+""")
R("\n</style>\n</head>","""
/* ---- Match Timer ringkas (patch T13) ---- */
.skx-tm{padding:8px 10px 10px}
.skx-tmn span{font-size:64px}.skx-tmn i{font-size:12px}
.skx-wo{font-size:15px;padding:4px;margin-bottom:6px;border-radius:8px}
.skx-tmd{grid-template-columns:1fr 1fr 1.2fr;gap:6px;margin-bottom:0}
.skx-tmd button{min-height:40px;padding:4px 6px;font-size:14px;font-weight:800;border-radius:10px}
.skx-tmd .skx-rs{font-weight:900;letter-spacing:.06em;color:var(--mr)}
.skx-tmc{grid-template-columns:1fr;margin-top:6px}
.skx-tmc button,.skx-tmc .or-wt{min-height:40px;font-size:14px;margin-left:0;border-radius:10px;letter-spacing:.03em}
</style>
</head>""")
# dropdown "Pemain yang melanggar" dihapus: pelanggaran/denda dicatat per tim (tombol Tim Merah / Tim Biru)
R("""'<div id="dnPlW"><label>Pemain yang melanggar</label><select id="dnPl"></select></div>'+""","""'<div id="dnPlW" hidden><select id="dnPl"></select></div>'+""",2)
R("var ind=y&&y.scope==='ind'&&/<option value=\"p/.test(o);","var ind=false;",2)
R("pk=$('dnPl').value","pk=''",2)
open(dst,'w',encoding='utf-8').write(s);print('ok')
