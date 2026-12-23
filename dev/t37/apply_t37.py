# T37: skor tiap set ikut ke halaman publik, dan skor berjalan dikirim lebih cepat (di atas T36)
# pakai: python3 apply_t37.py <index-t36> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]);s=s.replace(a,b)
R("v={a:s0.A,b:s0.B,s:C.cur+1,wa:C.wins.a,wb:C.wins.b,n:r.length};}}","{v={a:s0.A,b:s0.B,s:C.cur+1,wa:C.wins.a,wb:C.wins.b,n:r.length};if(SKX.or!=='one'){v.bo=C.need*2-1;v.h=C.sets.slice(0,C.cur).map(function(o){return [o.A,o.B];});}}}}")
R("lv:v?[v.a,v.b,v.s||0,v.wa||0,v.wb||0]:null,","lv:v?[v.a,v.b,v.s||0,v.wa||0,v.wb||0,Array.isArray(v.h)?v.h:[],v.bo||0]:null,")
# setelah sinkron membawa perubahan, halaman publik diperbarui segera (paling sering tiap 5 detik), tidak menunggu giliran 12 detik
R("setInterval(function(){pubRun();},12000);","setInterval(function(){pubRun();},12000);\nfunction pubKick(){if(PUB.kick)return;PUB.kick=setTimeout(function(){PUB.kick=null;PUB.kat=Date.now();pubRun();},Math.max(400,5000-(Date.now()-(PUB.kat||0))));}")
R("var np=await syPush(t);if(np)SY.act=Date.now();","var np=await syPush(t);if(np){SY.act=Date.now();pubKick();}")
R(" if(changed)SY.act=Date.now();\n"," if(changed){SY.act=Date.now();pubKick();}\n")
open(dst,'w',encoding='utf-8').write(s)
