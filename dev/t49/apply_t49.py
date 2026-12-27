# T49: isian default 0 (pudar); sisi yang dikosongkan dihitung 0, dengan konfirmasi (di atas T48)
# pakai: python3 apply_t49.py <index-t48> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R("font-weight:500;font-size:13px}","font-weight:800;font-size:17px}")
R("""placeholder="'+(w?'WO':'isi skor')+'" aria-label="Set '""","""placeholder="'+(w?'WO':'0')+'" aria-label="Set '""")
R("list=[],big=false;","list=[],big=false,nol=false;")
# satu sisi kosong = 0; dua sisi kosong = set belum diisi
R("""   if(!/^\\d+$/.test(a)||!/^\\d+$/.test(b)){toast(a===''||b===''?'Isi kedua skor Set '+(i+1)+'.':'Skor harus angka bulat, tanpa minus atau koma.',4000);return;}""",
  """   var kosong=a===''||b==='';a=a||'0';b=b||'0';
   if(!/^\\d+$/.test(a)||!/^\\d+$/.test(b)){toast('Skor harus angka bulat, tanpa minus atau koma.',4000);return;}""")
R("   if(+a>SKOR_MAKS||+b>SKOR_MAKS)big=true;\n","   if(+a>SKOR_MAKS||+b>SKOR_MAKS)big=true;\n   if(kosong)nol=true;\n")
R("  saveSets(list,card);};","""  if(nol&&!(await confirmBox('Kotak kosong dihitung 0. Simpan '+list.map(function(o){return 'Set '+o.set+': '+pname(cur(),pr[0].a)+' '+o.patch.sa+' – '+o.patch.sb+' '+pname(cur(),pr[0].b);}).join('; ')+'?','Ya, simpan')))return;
  saveSets(list,card);};""")
open(dst,'w',encoding='utf-8').write(s)
