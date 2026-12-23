# T34: daftar turnamen publik — peserta membuka aplikasi dan langsung melihat turnamen, tanpa link/kode (di atas T33)
# pakai: python3 apply_t34.py <index-t33> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# ---- turnamen baru: otomatis publik (bisa dimatikan di formulir) ----
R("""<p class="mut" style="margin:10px 0 0">Bisa diubah lagi di Pengaturan sebelum drawing.</p>""","""<label style="display:flex;gap:8px;align-items:center;color:var(--ink);margin-top:12px"><input id="nPub" type="checkbox" checked style="width:22px;min-height:22px"> Tampilkan di daftar publik (peserta bisa melihat tanpa link)</label><p class="mut" style="margin:10px 0 0">Bisa diubah lagi di Pengaturan sebelum drawing.</p>""")
R("ko:null,created:Date.now()};\n   db.tours.unshift(t);","ko:null,created:Date.now()};if($('nPub').checked)pubAuto(t);\n   db.tours.unshift(t);")
# ---- link publik ----
R("function pubURL(t){return t&&t.pub&&t.pub.on&&t.pub.code?","function pubURL(t){return t&&t.pub&&t.pub.on&&t.pub.code&&!(t.pub.auto&&!t.sync)?")
R("function pubCan(t){return !!(t&&t.pub&&(pubKey(t)||pubBoss(t)));}","""function pubCan(t){return !!(t&&t.pub&&(pubBoss(t)||(pubKey(t)&&!t.pub.auto)));}
/* T34: halaman publik otomatis; baru dikirim setelah turnamen tersimpan online (auto = belum pernah disetujui lewat tombol) */
function pubAuto(t){var c=rndCode(8,'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');try{localStorage.setItem('dxo_padm_'+c,rndCode(28,'abcdefghijkmnopqrstuvwxyz23456789'));}catch(e){}t.pub={code:c,on:true,list:true,auto:true,at:Date.now()};}
function pubListed(t){return !!(t.pub&&t.pub.on&&t.pub.list&&(t.parts||[]).length);}
function pubInfo(t,d){var I=tvItems(t),dn=I.filter(function(x){return x.done;}).length,fin=acDone(t);
 return {s:fin?2:dn||I.some(function(x){return isLiveM(x.m);})?1:0,d:d.date||'',v:t.venue||'',o:t.org||'',n:(t.parts||[]).length,lv:I.filter(function(x){return !x.done&&x.a&&x.b&&isLiveM(x.m);}).length,dn:dn,tt:I.length,ch:fin&&d.champ?d.champ[0]:''};}""")
