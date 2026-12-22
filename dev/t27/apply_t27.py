# T27: "Lihat turnamen lain" di halaman peserta selalu membuka halaman Lihat Turnamen (juga di HP panitia)
# pakai: python3 apply_t27.py <index.html> <k.html> <out-index> <out-k>
import sys
src,ksrc,dst,kdst=sys.argv[1:5]
s=open(src,encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,a[:80];s=s.replace(a,b)
R("else if(visFresh())visShow();","else if(visFresh()||/[?&]lihat\\b/.test(location.search))visShow();")
# "Saya panitia" dari ?lihat: kembali ke aplikasi dan buang ?lihat dari alamat
R("visAdm').onclick=function(){try{localStorage.setItem('dxo_panitia','1');}catch(e){}",
  "visAdm').onclick=function(){try{localStorage.setItem('dxo_panitia','1');if(/[?&]lihat\\b/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);}catch(e){}")
open(dst,'w',encoding='utf-8').write(s)
k=open(ksrc,encoding='utf-8').read()
a='<a class="oth" href="./">Lihat turnamen lain</a>'
assert k.count(a)==1
k=k.replace(a,'<a class="oth" href="./?lihat">Lihat turnamen lain</a>')
open(kdst,'w',encoding='utf-8').write(k)
print('ok',dst,kdst)
