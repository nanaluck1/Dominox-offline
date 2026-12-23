# T35: link publik lama yang dibuat HP lain tidak lagi menghambat turnamen lain, dan bisa ditampilkan dari HP mana pun (di atas T34)
# pakai: python3 apply_t35.py <index-t34> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]);s=s.replace(a,b)
# satu link gagal tidak menghentikan yang lain; kesalahan dicatat per link
R("try{for(var i=0;i<T.length;i++)await pubPush(T[i],force);PUB.err='';}catch(e){PUB.err=e.message||String(e);}finally{PUB.busy=false;}pubBadge();}",
"var c0=cur(),er='';try{for(var i=0;i<T.length;i++){var pc=T[i].pub.code;if(PUB.no[pc]&&!force)continue;try{await pubPush(T[i],force);delete PUB.no[pc];}catch(e){if(e.status===403&&!pubKey(T[i]))PUB.no[pc]=1;else if(T[i]===c0||!er)er=e.message||String(e);}}PUB.err=er;}finally{PUB.busy=false;}pubBadge();}")
R("ok:{},at:{},due:{}};","ok:{},at:{},due:{},no:{}};")
R("if(!navigator.onLine||PUB.err==='offline')return '⏳ Tidak ada sinyal — link","if(PUB.no[t.pub.code])return '⚠ Link lama ini hanya bisa diperbarui dari HP pembuatnya. Ketuk <b>'+(t.pub.list?'Buat link baru':'Tampilkan di daftar')+'</b> untuk menggantinya dengan link baru.';\n if(!navigator.onLine||PUB.err==='offline')return '⏳ Tidak ada sinyal — link")
i=s.index("DX.pubShow=function(on){");j=s.index("DX.pubNow=function(){",i)
s=s[:i]+"""DX.pubShow=async function(on){var t=cur();if(!t||!t.pub)return;if(!pubCan(t)){toast('Hanya Super Admin atau Admin yang bisa mengubah ini.');return;}
 if(!navigator.onLine){toast('Butuh sinyal internet untuk mengubah tampilan publik.');return;}
 var old=t.pub;t.pub=Object.assign({},old,{list:!!on});toast(on?'Menampilkan ke publik…':'Menyembunyikan…');
 try{await pubPush(t,true);}catch(e){t.pub=old;
  /* link lama milik HP lain: ganti dengan link baru yang tertaut ke turnamen */
  if(on&&e.status===403&&!pubKey(t)){DX.pubOn.fresh=old.code;return DX.pubOn();}
  render();toast('⚠ Belum berubah: '+(e.message||e),5000);return;}
 delete PUB.no[t.pub.code];PUB.err='';save();render();
 toast(!on?'Disembunyikan dari daftar. Link dan QR tetap bisa dibuka.':!(t.parts||[]).length?'✓ Akan tampil di daftar setelah ada peserta':'✓ Tampil di daftar peserta',4000);};
"""+s[j:]
R("DX.pubShow('+(ls?0:1)+')\">'+(ls?'Sembunyikan dari daftar':'Tampilkan di daftar')","DX.pubShow('+(ls&&!PUB.no[P.code]?0:1)+')\">'+(ls?(PUB.no[P.code]?'Buat link baru':'Sembunyikan dari daftar'):'Tampilkan di daftar')")
open(dst,'w',encoding='utf-8').write(s)
