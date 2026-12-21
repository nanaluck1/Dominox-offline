# T6b: dibuat dari hasil T6. python3 dev/t6b/apply_t6b.py index-t6-skor.html index-t6b-denda.html
import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read()
rd=lambda p:open(os.path.join(here,p),encoding='utf-8').read()
skor=open(os.path.join(here,'..','t6','skor.js'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
k=skor
def K(a,b):
    global k
    c=k.count(a);assert c==1,(c,a[:90]);k=k.replace(a,b)
# ---- revisi timer: diam saat dibuka, ketuk angka untuk mulai, hanya tombol RESET, durasi 15/30 ----
K("SKX_DUR=[10,15,20,30]","SKX_DUR=[15,30]")
K("function sktSet(sec){if(SKX_DUR.indexOf(+sec)<0)sec=30;sec=Math.min(30,+sec);SKT.dur=sec;SKT.left=sec*1000;SKT.run=false;SKT.over=false;skxPrefSet('dur',sec);sktDraw();}",
  "function sktSet(sec){if(SKT.run)return;if(SKX_DUR.indexOf(+sec)<0)sec=30;SKT.dur=+sec;skxPrefSet('dur',SKT.dur);sktReset();}")
K("function sktStart(){if(SKT.run)return;if(SKT.left<=0){SKT.left=SKT.dur*1000;SKT.over=false;}SKT.end=","function sktStart(){if(SKT.run||SKT.over)return;SKT.left=SKT.dur*1000;SKT.end=")
K("function sktPause(){if(!SKT.run)return;SKT.left=Math.max(0,SKT.end-sktNow());SKT.run=false;sktDraw();}\n","")
K("el.textContent=String(s);","el.textContent=('0'+Math.floor(s/60)).slice(-2)+':'+('0'+s%60).slice(-2);")
K("st.textContent=s<=0&&SKT.over?'WAKTU HABIS':SKT.run?'berjalan':(ms<SKT.dur*1000?'dijeda':'siap');","st.textContent=SKT.over?'WAKTU HABIS':SKT.run?'berjalan':'siap';")
K(" var go=document.getElementById('sktGo');if(go){go.textContent=SKT.run?'PAUSE':(ms>0&&ms<SKT.dur*1000?'LANJUTKAN':'MULAI');go.dataset.st=SKT.run?'run':'idle';}",
  " var tp=document.getElementById('sktTap');if(tp){var idle=!SKT.run&&!SKT.over;tp.classList.toggle('idle',idle);tp.setAttribute('aria-disabled',String(!idle));tp.setAttribute('aria-label',idle?'Ketuk untuk memulai timer':SKT.run?'Timer berjalan':'Waktu habis, tekan RESET');var hn=document.getElementById('sktHint');if(hn)hn.textContent=idle?'KETUK ANGKA UNTUK MULAI':SKT.run?'':'Tekan RESET untuk mengulang';}")
K("<div class=\"skx-tmn\"><span id=\"sktNum\">30</span><i>detik</i></div>","<button class=\"skx-tmn idle\" id=\"sktTap\" data-skx=\"tap\"><span id=\"sktNum\">00:30</span><i id=\"sktHint\"></i></button>")
K("<div class=\"skx-tmc\"><button id=\"sktGo\" data-skx=\"go\">MULAI</button><button class=\"sec\" data-skx=\"reset\">RESET","<div class=\"skx-tmc\"><button class=\"sec\" data-skx=\"reset\">RESET")
K("s+' dtk</button>'","s+' detik</button>'")
K("else if(a==='go'){if(SKT.run)sktPause();else sktStart();}","else if(a==='tap')sktStart();")
K("var pr=skxPref();if(SKT.dur!==pr.dur&&!SKT.run)sktSet(pr.dur);","var pr=skxPref();SKT.dur=pr.dur;sktReset();")
K("SKX=null;sktPause();}","SKX=null;sktReset();}")
# ---- denda di halaman penghitung + ringkasan ----
K("'<div class=\"skx-st\" id=\"skxSt\"></div><div id=\"skxH\"></div>'","'<div class=\"skx-st\" id=\"skxSt\"></div><div id=\"skxH\"></div><div id=\"dnBox\"></div>'")
K(" var sn=$('sktSnd');if(sn)sn.textContent="," dnDraw();var sn=$('sktSnd');if(sn)sn.textContent=")
K("if(A!==+m.sa||B!==+m.sb)return false;","if(d.dn){A=Math.max(0,A-(+d.dn[0]||0));B=Math.max(0,B-(+d.dn[1]||0));}if(A!==+m.sa||B!==+m.sb)return false;")
K("+' · rincian</button>';}","+(d.dn&&d.raw?' · skor asli '+d.raw[0]+'–'+d.raw[1]:'')+' · rincian</button>';}")
K("'<p class=\"mut\" style=\"font-size:12.5px\">'+(d.bk?","(d.dn&&d.raw?'<p class=\"dnr\" style=\"font-size:13px;margin:8px 0 0\">Skor asli '+d.raw[0]+'–'+d.raw[1]+' · denda Merah '+dnFmt(d.dn[0])+' · Biru '+dnFmt(d.dn[1])+' · <b>skor akhir '+m.sa+'–'+m.sb+'</b></p>':'')+'<p class=\"mut\" style=\"font-size:12.5px\">'+(d.bk?")
K(" var A=skxSum(r,'a'),B=skxSum(r,'b'),df=A-B,"," var A0=skxSum(r,'a'),B0=skxSum(r,'b'),dq=dnSum(t,x),ded=dnCfg(t).mode==='kurang',A=ded?Math.max(0,A0-dq.a):A0,B=ded?Math.max(0,B0-dq.b):B0,df=A-B,")
K("'<div class=\"skx-st\"><span>Selisih <b>'+Math.abs(df)","dnSumHTML(t,A0,B0,dq,ded,A,B)+'<div class=\"skx-st\"><span>Selisih <b>'+Math.abs(df)")
K("close();skxCommit(x,A,B);};});}","close();skxCommit(x,A,B,ded?{raw:[A0,B0],dn:[dq.a,dq.b]}:null);};});}")
K("function skxCommit(x,A,B){","function skxCommit(x,A,B,DN){")
K("r:d.r.map(function(y){return d.bk?[y.a,y.b,y.k||0]:[y.a,y.b];}),at:Date.now()};","r:d.r.map(function(y){return d.bk?[y.a,y.b,y.k||0]:[y.a,y.b];}),at:Date.now()};if(DN){rd.raw=DN.raw;rd.dn=DN.dn;}")
R(skor,k+"\n"+rd('denda.js'))
# gaya
R("\n</style>\n</head>","\n"+rd('denda.css')+"</style>\n</head>")
# kartu partai: baris denda
R("skxCardLine(t,m,nA,nB)+","skxCardLine(t,m,nA,nB)+dnCardLine(t,m,nA,nB)+")
# daftar pelanggaran lama: jenis 'denda' (tidak dipilih di dialog sanksi lama)
R("var SANKSI={peringatan:'Peringatan',","var SANKSI={denda:'Denda',peringatan:'Peringatan',")
R("<select id=\"vK\">'+Object.keys(SANKSI).map(","<select id=\"vK\">'+Object.keys(SANKSI).filter(function(k){return k!=='denda';}).map(")
R("<b>'+esc(SANKSI[v.sanksi]||v.sanksi)+' — '+esc(v.kind)+'</b>","<b>'+esc(SANKSI[v.sanksi]||v.sanksi)+(v.sanksi==='denda'?' '+dnFmt(+v.tot||0)+(v.n>1?' ('+v.n+'×)':''):'')+' — '+esc(v.kind)+'</b>")
# Riwayat aktivitas & izin: perubahan yang hanya menyangkut catatan denda = jenis 'denda' (boleh untuk operator skor & wasit)
R("else if(kind==='T')type=audClassT(ref);","else if(kind==='T')type=ref==='viol'&&dnOnly(bo,ao)?'denda':audClassT(ref);")
R("var AUD_LBL={","var AUD_LBL={denda:'Denda pelanggaran',")
R("'pelanggaran','grup_zona'","'pelanggaran','denda','grup_zona'")
R("skor:{skor_input:1,","skor:{denda:1,skor_input:1,")
R("wasit:{skor_input:1,","wasit:{denda:1,skor_input:1,")
# kartu pengaturan di Lainnya
R(" h+=orgCard();\n"," h+=orgCard();\n if(t)h+=dnCard(t);\n")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
