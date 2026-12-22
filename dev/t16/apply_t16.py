# T16: "Pelanggaran lainnya" tanpa isian nama (nama tetap "Pelanggaran lainnya"; catatan lama tetap); label "Tim yang melanggar".
# python3 dev/t16/apply_t16.py index.html index-t16-tim.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R("""'<div class="dn-pick"><button class="r" data-sd="r">""","""'<label class="dn-pkl">Tim yang melanggar</label><div class="dn-pick"><button class="r" data-sd="r">""",2)
R("""'<div id="orLn" class="or-ln" style="display:none"><label>Nama pelanggaran</label><input id="orLnN" maxlength="80" placeholder="mis. Terlambat hadir di meja" value="'+esc(E&&E.ok==='lain'?E.kind||'':'')+'">'+""",
  """'<div id="orLn" class="or-ln" style="display:none">'+""")
R("""   var lN='',lP=0;if(y.ok==='lain'){lN=$('orLnN').value.trim();var lv=$('orLnP').value.trim();if(!lN){toast('Isi nama pelanggaran.',3000);$('orLnN').focus();return;}""",
  """   var lN='',lP=0;if(y.ok==='lain'){lN=E&&E.ok==='lain'&&E.kind?E.kind:'Pelanggaran lainnya';var lv=$('orLnP').value.trim();""")
R("{id:'o15',name:'Pelanggaran lainnya (isi nama & poin sendiri)'","{id:'o15',name:'Pelanggaran lainnya (isi poin sendiri)'")
R("y.ok==='lain'?'nama & poin untuk lawan diisi sendiri","y.ok==='lain'?'poin untuk lawan diisi sendiri")
R("\n</style>\n</head>","""
.dn-pkl{display:block;margin:0 0 6px}
</style>
</head>""")
open(dst,'w',encoding='utf-8').write(s);print('ok')
