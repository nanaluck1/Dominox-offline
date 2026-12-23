# T42: keterangan "MENANG SET PENENTU" di bagan, layar TV, halaman publik, kartu, dan penghitung (di atas T41)
# pakai: python3 apply_t42.py <index-t41> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# dihitung dari skor set yang tersimpan, jadi hasil lama ikut diberi keterangan
R("function aggTxt(m){","""function decTxt(m,t){t=t||cur();if(!t||koMode(t)!=='2'||!m||m.st!=='done'||!m.sets)return '';var S=m.sets.filter(function(z){return z&&z[0]!=null;});if(S.length!==3)return '';
 var w=0,p=0;[0,1].forEach(function(i){var d=S[i][0]-S[i][1];p+=d;w+=d>0?1:d<0?-1:0;});return w===0&&p===0&&S[2][0]!==S[2][1]?S[2][0]+'–'+S[2][1]:'';}
function aggTxt(m){""")
R("(m.agg?' · agregat '+aggTxt(m):'')+')';}","(m.agg?' · agregat '+aggTxt(m):decTxt(m)?' · set penentu':'')+')';}")
R("(m.agg?' · menang agregat '+aggTxt(m):' · agregat '+aggTxt(m))","(m.agg?' · menang jumlah poin '+aggTxt(m):decTxt(m,t)?' · jumlah poin sama '+aggTxt(m)+' · <b>menang set penentu '+decTxt(m,t)+'</b>':' · jumlah poin '+aggTxt(m))")
R("am.st==='done'&&am.agg?'MENANG POIN '+aggTxt(am):'';","am.st==='done'?(am.agg?'MENANG POIN '+aggTxt(am):decTxt(am,t)?'MENANG SET PENENTU '+decTxt(am,t):''):'';")
R("'● LIVE'+(lvv&&lvv.s?' · SET '+lvv.s+' ('","'● LIVE'+(lvv&&lvv.s?' · SET '+(koMode(t)==='2'&&lvv.s===3?'PENENTU':lvv.s)+' ('")
R("function tvScoreTxt(m){","function tvScoreTxt(m,t){")
R("(m.agg?' · MENANG POIN '+aggTxt(m):'');}","(m.agg?' · MENANG POIN '+aggTxt(m):decTxt(m,t)?' · MENANG SET PENENTU':'');}")
R("m.sets?tvScoreTxt(m):","m.sets?tvScoreTxt(m,t):")
R("sc:tvScoreTxt(m),","sc:tvScoreTxt(m,t),")
# penghitung
R("C.mode!=='one'?' '+C.wins.a+'–'+C.wins.b:'')+' · ketuk SELESAI","C.mode!=='one'?' '+C.wins.a+'–'+C.wins.b+(orDec(C)?' · set penentu':''):'')+' · ketuk SELESAI")
R("function orMt(mode){","function orDec(C){return C.mode==='2'&&C.done&&!C.byAgg&&!!C.agg&&!C.agg.w;}\nfunction orMt(mode){")
R(" – Biru '+C.agg.b+'.';}"," – Biru '+C.agg.b+'.';else if(orDec(C))warn='Set 1–1 dan jumlah poin sama ('+C.agg.a+'–'+C.agg.b+'). Pemenang ditentukan set penentu.';}")
open(dst,'w',encoding='utf-8').write(s)
