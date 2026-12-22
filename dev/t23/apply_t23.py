# T23: layar publik — logo DominoX dihapus dari layar & gambar bagan TV, kaki layar diganti garis waktu tipis,
# penunjuk halaman "HAL n/N", logo penyelenggara (tema) + logo sponsor dipindah ke kepala layar.
# python3 dev/t23/apply_t23.py index-t22-bagan-rapat.html index-t23-layar.html
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
# kepala layar: [logo penyelenggara][nama] ......... [sponsor] (jam dihapus); kaki layar: garis waktu + Layar n dari N
R("'<div class=\"tv-top\"><div><div class=\"nm\">'+esc(t?t.name:'DominoX')+'</div></div><div class=\"ck\" id=\"tvCk\">'+tvClock()+'</div></div>'+",
  "'<div class=\"tv-top\"><div class=\"tv-l\">'+tvLogo(t)+'<div class=\"nm\">'+esc(t?t.name:'DominoX')+'</div></div><div class=\"tv-r\">'+((t&&t.sponsors||[]).length?'<div class=\"tvsp\">'+t.sponsors.map(function(sp){return safeImg(sp.img)?'<img src=\"'+safeImg(sp.img)+'\" alt=\"\">':'';}).join('')+'</div>':'')+'</div></div>'+")
# kaki layar: hanya garis waktu tipis (tanpa logo DominoX, sponsor, titik halaman)
R("'<div class=\"tv-foot\"><div class=\"tvb\">'+brandHTML(28)+'</div>'+((t&&t.sponsors||[]).length?'<div class=\"tvsp\">'+t.sponsors.map(function(sp){return safeImg(sp.img)?'<img src=\"'+safeImg(sp.img)+'\" alt=\"\">':'';}).join('')+'</div>':'')+'<div class=\"dots\">'+TV.slides.map(function(_,i){return '<i class=\"'+(i===TV.i?'on':'')+'\"></i>';}).join('')+'</div><div class=\"tv-bar\"><span id=\"tvBar\"></span></div></div>'+",
  "'<div class=\"tv-foot\"><div class=\"tv-bar\"><span id=\"tvBar\"></span></div>'+(TV.slides.length>1&&!(t&&t.ld&&t.ld.on)?'<div class=\"tv-pg\">Layar '+(TV.i+1)+' dari '+TV.slides.length+'</div>':'')+'</div>'+")
R("function tvClock(){","function tvLogo(t){var th=t&&thOn(t),u=th&&th.img?safeImg(th.img):'';return u?'<img class=\"tv-lg\" src=\"'+u+'\" alt=\"\">':'';}\nfunction tvClock(){")
# gambar bagan di TV: tanpa logo DominoX & sponsor (sponsor sudah di kepala layar), ruang bawah dipangkas
R("var spH=(t.sponsors||[]).length&&spReady(t)?140:0;","var spH=!BRLV&&(t.sponsors||[]).length&&spReady(t)?140:0;")
R("(R.third?below:boxH/2+40))+90;}","(R.third?below:boxH/2+40))+(BRLV?44:90);}")
R("x.fillText('angka = set dimenangkan',W-30,H-70-spH);","x.fillText('angka = set dimenangkan',W-30,BRLV?H-18:H-70-spH);")
R("drawBrand(x,W-30,H-34,44,'right',.85,IMG.dark);\n return c;}","if(!BRLV)drawBrand(x,W-30,H-34,44,'right',.85,IMG.dark);\n return c;}")
R("\n</style>\n","\n#tv .tv-l{display:flex;align-items:center;gap:1.6vmin;min-width:0}\n"
  "#tv .tv-lg{height:6vmin;max-width:16vmin;object-fit:contain;background:#fff;border-radius:.6vmin;padding:.3vmin .6vmin}\n"
  "#tv .tv-r{display:flex;align-items:center;gap:2vmin;min-width:0}\n"
  "#tv .tv-r .tvsp img{height:5.6vmin;max-width:18vmin}\n"
  "#tv .tv-pg{font-size:2.1vmin;font-weight:700;color:var(--t-dim);white-space:nowrap;letter-spacing:.05vmin}\n"
  "#tv .tv-foot{border-top:0;padding-top:0;margin-top:.5vmin;gap:1.6vmin}\n#tv .tv-bar{height:.45vmin}\n</style>\n")
