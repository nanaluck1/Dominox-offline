# T20: layar publik — tanda LIVE + skor berjalan di bagan & fase grup; slide "Sedang main" dihapus.
# python3 dev/t20/apply_t20.py index.html index-t20-live.html
import sys,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)

# A. helper status live
R("function isDone(m){return m.st!=='pending';}",
  "function isDone(m){return m.st!=='pending';}\n"
  "/* T20: partai sedang berlangsung = dipanggil ke meja atau penghitung skor sudah berjalan (m.lv, dikirim lewat sinkron) */\n"
  "function lvOf(m){if(!m||isDone(m))return null;var v=m.lv;return v&&Date.now()-(+v.at||0)<216e5?v:null;}\n"
  "function isLiveM(m){return !!m&&!isDone(m)&&(!!m.live||!!lvOf(m));}\n"
  "var BRLV=false;")
# B. urutan gabung sinkron ikut waktu skor berjalan
R("function mWhen(m){return Math.max(+m.at||0,+m.calledAt||0);}",
  "function mWhen(m){return Math.max(+m.at||0,+m.calledAt||0,m.lv?+m.lv.at||0:0);}")
# C. skor berjalan tidak dicatat di Riwayat aktivitas
R("var AUD_SKIP={timeUp:1};","var AUD_SKIP={timeUp:1,lv:1};")
# D. penghitung menulis skor berjalan ke partai
R("sn.textContent=skxPref().snd?'🔔 Suara ON':'🔕 Suara OFF';}",
  "sn.textContent=skxPref().snd?'🔔 Suara ON':'🔕 Suara OFF';skxLive();}\n"
  "function skxLive(){if(!SKX)return;var t=cur();if(!t||t.id!==SKX.t)return;var m=(t.matches||[]).find(function(z){return z.id===SKX.id;})||findKO(t,SKX.id);if(!m||isDone(m))return;\n"
  " var r=SKX.d.r,v=null;\n"
  " if(SKX.or){var C=orNow();if(C){var s0=C.sets[C.cur]||{A:0,B:0};if(r.length||orViol(t,SKX.id).length)v={a:s0.A,b:s0.B,s:C.cur+1,wa:C.wins.a,wb:C.wins.b,n:r.length};}}\n"
  " else if(r.length)v={a:skxSum(r,'a'),b:skxSum(r,'b'),n:r.length};\n"
  " var o1=m.lv?JSON.stringify(Object.assign({},m.lv,{at:0})):'',o2=v?JSON.stringify(Object.assign({},v,{at:0})):'';if(o1===o2)return;\n"
  " if(v){v.at=Date.now();m.lv=v;}else delete m.lv;save(true);}")
# E. hasil disimpan / dikosongkan → skor berjalan dihapus
R("if(!m)return;if(!('rd' in patch))delete m.rd;","if(!m)return;delete m.lv;if(!('rd' in patch))delete m.rd;")
# F. bagan (gambar): bingkai merah + label LIVE + skor berjalan (hanya di layar TV)
R("x.fillStyle=IMG.boxBg;x.strokeStyle=xm.m.live?IMG.live:IMG.boxStroke;x.lineWidth=xm.m.live?4:2;",
  "var LV=BRLV&&!res&&xm.a&&xm.b&&isLiveM(xm.m),lvv=LV?lvOf(xm.m):null;\n"
  "  x.fillStyle=IMG.boxBg;x.strokeStyle=xm.m.live||LV?IMG.live:IMG.boxStroke;x.lineWidth=xm.m.live||LV?4:2;")
R("var s2=res&&res.bye?'':sc(xm.m,r[1]);if(s2){x.textAlign='right';x.font='900 26px \"Barlow Condensed\",\"Arial Narrow\",sans-serif';x.fillStyle=isW?IMG.sW:IMG.sL;",
  "var s2=res&&res.bye?'':(lvv?String(r[1]==='a'?lvv.a:lvv.b):sc(xm.m,r[1]));if(s2){x.textAlign='right';x.font='900 26px \"Barlow Condensed\",\"Arial Narrow\",sans-serif';x.fillStyle=lvv?IMG.live:isW?IMG.sW:IMG.sL;")
