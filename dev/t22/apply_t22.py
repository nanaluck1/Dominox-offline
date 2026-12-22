# T22: layar publik — bagan memakai ruang layar semaksimal mungkin (margin, jarak kolom, kepala gambar dipangkas; judul slide disembunyikan).
# python3 dev/t22/apply_t22.py index-t21-bagan128.html index-t22-bagan-rapat.html
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
# ukuran rapat khusus layar TV (BRLV); gambar untuk dibagikan tetap seperti biasa
R("boxW=mir?300:340,boxH=hasClub?118:92,gapX=mir?56:70,slot=Math.max(118,boxH+22),top=230,left=40;",
  "boxW=mir?(BRLV?264:300):340,boxH=hasClub?118:92,gapX=mir?(BRLV?26:56):70,slot=BRLV?boxH+12:Math.max(118,boxH+22),top=BRLV?172:230,left=BRLV?14:40;")
R("x.fillStyle=IMG.kicker;x.font='800 28px Inter,sans-serif';x.fillText((t.org||'').toUpperCase(),hx,62);",
  "if(!BRLV){x.fillStyle=IMG.kicker;x.font='800 28px Inter,sans-serif';x.fillText((t.org||'').toUpperCase(),hx,62);}")
R("x.fillStyle=IMG.title;x.font='900 56px \"Barlow Condensed\",\"Arial Narrow\",sans-serif';x.fillText(t.name,hx,120);",
  "x.fillStyle=IMG.title;x.font=(BRLV?'900 44px':'900 56px')+' \"Barlow Condensed\",\"Arial Narrow\",sans-serif';x.fillText(t.name,hx,BRLV?58:120);")
R("t.venue].filter(Boolean).join(' · '),hx,158);","t.venue].filter(Boolean).join(' · '),hx,BRLV?92:158);")
# slide bagan: judul slide disembunyikan (nama bagian sudah tertulis di gambar), gambar memakai tinggi penuh
R("html:'<div class=\"tv-br\">","br:1,html:'<div class=\"tv-br\">",3)
R("'<div class=\"tv-ttl\">'+esc(sl.title)+'</div>","'<div class=\"tv-ttl'+(sl.br?' br':'')+'\">'+esc(sl.title)+'</div>")
R("\n</style>\n","\n#tv .tv-ttl.br{display:none}\n#tv .tv-ttl.br+.tv-body{margin-top:1.2vmin}\n#tv .tv-br img{border-radius:.6vmin}\n</style>\n")
open(dst,'w',encoding='utf-8').write(s);print('ok',dst)