# huruf di kotak bagan TV diperbesar (22 → 27 px) tanpa menambah lebar kotak: ruang bawah yang kosong ikut terpakai
R("boxH=hasClub?118:92","boxH=BRLV?(hasClub?130:106):(hasClub?118:92)")
R("x.font=(isW?'800 ':'600 ')+'22px Inter,sans-serif'","x.font=(isW?'800 ':'600 ')+(BRLV?'27px':'22px')+' Inter,sans-serif'")
R("cut(nm,boxW-80)","cut(nm,boxW-(BRLV?66:80))")
R("x.font='900 26px \"Barlow Condensed\",\"Arial Narrow\",sans-serif';x.fillStyle=lvv","x.font=(BRLV?'900 31px':'900 26px')+' \"Barlow Condensed\",\"Arial Narrow\",sans-serif';x.fillStyle=lvv")
# label LIVE di pojok kiri atas kotak (tidak menutupi angka skor di kanan)
R("lx=bx+boxW-lw-8","lx=bx+10")
# hasil 2 set: label kecil di bawah kotak — AGREGAT a–b (menang agregat setelah 1–1) atau SET PENENTU (agregat sama)
R("  if(LV){var lt='● LIVE'",
  "  var am=xm.m,ag=res&&!res.bye&&am.st==='done'&&am.agg?'AGREGAT '+aggTxt(am):(res&&!res.bye&&am.st==='done'&&am.sets&&am.sets[2]&&am.sets[2][0]!=null&&koMode(t)==='2'?'SET PENENTU '+am.sets[2][0]+'–'+am.sets[2][1]:'');\n"
  "  if(ag){x.font='800 14px Inter,sans-serif';var aw=x.measureText(ag).width+18,ax=bx+boxW-aw-10,ay=by+boxH-1;x.fillStyle='#b7791f';x.beginPath();x.roundRect?x.roundRect(ax,ay,aw,21,10):x.rect(ax,ay,aw,21);x.fill();x.fillStyle='#fff';x.textAlign='left';x.fillText(ag,ax+9,ay+15);}\n"
  "  if(LV){var lt='● LIVE'")
# mode 2 set: jarak antar kotak +16 px agar label AGREGAT / SET PENENTU di bawah kotak tidak menabrak kotak berikutnya
R("slot=BRLV?boxH+12:","slot=BRLV?boxH+12+(koMode(t)==='2'?16:0):")
# nama juara 3 turun 16 px pada mode 2 set (di bawah label AGREGAT)
R("tx+boxW/2,ty+boxH+38);}","tx+boxW/2,ty+boxH+38+(BRLV&&koMode(t)==='2'?16:0));}")
# mode 2 set di layar TV: skor per set ditulis langsung (Set 1, Set 2, Set 3 bila ada), label MENANG POIN bila menang agregat
R("boxW=mir?(BRLV?264:300)","boxW=mir?(BRLV?(koMode(t)==='2'?300:264):300)")
R("   var s2=res&&res.bye?'':(lvv?",
  "   var SS=BRLV&&koMode(t)==='2'&&!lvv&&!(res&&res.bye)&&xm.m.st==='done'&&xm.m.sets?xm.m.sets.filter(function(z){return z&&z[0]!=null;}):null;\n"
  "   if(SS&&SS.length){x.textAlign='right';SS.forEach(function(z,j){var v=r[1]==='a'?z[0]:z[1],o=r[1]==='a'?z[1]:z[0],cx=bx+boxW-14-(SS.length-1-j)*50;x.font=(v>o?'900 ':'600 ')+'28px \"Barlow Condensed\",\"Arial Narrow\",sans-serif';x.fillStyle=v>o?IMG.sW:IMG.sL;x.fillText(String(v),cx,yy);});return;}\n"
  "   var s2=res&&res.bye?'':(lvv?")
R("x.fillText(cut(nm,boxW-(BRLV?66:80)),bx+14,yy);","x.fillText(cut(nm,boxW-(BRLV?(koMode(t)==='2'&&!lvv&&xm.m.st==='done'&&xm.m.sets?28+50*xm.m.sets.filter(function(z){return z&&z[0]!=null;}).length:66):80)),bx+14,yy);")
R("am.agg?'AGREGAT '+aggTxt(am):(res&&!res.bye&&am.st==='done'&&am.sets&&am.sets[2]&&am.sets[2][0]!=null&&koMode(t)==='2'?'SET PENENTU '+am.sets[2][0]+'–'+am.sets[2][1]:'')",
  "am.agg?'MENANG POIN '+aggTxt(am):''")
R("if(koMode(t)!=='1')x.fillText('angka = set dimenangkan'","if(koMode(t)!=='1')x.fillText(BRLV&&koMode(t)==='2'?'angka = skor set 1 · set 2 (· set penentu)':'angka = set dimenangkan'")
open(dst,'w',encoding='utf-8').write(s);print('ok',dst)