R("  if(label){x.textAlign='left';x.fillStyle=IMG.sub;x.font='600 17px Inter,sans-serif';x.fillText(label,bx+4,by-8);}}",
  "  if(label){x.textAlign='left';x.fillStyle=IMG.sub;x.font='600 17px Inter,sans-serif';x.fillText(label,bx+4,by-8);}\n"
  "  if(LV){var lt='● LIVE'+(lvv&&lvv.s?' · SET '+lvv.s+' ('+lvv.wa+'–'+lvv.wb+')':'');x.font='800 16px Inter,sans-serif';var lw=x.measureText(lt).width+20,lx=bx+boxW-lw-8,ly=by-13;\n"
  "   x.fillStyle=IMG.live;x.beginPath();x.roundRect?x.roundRect(lx,ly,lw,26,13):x.rect(lx,ly,lw,26);x.fill();x.fillStyle='#fff';x.textAlign='left';x.fillText(lt,lx+10,ly+19);}}")
# G. slide: hapus "Sedang main", tambah partai fase grup, tanda LIVE di klasemen & bagan
L=s.split('\n')
i0=[i for i,l in enumerate(L) if l.startswith(" if((t.tables|0)>0&&hasSched(t)){var occ=occupied(t)")]
assert len(i0)==1;i0=i0[0]
assert L[i0+1].startswith("  for(var k=1;k<=(t.tables|0);k++)")
assert L[i0+2].startswith("  var nxR=null;") and L[i0+3].startswith("  if(nxR!=null&&roundTime(t,nxR))")
assert L[i0+4].startswith("  var PS=6,pgs=[]") and L[i0+5].startswith("  var qh=") and L[i0+6].startswith("  pgs.forEach(function(pg,pi){S.push({title:'Sedang main'") and L[i0+6].endswith("qh});});}")
L[i0]=" if((t.tables|0)>0&&hasSched(t)){"
del L[i0+4:i0+7];del L[i0+1]
L.insert(i0+3," }")
s='\n'.join(L)
R(" /* meja */\n"," var LVI={};(t.matches||[]).forEach(function(m){if(m.stage==='group'&&isLiveM(m)){LVI[m.a]=1;LVI[m.b]=1;}});\n /* meja */\n")
R(" /* hasil terbaru */\n",
  " /* T20: partai fase grup — LIVE & skor berjalan */\n"
  " if(t.format!=='ko')groupsOf(t).forEach(function(g){var ms=(t.matches||[]).filter(function(m){return m.stage==='group'&&(t.format==='league'||m.group===g);}),rr=null;\n"
  "  ms.forEach(function(m){if(!isDone(m)&&(rr==null||m.round<rr))rr=m.round;});if(rr==null)return;\n"
  "  var rows=ms.filter(function(m){return m.round===rr||isLiveM(m);}),ord=function(m){return isLiveM(m)?0:isDone(m)?2:1;};rows.sort(function(a,b){return ord(a)-ord(b)||a.round-b.round;});\n"
  "  tvChunks(rows,8).forEach(function(pg,pi,all){S.push({title:'Partai '+(isG(t)?gLabel(t,g)+' · ':'')+'Ronde '+rr+(all.length>1?' ('+(pi+1)+'/'+all.length+')':''),html:'<div class=\"tv-res\">'+pg.map(tvMRow.bind(null,t)).join('')+'</div>'});});});\n"
  " /* hasil terbaru */\n")
R("<td class=\"l\">'+esc(r.name)+(clubOf(t,r.id)?'<small class=\"club\">'+esc(clubOf(t,r.id))+'</small>':'')+'</td>'+stDefs(t)",
  "<td class=\"l\">'+esc(r.name)+(LVI[r.id]?' <b class=\"tv-lv\">LIVE</b>':'')+(clubOf(t,r.id)?'<small class=\"club\">'+esc(clubOf(t,r.id))+'</small>':'')+'</td>'+stDefs(t)")
