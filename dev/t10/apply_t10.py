# T10: Balak Berjalan = balak pembuka tiap putaran (putaran 1 = balak 0, putaran 2 = balak 1, ... balak 6, lalu kembali 0).
# python3 dev/t10/apply_t10.py index.html index-t10-balak.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
# helper: balak berikut menurut urutan, dan penomoran ulang untuk mode OTOMATIS
R("function skxClearIn(){$('skxA').value='';$('skxB').value='';$('skxK').value='0';}",
  "function skxClearIn(){$('skxA').value='';$('skxB').value='';$('skxK').value='0';if(SKX)SKX.kn=null;}\n"
  "/* T10: Balak Berjalan = balak pembuka tiap putaran: putaran 1 = balak 0, putaran 2 = balak 1, … balak 6, lalu kembali ke 0 */\n"
  "function skxBkNext(r){var l=r.length?r[r.length-1].k:null;return (l==null||isNaN(+l))?r.length%7:((+l)+1)%7;}\n"
  "function skxBkRe(d){if(d&&d.bk&&d.bka)d.r.forEach(function(x,i){x.k=i%7;});}\n"
  "function skxBkLast(r){var l=r.length?r[r.length-1]:null;l=l&&(l.k!=null?l.k:l[2]);return l==null?'–':l;}")
# input
R("if(SKX.d.bk&&!/^\\d*$/.test(k)){toast('Jumlah balak harus angka bulat.',3500);return null;}",
  "if(SKX.d.bk&&!SKX.d.bka&&!/^[0-6]$/.test(k)){toast('Balak harus angka 0 sampai 6.',3500);return null;}")
R("k:SKX.d.bk?(SKX.d.bka?1:(+k||0)):null};}","k:SKX.d.bk?(SKX.d.bka?skxBkNext(SKX.d.r):+k):null};}")
R("else{r.push(v);toast('✓ Putaran '+r.length+' dicatat',1600);}\n skxPersist();",
  "else{r.push(v);toast('✓ Putaran '+r.length+' dicatat',1600);}\n skxBkRe(SKX.d);skxPersist();")
R("SKX.d.r.splice(i,1);if(SKX.ed===i){SKX.ed=-1;skxClearIn();}else if(SKX.ed>i)SKX.ed--;skxPersist();",
  "SKX.d.r.splice(i,1);skxBkRe(SKX.d);if(SKX.ed===i){SKX.ed=-1;skxClearIn();}else if(SKX.ed>i)SKX.ed--;skxPersist();")
R("var k=$('skxK'),v=Math.max(0,(parseInt(k.value,10)||0)+(a==='bk+'?1:-1));k.value=v;",
  "var k=$('skxK'),v=((parseInt(k.value,10)||0)+(a==='bk+'?1:-1)+7)%7;k.value=v;")
# pilihan OTOMATIS / ON: nomori ulang
R("$('skxBa').onchange=function(){SKX.d.bka=this.checked;","$('skxBa').onchange=function(){SKX.d.bka=this.checked;skxBkRe(SKX.d);SKX.kn=null;")
R("$('skxBk').onchange=function(){SKX.d.bk=this.checked;","$('skxBk').onchange=function(){SKX.d.bk=this.checked;skxBkRe(SKX.d);SKX.kn=null;")
R("d.bk=!!x.m.rd.bk;d.bka=!!x.m.rd.ba;d.r=x.m.rd.r.map(function(y){return {a:+y[0]||0,b:+y[1]||0,k:y[2]==null?null:+y[2]};});",
  "d.bk=!!x.m.rd.bk;d.bka=!!x.m.rd.ba;d.r=x.m.rd.r.map(function(y){return {a:+y[0]||0,b:+y[1]||0,k:y[2]==null?null:+y[2]};});skxBkRe(d);")
# teks
R("OTOMATIS <small>(+1 balak tiap input skor)</small>","OTOMATIS <small>(putaran 1 = balak 0, lalu 1, 2 … 6, kembali 0)</small>")
R('aria-label="Jumlah balak putaran ini"','aria-label="Balak putaran ini (0 sampai 6)"')
# status penghitung: balak berikut; isian manual terisi balak berikut
R("(d.bk?'<span>Total balak <b>'+skxSum(r,'k')+'</b></span>':'');",
  "(d.bk?'<span>Balak berikut <b>'+skxBkNext(r)+'</b></span>':'');var kn=r.length+'|'+d.bk+'|'+d.bka;if(SKX.ed<0&&SKX.kn!==kn){SKX.kn=kn;$('skxK').value=skxBkNext(r);}")
# tabel: balak per putaran, tanpa total
R("(bk?'<td>'+(x.k||0)+'</td>':'')","(bk?'<td>'+(x.k==null?'–':x.k)+'</td>':'')")
R("(bk?'<td>'+skxSum(r,'k')+'</td>':'')","(bk?'<td></td>':'')")
# ringkasan & kartu
R("(SKX.d.bk?'<span>Total balak <b>'+skxSum(r,'k')+'</b></span>':'')","(SKX.d.bk?'<span>Balak terakhir <b>'+skxBkLast(r)+'</b></span>':'')")
R("bk=d.bk?d.r.reduce(function(s,x){return s+(+x[2]||0);},0):null;","bk=d.bk?skxBkLast(d.r):null;")
R("(bk!=null?' · '+bk+' balak':'')","(bk!=null?' · balak terakhir '+bk:'')")
open(dst,'w',encoding='utf-8').write(s);print('ok')
