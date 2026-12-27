# T50: ringkasan hasil penghitung tanpa tombol BATAL (keluar lewat tombol panah) (di atas T49)
# pakai: python3 apply_t50.py <index-t49> <out-index>
import sys,re
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R('<button class="ghost" data-n>BATAL</button>','',2)
R("b.querySelector('[data-n]').onclick=function(){close();skxClose();toast('Belum disimpan. Draf ronde tetap ada di HP ini.',3500);};","",2)
# ketuk ganda pada KONFIRMASI tidak boleh tembus ke tombol di bawahnya setelah penghitung tertutup
R("skxPut(key,null);skxClose();","skxPut(key,null);skxClose();tahanKetuk();",2)
R("function skxClose(){","function tahanKetuk(){var d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999';document.body.appendChild(d);setTimeout(function(){d.remove();},450);}\nfunction skxClose(){",1)
open(dst,'w',encoding='utf-8').write(s)