R("koList(t).forEach(function(o){if(o.K.size<=32)S.push({title:'Bagan'+(o.label?' '+o.label:''),html:'<div class=\"tv-br\"><img src=\"'+drawBracket(t,o.K,o.label).toDataURL('image/jpeg',.85)+'\" alt=\"\"></div>'});});",
  "koList(t).forEach(function(o){if(o.K.size<=32)S.push({title:'Bagan'+(o.label?' '+o.label:''),html:'<div class=\"tv-br\"><img src=\"'+tvBr(t,o.K,o.label)+'\" alt=\"\"></div>'});});")
R("var sc=x.res?(x.m.st==='done'?x.m.sa+' – '+x.m.sb:'WO'):(x.m.live?'🎯 M'+x.m.tb:'vs');",
  "var lq=!x.res&&x.a&&x.b?lvOf(x.m):null,sc=x.res?(x.m.st==='done'?x.m.sa+' – '+x.m.sb:'WO'):lq?'<b class=\"tv-lv\">LIVE</b><br>'+lq.a+' – '+lq.b:(x.m.live?'<b class=\"tv-lv\">LIVE</b>':'vs');")
R("function tvClock(){",
  "function tvBr(t,K,l){BRLV=true;try{return drawBracket(t,K,l).toDataURL('image/jpeg',.85);}finally{BRLV=false;}}\n"
  "function tvMRow(t,m){var L=isLiveM(m),v=L?lvOf(m):null,d=isDone(m),w=d?(setWinner(m)==='a'?m.a:setWinner(m)==='b'?m.b:null):null,\n"
  " sc=L?'<b class=\"tv-lv\">LIVE</b>'+(v?'<br>'+v.a+' – '+v.b:''):d?(m.st==='done'?m.sa+' – '+m.sb:(m.st==='wo2'?'WO ganda':'WO')):'vs',\n"
  " lb=L?[m.live&&m.tb?'Meja '+m.tb:'',v&&v.s?'Set '+v.s+' · '+v.wa+'–'+v.wb:'',v&&!v.s?v.n+' ronde':''].filter(Boolean).join(' · '):(d?'Selesai':(m.set?'Set '+m.set:''));\n"
  " return '<div class=\"rw'+(L?' lv':'')+(d?' dn':'')+'\"><span class=\"n ra'+(w&&w===m.a?' w':'')+'\">'+esc(pname(t,m.a))+tvCl(t,m.a)+'</span><span class=\"s\">'+sc+'</span><span class=\"n'+(w&&w===m.b?' w':'')+'\">'+esc(pname(t,m.b))+tvCl(t,m.b)+'</span><span class=\"l\">'+esc(lb)+'</span></div>';}\n"
  "function tvClock(){")
# H. CSS (blok style utama, satu-satunya </style> di awal baris)
CSS=("#tv .tv-lv{display:inline-block;background:#e0262d;color:#fff;font-family:Inter,sans-serif;font-size:1.7vmin;font-weight:800;letter-spacing:.2vmin;line-height:1.5;padding:0 1vmin;border-radius:.6vmin;vertical-align:middle;animation:tvLv 1.2s ease-in-out infinite}\n"
 "#tv .tv-st .tv-lv{font-size:1.6vmin;margin-left:.8vmin}\n"
 "#tv .tv-res .rw.lv{border-left-color:#e0262d;box-shadow:inset 0 0 0 .25vmin rgba(224,38,45,.6)}\n"
 "#tv .tv-res .rw.lv .s{color:#e0262d;line-height:1.1}\n"
 "#tv .tv-res .rw.dn{opacity:.75}\n"
 "@keyframes tvLv{50%{opacity:.4}}")
R("\n</style>\n","\n"+CSS+"\n</style>\n")
open(dst,'w',encoding='utf-8').write(s)
print('ok',dst)
