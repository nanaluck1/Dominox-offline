# T48: kotak skor kosong di kartu 2 set jangan terlihat seperti sudah berisi 0 (di atas T47)
# pakai: python3 apply_t48.py <index-t47> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R(".sg .sgr input{",".sg input[data-k]::placeholder{color:#c9b58f;-webkit-text-fill-color:#c9b58f;opacity:1;font-weight:500;font-size:13px}\n.sg .sgr input{")
R("""placeholder="'+(w?'WO':'0')+'" aria-label="Set '""","""placeholder="'+(w?'WO':'isi skor')+'" aria-label="Set '""")
R("toast('Belum ada skor baru yang diisi.')","toast('Belum ada skor baru. Ketik skor Set '+(isDone(pr[0])?2:1)+' di kedua kotak, lalu Simpan.',4500)")
open(dst,'w',encoding='utf-8').write(s)
