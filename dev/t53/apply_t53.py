# T53: undian bagan live di TV selesai -> layar TV langsung menampilkan bagan (di atas T52)
# pakai (dari akar repo): python3 dev/t53/apply_t53.py
def edit(f, pairs):
    s = open(f, encoding='utf-8').read()
    for a, b, n in pairs:
        assert s.count(a) == n, (f, s.count(a), a[:90]); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s)
edit('index.html', [
 # kapan bagan mengambil alih layar: 4 detik setelah partai terakhir, agar partai itu sempat terbaca
 ("function tvSlides(t){var S=[];",
  "var LDBR_MS=4000;\nfunction ldBr(t){var L=t&&t.ld;return !!(L&&L.on&&L.kind==='ko'&&t.ko&&L.doneAt&&Date.now()-L.doneAt>=LDBR_MS);}\nfunction ldShow(t){return !!(t&&t.ld&&t.ld.on&&!ldBr(t));}\nfunction tvSlides(t){var S=[];", 1),
 (" if(!S.length)S.push({title:t.name,html:'<div class=\"tv-empty\">Jadwal belum dibuat.</div>'});\n return S;}",
  " if(!S.length)S.push({title:t.name,html:'<div class=\"tv-empty\">Jadwal belum dibuat.</div>'});\n if(ldBr(t))return S.filter(function(x){return x.br;});\n return S;}", 1),
 ("(t&&t.ld&&t.ld.on?'<div class=\"tv-ttl\">'", "(ldShow(t)?'<div class=\"tv-ttl\">'", 1),
 ("TV.slides.length>1&&!(t&&t.ld&&t.ld.on)?", "TV.slides.length>1&&!ldShow(t)?", 1),
 ("if(tc&&tc.ld&&tc.ld.on){", "if(ldShow(tc)){", 1),
 ("if(tl&&tl.ld&&tl.ld.on){if(!tl.ld.auto", "if(ldShow(tl)){if(!tl.ld.auto", 1),
 ("if(tl&&tl.ld&&tl.ld.on&&(e.key", "if(ldShow(tl)&&(e.key", 1),
 # catat saat undian lengkap
 ("t.ld.n=Math.min(t.ld.seq.length,ldN(t)+1);save();", "t.ld.n=Math.min(t.ld.seq.length,ldN(t)+1);ldMark(t);save();", 1),
 ("t.ld.n=t.ld.seq.length;t.ld.auto=null;save();", "t.ld.n=t.ld.seq.length;t.ld.auto=null;ldMark(t);save();", 1),
 ("setInterval(function(){var t=cur();if(!t||!t.ld||!t.ld.on||!t.ld.auto)return;",
  "function ldMark(t){if(t.ld.n>=t.ld.seq.length&&!t.ld.doneAt)t.ld.doneAt=Date.now();}\nsetInterval(function(){var t=cur(),br=TV.on&&ldBr(t);if(br&&!TV.ldBr){TV.i=0;tvDraw(false);tvTick(true);}TV.ldBr=br;\n if(!t||!t.ld||!t.ld.on||!t.ld.auto)return;", 1),
 ("if(n>=t.ld.seq.length){t.ld.n=n;t.ld.auto=null;save();}", "if(n>=t.ld.seq.length){t.ld.n=n;t.ld.auto=null;ldMark(t);save();}", 1),
])
edit('sw.js', [("'dxo-2.72.0'", "'dxo-2.73.0'", 1)])
