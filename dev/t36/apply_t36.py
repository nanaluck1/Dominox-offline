# T36: tampil/sembunyi/tutup hanya lewat tombol, HP lain mengikuti server; sinkron lebih hemat saat sepi (di atas T35)
# pakai: python3 apply_t36.py <index-t35> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R("function pubListed(t){return !!(t.pub&&t.pub.on&&t.pub.list&&(t.parts||[]).length);}","""function pubListed(t){return !!(t.pub&&t.pub.on&&t.pub.list);}
/* jawaban server: status tampil terbaru menang (lat = jam server saat tombol terakhir ditekan) */
function pubAdopt(t,r){if(!r||typeof r!=='object'||!t.pub||!(r.lat>(t.pub.lat||0)))return false;var o=t.pub,ch=!!o.on!==!!r.on||(r.on&&!!o.list!==!!r.list);
 t.pub=Object.assign({},o,{on:!!r.on,lat:r.lat});if(r.on)t.pub.list=!!r.list;save(true);if(ch&&t===cur()&&!document.querySelector('.dlg')&&(V==='lain'||V==='klasemen'||V==='ko'))render();return ch;}""")
R("async function pubPush(t,force){","async function pubPush(t,force,act){")
R("delete PUB.due[c];await rpc('dxo_pub_set',pubArg(t,{p_name:t.name||'',p_data:d,p_list:ls,p_info:inf}));PUB.ok[t.pub.code]=h;PUB.at[t.pub.code]=Date.now();return 1;}",
  "delete PUB.due[c];var r=await rpc('dxo_pub_set',pubArg(t,{p_name:t.name||'',p_data:d,p_list:ls,p_info:inf,p_act:act?1:undefined}));PUB.ok[c]=h;PUB.at[c]=Date.now();var u=db.tours.find(function(x){return x.id===t.id;});if(u&&u.pub&&u.pub.code===c)pubAdopt(u,r);return 1;}")
# perubahan disimpan di HP sebelum dikirim: halaman yang keburu ditutup tidak menghilangkan pilihan
R("toast('Menampilkan ke publik…');\n try{await pubPush(t,true);PUB.err='';save();","toast('Menampilkan ke publik…');save(true);\n try{await pubPush(t,true,1);PUB.err='';save();")
R("toast(on?'Menampilkan ke publik…':'Menyembunyikan…');\n try{await pubPush(t,true);}catch(e){t.pub=old;","toast(on?'Menampilkan ke publik…':'Menyembunyikan…');save(true);\n try{await pubPush(t,true,1);}catch(e){t.pub=old;save(true);")
R("{try{await rpc('dxo_pub_close',pubArg(t,{}));}","var r=null;{try{r=await rpc('dxo_pub_close',pubArg(t,{}));}")
R("t.pub.on=false;delete PUB.ok[t.pub.code];save();render();toast('Link dihentikan');","t.pub=Object.assign({},t.pub,{on:false,lat:r&&r.lat||t.pub.lat});delete PUB.ok[t.pub.code];save();render();toast('Halaman publik ditutup');")
# sinkron: 6 detik saat ramai, 15 detik saat 3 menit tanpa perubahan, 30 detik saat layar mati. Perubahan di HP ini tetap langsung dikirim.
R("setInterval(function(){if(syTours().length)syRun();},6000);","""SY.act=Date.now();SY.ranAt=0;
function syGap(){return document.hidden&&!TV.on?30000:Date.now()-SY.act<180000?6000:15000;}
setInterval(function(){if(Date.now()-SY.ranAt>=syGap()&&syTours().length)syRun();},1000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&syTours().length)syKick(100);});""")
R("SY.busy=true;var changed=0,er='';","SY.busy=true;SY.ranAt=Date.now();var changed=0,er='';")
R("var np=await syPush(t),ct=","var np=await syPush(t);if(np)SY.act=Date.now();var ct=")
R(" if(changed){audSrc('sinkron_masuk'"," if(changed)SY.act=Date.now();\n if(changed){audSrc('sinkron_masuk'")
open(dst,'w',encoding='utf-8').write(s)
