import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read()
mod=open(os.path.join(here,'skor.js'),encoding='utf-8').read()
css=open(os.path.join(here,'skor.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:80]);s=s.replace(a,b)
# gaya
R("\n</style>\n</head>","\n"+css+"</style>\n</head>")
# modul
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# kartu partai: identitas Tim Merah (sisi A) dan Tim Biru (sisi B)
R("""'<div class="sc"><div class="tr"><div class="n r'+(wa?' w':'')+'">'+pHTML(t,nA)+'</div>""",
  """'<div class="sc"><div class="tr tmR"><div class="n r'+(wa?' w':'')+'">'+skxTeam(t,nA,'r')+'</div>""")
R("""<div class="tr"><div class="n'+(wb?' w':'')+'">'+pHTML(t,nB)+'</div>""",
  """<div class="tr tmB"><div class="n'+(wb?' w':'')+'">'+skxTeam(t,nB,'b')+'</div>""")
# kartu partai: tombol Penghitung (tidak untuk KO bersistem set) + rincian putaran untuk hasil dari penghitung
R("""'<div class="act"><button class="grow" data-save>Simpan</button>""",
  """skxCardLine(t,m,nA,nB)+(ko&&koMode(t)!=='1'?'':'<button class="sec" data-calc style="width:100%;margin-top:10px;min-height:46px">🧮 Penghitung skor · timer</button>')+'<div class="act"><button class="grow" data-save>Simpan</button>""")
# grid set KO
R("""<b class="'+(wa?'w':'')+'">'+pHTML(t,nA)+'</b><b class="'+(wb?'w':'')+'">'+pHTML(t,nB)+'</b>""",
  """<b class="tmR'+(wa?' w':'')+'">'+skxTeam(t,nA,'r')+'</b><b class="tmB'+(wb?' w':'')+'">'+skxTeam(t,nB,'b')+'</b>""")
# meja yang sedang main
R("""'<div class="tbn">'+pHTML(t,x.a)+'<i>vs</i>'+pHTML(t,x.b)+'</div>""",
  """'<div class="tbn"><span class="tmc r">'+skxTeam(t,x.a,'r')+'</span><i>vs</i><span class="tmc b">'+skxTeam(t,x.b,'b')+'</span></div>""")
# hasil yang diisi lewat jalur lain (kartu biasa, WO, kosongkan) menghapus rincian putaran lama
R("if(!m)return;if(patch.st&&patch.st!=='pending'){patch.at=Date.now();",
  "if(!m)return;if(!('rd' in patch))delete m.rd;if(patch.st&&patch.st!=='pending'){patch.at=Date.now();")
# label Audit Log
R("var AUD_F={sa:'Skor A',sb:'Skor B',","var AUD_F={rd:'Rincian putaran',sa:'Skor A',sb:'Skor B',")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
