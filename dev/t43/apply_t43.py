# T43: bunyi pembuka panggilan lebih keras, gaya "Lantang", dan petunjuk volume (di atas T42)
# pakai: python3 apply_t43.py <index-t42> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
i=s.index(" seq.forEach(function(n){var o=c.createOscillator()");j=s.index("\n",i)
s=s[:i]+""" /* nada dasar + nada atas supaya terdengar jelas dari speaker HP yang kecil; puncak gabungan tetap di bawah 1 agar tidak pecah */
 var pip=kind==='pip',top=pip?.5:kind==='bel'?.42:.55;
 seq.forEach(function(n){(pip?[[1,1]]:[[1,1],[2,.45],[3,.2]]).forEach(function(h){var o=c.createOscillator(),g=c.createGain(),a=t0+n[1],pk=top*h[1];o.type=pip?'square':'sine';o.frequency.value=n[0]*h[0];
  g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(pk,a+.02);if(pip)g.gain.setValueAtTime(pk,a+.15);else g.gain.linearRampToValueAtTime(pk*.6,a+dur*.45);g.gain.exponentialRampToValueAtTime(.001,a+(pip?.2:dur));o.connect(g);g.connect(c.destination);o.start(a);o.stop(a+dur+.05);});});"""+s[j:]
R("{k:'tegas',n:'Tegas',r:1,p:.8}","{k:'lantang',n:'Lantang',r:.85,p:1.2},{k:'tegas',n:'Tegas',r:1,p:.8}")
R("u.lang='id-ID';u.rate=C.r;","u.lang='id-ID';u.volume=1;u.rate=C.r;")
R("u2.lang=u.lang;u2.rate","u2.lang=u.lang;u2.volume=1;u2.rate")
R("""onclick="DX.vTest()">▶ Coba suara</button></div>';}""","""onclick="DX.vTest()">▶ Coba suara</button>'+
  '<div class="leg" style="margin-top:10px"><b>Suara masih pelan?</b> Volume ucapan dari aplikasi sudah paling keras. Naikkan <b>volume media</b> HP saat suara sedang berbunyi, coba suara lain di daftar atas, atau sambungkan HP ke speaker.</div></div>';}""")
open(dst,'w',encoding='utf-8').write(s)