R("d=pubData(t),h=h32(JSON.stringify(d));if(!force){","d=pubData(t),inf=pubInfo(t,d),ls=pubListed(t),h=h32(JSON.stringify([d,inf,ls]));if(!force){")
R("pubArg(t,{p_name:t.name||'',p_data:d})","pubArg(t,{p_name:t.name||'',p_data:d,p_list:ls,p_info:inf})")
R("t.pub={code:code,on:true,at:Date.now()};toast('Membuat link…');","t.pub={code:code,on:true,list:DX.pubOn.list!==false,at:Date.now()};toast('Menampilkan ke publik…');")
R("toast('✓ Link publik aktif');","toast(!t.sync?'✓ Link publik aktif. Masuk dengan Google supaya tampil juga di daftar.':'✓ Tampil untuk peserta');")
R("'⚠ Gagal membuat link: '","'⚠ Gagal menampilkan: '")
R("Hentikan link klasemen publik? Orang yang membuka link akan melihat pesan bahwa link sudah ditutup. Bisa dinyalakan lagi dengan link yang sama.","Tutup halaman publik turnamen ini? Turnamen hilang dari daftar dan link-nya tidak bisa dibuka. Bisa dinyalakan lagi dengan link yang sama.")
R("DX.pubNow=function(){","""DX.pubShow=function(on){var t=cur();if(!t||!t.pub)return;if(!pubCan(t)){toast('Hanya Super Admin atau Admin yang bisa mengubah ini.');return;}
 t.pub=Object.assign({},t.pub,{list:!!on});save();render();var no=(t.parts||[]).length?'':' setelah ada peserta';toast(on?'✓ Tampil di daftar peserta'+no:'Disembunyikan dari daftar. Link dan QR tetap bisa dibuka.',4000);if(navigator.onLine)pubPush(t,true).catch(function(){});};
DX.pubNow=function(){""")
i=s.index("function pubCard(t){");j=s.index("DX.pubOn=async",i)
s=s[:i]+"""function pubCard(t){if(!t)return '';var u=pubURL(t),h='<div class="card"><h2>🌐 Link publik peserta</h2>',P=t.pub;
 if(P&&P.on&&!u)return h+'<p class="mut" style="margin-top:0">Turnamen ini tampil otomatis di daftar peserta setelah tersimpan online.</p>'+(gSess()?'':'<button style="width:100%" onclick="DX.gLogin()">Masuk dengan Google</button>')+'</div>';
 if(!u)return h+'<p class="mut" style="margin-top:0">Turnamen ini <b>tidak terlihat</b> oleh peserta. Bila ditampilkan, siapa pun yang membuka DominoX bisa melihat skor LIVE, hasil, jadwal, klasemen, dan bagan tanpa perlu akun.</p><button class="adm" style="width:100%" onclick="DX.pubOn()">Tampilkan ke publik</button><p class="leg">Hanya bisa dilihat, tidak bisa diubah. Pembayaran dan nomor HP tidak ditampilkan. Butuh sinyal internet.</p></div>';
 var ls=!!P.list,can=pubCan(t);
 return h+'<p style="margin:0 0 8px"><b>'+(ls?'✅ Tampil di daftar peserta'+((t.parts||[]).length?'':' setelah ada peserta'):'🙈 Tidak ada di daftar, hanya lewat link')+'</b></p>'+(ls?'<p class="mut" style="margin:0 0 10px">Peserta cukup membuka DominoX lalu mengetuk nama turnamen ini. Link dan QR di bawah hanya jalan pintas untuk grup WA atau dicetak.</p>':'')+
  '<div class="ldp" data-pubstat style="margin-bottom:10px">'+pubStatHTML(t)+'</div><div style="text-align:center;margin:6px 0 10px"><div style="display:inline-block;background:#fff;padding:8px;border-radius:12px">'+qrSVG(u,38)+'</div><div style="font-size:13px;margin-top:6px;word-break:break-all"><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u.replace(/^https?:\\/\\//,''))+'</a></div></div>'+
  '<div class="row"><button class="sec grow" onclick="DX.pubCopy()">Salin link</button><button class="sec grow" onclick="DX.pubShare()">Bagikan link</button></div>'+(can?'<div class="row" style="margin-top:8px"><button class="ghost grow adm" onclick="DX.pubShow('+(ls?0:1)+')">'+(ls?'Sembunyikan dari daftar':'Tampilkan di daftar')+'</button><button class="ghost grow" onclick="DX.pubNow()">Perbarui sekarang</button></div><button class="ghost adm" style="width:100%;margin-top:8px" onclick="DX.pubOff()">Tutup halaman publik</button>':'')+'</div>';}
"""+s[j:]
R("'pubOn','pubOff','pubNow',","'pubOn','pubOff','pubNow','pubShow',")
R("/Live Center|Bagikan ke grup|","/Live Center|Link publik|Bagikan ke grup|");R("ORD=['Live Center',","ORD=['Live Center','Link publik',")
R(" if(t)h+=zoneCard(t);\n"," if(t)h+=pubCard(t)+zoneCard(t);\n")
# ---- halaman pengunjung ----
R("function visShow(){","""/* T34: daftar turnamen publik dari server; daftar terakhir disimpan untuk dibuka tanpa sinyal */
var VL={L:null,err:'',old:false};
function visCache(){try{var a=JSON.parse(localStorage.getItem('dxo_vlist')||'null');return Array.isArray(a)?a:null;}catch(e){return null;}}
function visRow(r){var live=r.s===1,sub=[r.o,r.v,r.d].filter(Boolean).join(' · '),st=r.s===2?(r.ch?'🏆 '+r.ch:'Selesai'):live?(r.tt?r.dn+'/'+r.tt+' partai':'Berjalan'):(r.n?r.n+' pasangan':'');
 return '<button class="vis-r vis-t2" data-c="'+esc(visCode(r.code))+'"><div><b>'+esc(r.name||'Turnamen')+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'<small>'+(live&&r.lv?'<i class="vis-lv">LIVE '+(+r.lv||0)+'</i>':'')+esc(st)+'</small></div><span>›</span></button>';}
function visListHTML(){var L=VL.L;if(!L)return '<p class="vis-n">'+(VL.err?esc(VL.err):'Memuat daftar turnamen…')+'</p>';
 L=L.filter(function(r){return r&&visCode(r.code);});var now=Date.now(),old=function(r){return now-(+r.at||0)>14*864e5;},G=[['Sedang berjalan',function(r){return r.s===1&&!old(r);}],['Akan datang',function(r){return !r.s&&!old(r);}],['Sudah selesai',function(r){return r.s===2||old(r);}]],h='';
 G.forEach(function(g){var X=L.filter(g[1]);if(X.length)h+='<div class="vis-l">'+g[0]+'</div>'+X.map(visRow).join('');});
 return (h||'<p class="vis-n">Belum ada turnamen yang ditampilkan panitia.</p>')+(VL.old?'<p class="vis-n">⚠ Tidak tersambung. Ini daftar terakhir yang tersimpan.</p>':'');}
function visBind(el){[].forEach.call(el.querySelectorAll('[data-c]'),function(b){b.onclick=function(){location.href=visURL(b.dataset.c);};});}
function visPaint(){var b=$('visList');if(!b)return;var h=visListHTML();if(b._h===h)return;b._h=h;b.innerHTML=h;visBind(b);}
async function visLoad(){if(!$('visList'))return;try{var L=await rpc('dxo_pub_list',{});VL.L=Array.isArray(L)?L:[];VL.old=false;VL.err='';try{localStorage.setItem('dxo_vlist',JSON.stringify(VL.L));}catch(e){}}
 catch(e){var c=VL.L||visCache();VL.old=!!c;VL.L=c;VL.err=navigator.onLine?'Daftar belum bisa dimuat. Mencoba lagi…':'Tidak ada sinyal internet.';}visPaint();}
setInterval(function(){if($('visList')&&!document.hidden)visLoad();},30000);window.addEventListener('online',visLoad);
function visShow(){""")
R("<h1>Lihat Turnamen</h1><p class=\"vis-p\">Skor LIVE, hasil, jadwal, klasemen dan bagan turnamen — langsung dari panitia.</p>'+","<h1>Lihat Turnamen</h1><p class=\"vis-p\">Pilih turnamen untuk melihat skor LIVE, jadwal, klasemen, dan bagan.</p><div id=\"visList\"></div>'+")
R("<div class=\"vis-l\">Kode atau link dari panitia</div>","<div class=\"vis-l\">Tidak ada di daftar? Pakai kode atau link</div>")
R(" [].forEach.call(el.querySelectorAll('[data-c]'),function(b){b.onclick=function(){location.href=visURL(b.dataset.c);};});\n $('visAdm')"," visBind(el);visPaint();visLoad();\n $('visAdm')")
R("#vis .vis-r b{font-size:15.5px}","#vis .vis-t2 div{min-width:0}#vis .vis-t2 b,#vis .vis-t2 small{display:block;overflow-wrap:anywhere}#vis .vis-t2 small{font-size:12.5px;opacity:.85;margin-top:3px}#vis .vis-t2>span{font-size:22px}#vis .vis-lv{font-style:normal;font-weight:800;background:#e5383b;border-radius:6px;padding:1px 7px;margin-right:7px;font-size:11.5px}#vis .vis-n{text-align:center;font-size:13.5px;opacity:.8;margin:14px 0}#vis .vis-r b{font-size:15.5px}")
open(dst,'w',encoding='utf-8').write(s)
