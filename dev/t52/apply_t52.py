# T52: ganti nama tampilan aplikasi menjadi "DominoX Arena" (di atas T51)
# pakai (dari akar repo): python3 dev/t52/apply_t52.py
# Sengaja TIDAK diubah: kunci penyimpanan, penanda backup 'dominox-offline', folder Drive, URL, nama Worker.
import re
def edit(f, pairs, brand=True):
    s = open(f, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (f, a[:90]); s = s.replace(a, b)
    if brand:
        # "DominoX" pada teks tampilan; lewati "DominoX online/Online/Offline ..." dan yang sudah "Arena"
        s = re.sub(r'(?<![\w/])DominoX(?![\w-])(?! (?:online|Online|Offline|Arena))', 'DominoX Arena', s)
    open(f, 'w', encoding='utf-8', newline='').write(s)
edit('index.html', [
 ('<b class="tb-brand">DOMINO<span>X</span></b>', '<b class="tb-brand">DOMINO<span>X</span> ARENA</b>'),
 ('<div class="bm-s">TURNAMEN</div>', '<div class="bm-s">ARENA</div>'),
 ("subTxt='TURNAMEN'", "subTxt='ARENA'"),
])
edit('k.html', [])
edit('privasi.html', [])
edit('manifest.webmanifest', [])
edit('sw.js', [("'dxo-2.71.0'", "'dxo-2.72.0'")], brand=False)
