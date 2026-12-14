import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'livecenter.js'),encoding='utf-8').read()
def R(a,b):
    global s
    n=s.count(a);assert n==1,(n,a[:80]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
R("var TITLES={audit:'Riwayat Aktivitas',","var TITLES={live:'Live Center',audit:'Riwayat Aktivitas',")
R("else if(!t)h=needTour();","else if(!t)h=needTour();else if(V==='live')h=vLive(t);")
R("bind();try{audBind();}catch(e){}}","bind();try{audBind();}catch(e){}try{lcBind();}catch(e){}}")
R(" h+=gdCard();\n"," h+='<div class=\"card\"><h2><svg class=\"ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12h4l3-8 4 16 3-8h4\"/></svg>Live Center</h2><p class=\"mut\" style=\"margin-top:0\">Pantau semua meja dalam satu halaman: partai berjalan, menunggu, selesai, terlambat, antrean, dan progres turnamen.</p><button class=\"sec\" style=\"width:100%\" onclick=\"DX.go(\\'live\\')\">Buka Live Center</button></div>';\n h+=gdCard();\n")
R("ORD=['Bagikan ke grup WA',","ORD=['Live Center','Bagikan ke grup WA',")
R("/Bagikan ke grup|Flyer|Laporan|Layar TV|Rekap|Technical|ID card/.test(tt)","/Live Center|Bagikan ke grup|Flyer|Laporan|Layar TV|Rekap|Technical|ID card/.test(tt)")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
