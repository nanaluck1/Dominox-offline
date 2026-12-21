/* ---------------- Denda / Pelanggaran (patch T6b) ----------------
   Catatan denda disimpan di daftar pelanggaran yang SUDAH ADA (t.viol), dengan sanksi:'denda', sehingga ikut
   backup, sinkron, Riwayat aktivitas, tab Pelanggaran di Peserta, dan Laporan. Nilai denda disimpan sebagai
   snapshot per catatan (pts, n, tot): perubahan tarif oleh admin tidak mengubah catatan lama.
   Daftar jenis & mode disimpan per turnamen di t.dendaCfg (tidak ada = daftar bawaan, mode statistik).
   Mode 'stat' (bawaan): denda hanya dicatat. Mode 'kurang': denda dikurangkan dari skor SAAT hasil dikonfirmasi
   di Penghitung (skor asli & denda disimpan di m.rd.raw / m.rd.dn), selalu dihitung dari skor asli → tidak dobel. */
var DENDA_DEF=[
 {id:'d1',name:'Terlambat hadir di meja',pts:1,cat:'Kehadiran',scope:'tim'},
 {id:'d2',name:'Salah giliran bermain',pts:1,cat:'Permainan',scope:'ind'},
 {id:'d3',name:'Salah meletakkan kartu',pts:1,cat:'Permainan',scope:'ind'},
 {id:'d4',name:'Membuka kartu sebelum waktunya',pts:2,cat:'Permainan',scope:'ind'},
 {id:'d5',name:'Memberikan kode/isyarat kepada pasangan',pts:3,cat:'Sportivitas',scope:'ind'},
 {id:'d6',name:'Mengintip atau melihat kartu lawan',pts:3,cat:'Sportivitas',scope:'ind'},
 {id:'d7',name:'Mengganggu konsentrasi lawan',pts:2,cat:'Sportivitas',scope:'ind'},
 {id:'d8',name:'Tidak mematuhi instruksi wasit/operator',pts:2,cat:'Sportivitas',scope:'ind'},
 {id:'d9',name:'Meninggalkan meja tanpa izin',pts:2,cat:'Kehadiran',scope:'ind'},
 {id:'d10',name:'Melakukan kecurangan yang terbukti',pts:5,cat:'Kecurangan',scope:'ind'}];
function dnCfg(t){var c=t&&t.dendaCfg,L=c&&Array.isArray(c.types)&&c.types.length?c.types:DENDA_DEF;
 return {mode:c&&c.mode==='kurang'?'kurang':'stat',custom:!!(c&&Array.isArray(c.types)),types:L.map(function(x){return {id:x.id,name:x.name,pts:Math.max(0,+x.pts||0),cat:x.cat||'Umum',scope:x.scope==='tim'?'tim':'ind',on:x.on!==false};})};}
function dnAll(t,mid){return (t&&t.viol||[]).filter(function(v){return v.sanksi==='denda'&&v.mid===mid;});}
function dnSum(t,x){var a=0,b=0;dnAll(t,x.m.id).forEach(function(v){if(v.pid===x.a)a+=+v.tot||0;else if(v.pid===x.b)b+=+v.tot||0;});return {a:a,b:b};}
/* hanya catatan denda yang berubah? (untuk jenis Riwayat 'denda' dan izin operator skor/wasit) */
function dnOnly(B,A){if(!Array.isArray(B)&&!Array.isArray(A))return false;var m={},ch=0,ok=true;(B||[]).forEach(function(v){if(v&&v.id)m[v.id]=[v,null];});(A||[]).forEach(function(v){if(!v||!v.id)return;m[v.id]=m[v.id]||[null,null];m[v.id][1]=v;});
 Object.keys(m).forEach(function(k){var p=m[k];if(JSON.stringify(p[0])===JSON.stringify(p[1]))return;ch++;if(!((!p[0]||p[0].sanksi==='denda')&&(!p[1]||p[1].sanksi==='denda')))ok=false;});return ch>0&&ok;}
function dnFmt(n){return n?'−'+n:'0';}
/* baris di kartu partai */
function dnCardLine(t,m,a,b){if(!t||!m)return '';var x={m:m,a:a,b:b},s=dnSum(t,x);if(!s.a&&!s.b)return '';var c=dnCfg(t),warn='';
 if(c.mode==='kurang'&&m.st==='done'){var ap=m.rd&&m.rd.dn&&skxRdOk(m,a,b)?m.rd.dn:[0,0];if(ap[0]!==s.a||ap[1]!==s.b)warn='<br><b>Denda belum/berbeda dari yang diterapkan ke skor.</b> Buka penghitung lalu simpan ulang hasil.';}
 return '<div class="dn-cl">⚠ Denda: <b class="r">Merah '+dnFmt(s.a)+'</b> · <b class="b">Biru '+dnFmt(s.b)+'</b>'+(c.mode==='kurang'?' · mengurangi skor':' · hanya dicatat')+warn+'</div>';}
/* ringkasan hasil */
function dnSumHTML(t,A0,B0,s,ded,A,B){if(!s.a&&!s.b&&!ded)return '';
 return '<div class="dn-sum"><div>Skor asli <b>'+A0+' – '+B0+'</b></div><div class="dnr">Denda Merah <b>'+dnFmt(s.a)+'</b> · Biru <b>'+dnFmt(s.b)+'</b></div>'+
  (ded?'<div>Skor akhir setelah denda <b>'+A+' – '+B+'</b></div>':'<div class="mut">Mode statistik: denda dicatat terpisah, skor tidak dikurangi.</div>')+'</div>';}
/* kotak di halaman penghitung */
function dnDraw(){var box=$('dnBox');if(!box||!SKX)return;var t=cur(),x=t&&skxFind(t,SKX.id,SKX.ko);if(!x){box.innerHTML='';return;}
 var c=dnCfg(t),L=dnAll(t,x.m.id),s=dnSum(t,x);
 var row=function(v){return '<div class="dn-it"><div class="grow"><b>'+esc(v.kind)+(v.n>1?' ×'+v.n:'')+'</b><span>'+esc([v.plN,v.note].filter(Boolean).join(' · '))+'</span></div><i>'+dnFmt(+v.tot||0)+'</i><button class="sm sec" data-dn="ed" data-v="'+esc(v.id)+'" aria-label="Koreksi">✎</button><button class="sm ghost" data-dn="del" data-v="'+esc(v.id)+'" aria-label="Hapus">🗑</button></div>';};
 var side=function(pid,cl,lb,tot){var a=L.filter(function(v){return v.pid===pid;});return '<div class="dn-sd '+cl+'"><div class="dn-sh"><span>TIM '+lb+'</span><b>'+dnFmt(tot)+' poin</b></div>'+(a.length?a.map(row).join(''):'<p class="mut">Tidak ada denda.</p>')+'</div>';};
 var oth=L.filter(function(v){return v.pid!==x.a&&v.pid!==x.b;});
 box.innerHTML='<div class="dn-box"><div class="dn-h"><b>DENDA / PELANGGARAN</b><span class="pill">'+(c.mode==='kurang'?'mengurangi skor':'hanya dicatat')+'</span>'+(isAdmin()?'<button class="sm ghost" data-dn="cfg" aria-label="Atur daftar denda">⚙ Atur</button>':'')+'</div>'+
  side(x.a,'r','MERAH',s.a)+side(x.b,'b','BIRU',s.b)+(oth.length?'<div class="dn-sd"><div class="dn-sh"><span>Pasangan lain (jadwal berubah)</span></div>'+oth.map(row).join('')+'</div>':'')+
  '<button class="dn-add" data-dn="add">+ CATAT DENDA</button></div>';}
function dnForm(vid){if(guard()||!SKX)return;var t=cur(),x=skxFind(t,SKX.id,SKX.ko);if(!x)return;var c=dnCfg(t),E=vid?(t.viol||[]).find(function(v){return v.id===vid;}):null;if(vid&&!E)return;
 var types=c.types.filter(function(y){return y.on||(E&&y.id===E.vt);});if(E&&!types.some(function(y){return y.id===E.vt;}))types.push({id:E.vt,name:E.kind+' (tidak ada di daftar)',pts:+E.pts||0,cat:E.cat||'Lain',scope:E.scope||'ind',on:false,old:true});
 if(!types.length){toast('Belum ada jenis pelanggaran aktif. Admin bisa mengaturnya di ⚙ Atur.',4500);return;}
 var cats=[];types.forEach(function(y){if(cats.indexOf(y.cat)<0)cats.push(y.cat);});
 var st={side:E?(E.pid===x.b?'b':'r'):'r',n:E?Math.max(1,+E.n||1):1};
 dialog('<h3 style="margin:0 0 8px">'+(E?'Koreksi denda':'Catat denda')+'</h3>'+
  '<div class="dn-pick"><button class="r" data-sd="r"><small>TIM MERAH</small>'+esc(pname(t,x.a))+'</button><button class="b" data-sd="b"><small>TIM BIRU</small>'+esc(pname(t,x.b))+'</button></div>'+
  '<label>Jenis pelanggaran</label><select id="dnT">'+cats.map(function(k){return '<optgroup label="'+esc(k)+'">'+types.filter(function(y){return y.cat===k;}).map(function(y){return '<option value="'+esc(y.id)+'">'+esc(y.name)+' ('+dnFmt(y.pts)+')</option>';}).join('')+'</optgroup>';}).join('')+'</select>'+
  '<div id="dnPlW"><label>Pemain yang melanggar</label><select id="dnPl"></select></div>'+
  '<div class="dn-v">Denda per kejadian <b id="dnV"></b></div>'+
  '<label>Jumlah kejadian</label><div class="dn-n"><button class="sec" data-nn="-1" aria-label="Kurangi">−</button><input id="dnN" inputmode="numeric" pattern="[0-9]*" value="'+st.n+'" aria-label="Jumlah kejadian"><button class="sec" data-nn="1" aria-label="Tambah">+</button></div>'+
  '<div class="dn-v">Total denda <b id="dnTot" class="dnr"></b></div><p class="leg" id="dnHint" style="display:none">Diskualifikasi tetap lewat tombol WO → Catat pelanggaran (sanksi DQ).</p>'+
  '<label>Catatan (opsional)</label><input id="dnNote" maxlength="140" value="'+esc(E&&E.note||'')+'" placeholder="mis. putaran 3">'+
  '<div class="row" style="margin-top:12px"><button class="ghost grow" data-c>Batal</button><button class="grow danger-f" data-s>SIMPAN DENDA</button></div>',function(b,close){
  var T=$('dnT');if(E)T.value=E.vt;
  var ty=function(){return types.find(function(y){return y.id===T.value;});};
  var pts=function(){var y=ty();return E&&y&&y.id===E.vt?(+E.pts||0):(y?y.pts:0);};
  function pl(){var y=ty(),pid=st.side==='r'?x.a:x.b,p=P(t,pid)||{},o='<option value="">— Tim (tanpa nama pemain) —</option>';
   ['p1','p2'].forEach(function(k){if(String(p[k]||'').trim())o+='<option value="'+k+'">'+esc(p[k])+'</option>';});var s0=$('dnPl').value;$('dnPl').innerHTML=o;
   var ind=y&&y.scope==='ind'&&/<option value="p/.test(o);$('dnPlW').style.display=ind?'':'none';if(ind){$('dnPl').value=s0||(E&&E.pl&&E.pid===pid?E.pl:'');}else $('dnPl').value='';}
  function draw(){[].forEach.call(b.querySelectorAll('[data-sd]'),function(z){z.classList.toggle('on',z.dataset.sd===st.side);z.setAttribute('aria-pressed',String(z.dataset.sd===st.side));});
   var n=Math.max(1,Math.min(99,parseInt($('dnN').value,10)||1));$('dnV').textContent=dnFmt(pts())+' poin';$('dnTot').textContent=dnFmt(pts()*n)+' poin';$('dnHint').style.display=/kecurangan/i.test((ty()||{}).name||'')?'':'none';}
  [].forEach.call(b.querySelectorAll('[data-sd]'),function(z){z.onclick=function(){st.side=z.dataset.sd;$('dnPl').value='';pl();draw();};});
  [].forEach.call(b.querySelectorAll('[data-nn]'),function(z){z.onclick=function(){$('dnN').value=Math.max(1,Math.min(99,(parseInt($('dnN').value,10)||1)+(+z.dataset.nn)));draw();};});
  T.onchange=function(){pl();draw();};$('dnN').oninput=draw;pl();draw();
  b.querySelector('[data-c]').onclick=close;var sv=b.querySelector('[data-s]');
  sv.onclick=function(){if(sv.disabled)return;var nv=$('dnN').value.trim();if(!/^\d+$/.test(nv)||+nv<1||+nv>99){toast('Jumlah kejadian 1–99.');return;}
   var y=ty();if(!y){toast('Pilih jenis pelanggaran.');return;}if(guard())return;sv.disabled=true;
   var t2=cur(),x2=skxFind(t2,SKX.id,SKX.ko);if(!x2){close();return;}var pid=st.side==='r'?x2.a:x2.b,pk=$('dnPl').value,p=P(t2,pid)||{},P0=pts(),n=+nv;
   var o={pid:pid,mid:x2.m.id,side:st.side,vt:y.id,kind:y.old?E.kind:y.name,cat:y.cat,scope:y.scope,pts:P0,n:n,tot:P0*n,pl:pk||'',plN:pk?String(p[pk]||''):'',note:$('dnNote').value.trim()};
   var V0=E?(t2.viol||[]).find(function(v){return v.id===E.id;}):null,id;
   if(E){if(!V0){close();toast('Catatan sudah tidak ada.');return;}Object.assign(V0,o,{ed:Date.now()});id=V0.id;}
   else{id=uid();(t2.viol=t2.viol||[]).push(Object.assign({id:id,set:'',sanksi:'denda',at:Date.now()},o));}
   save();close();var ok2=(cur().viol||[]).some(function(v){return v.id===id&&v.tot===o.tot&&v.pid===pid;});
   if(ok2)toast('⚠ Denda '+(E?'dikoreksi':'dicatat')+': '+(st.side==='r'?'Merah ':'Biru ')+dnFmt(o.tot)+' poin',3000);dnDraw();var yy=window.scrollY;render();window.scrollTo(0,yy);};});}
async function dnDel(vid){if(guard())return;var t=cur(),v=(t.viol||[]).find(function(z){return z.id===vid;});if(!v)return;
 if(!(await confirmBox('Hapus catatan denda "'+v.kind+(v.n>1?' ×'+v.n:'')+'" ('+dnFmt(+v.tot||0)+' poin)?','Hapus')))return;
 var t2=cur();t2.viol=(t2.viol||[]).filter(function(z){return z.id!==vid;});save();toast('Catatan denda dihapus.');dnDraw();var yy=window.scrollY;render();window.scrollTo(0,yy);}
/* pengaturan admin */
function dnSettings(){var t=cur();if(!t)return;if(!isAdmin()){toast('Pengaturan denda hanya untuk admin.');return;}if(guard())return;
 var c=dnCfg(t),L=c.types.map(function(y){return Object.assign({},y);});
 function rows(){return L.map(function(y,i){return '<div class="dn-cf" data-i="'+i+'"><div class="row"><label class="dn-on"><input type="checkbox" data-f="on"'+(y.on?' checked':'')+' aria-label="Aktif"></label><input data-f="name" value="'+esc(y.name)+'" placeholder="Nama pelanggaran" aria-label="Nama pelanggaran"></div>'+
  '<div class="dn-cf2"><label>Denda<input data-f="pts" inputmode="numeric" pattern="[0-9]*" value="'+y.pts+'"></label><label>Kategori<input data-f="cat" list="dnCats" value="'+esc(y.cat)+'"></label><label>Berlaku<select data-f="scope"><option value="ind"'+(y.scope==='ind'?' selected':'')+'>Individu</option><option value="tim"'+(y.scope==='tim'?' selected':'')+'>Tim</option></select></label></div></div>';}).join('');}
 function cats(){var a=[];L.forEach(function(y){if(y.cat&&a.indexOf(y.cat)<0)a.push(y.cat);});return '<datalist id="dnCats">'+a.map(function(k){return '<option value="'+esc(k)+'">';}).join('')+'</datalist>';}
 function read(b){[].forEach.call(b.querySelectorAll('.dn-cf'),function(r){var y=L[+r.dataset.i];y.on=r.querySelector('[data-f="on"]').checked;y.name=r.querySelector('[data-f="name"]').value.trim();y.pts=r.querySelector('[data-f="pts"]').value.trim();y.cat=r.querySelector('[data-f="cat"]').value.trim()||'Umum';y.scope=r.querySelector('[data-f="scope"]').value;});}
 dialog('<h3 style="margin:0 0 4px">Pengaturan denda</h3><p class="mut" style="margin:0 0 8px;font-size:12.5px">Berlaku untuk turnamen <b>'+esc(t.name)+'</b>. Nilai bawaan hanya rekomendasi awal, bukan aturan resmi ORADO/HGI. Mengubah nilai tidak mengubah denda yang sudah dicatat.</p>'+
  '<label>Pengaruh denda ke hasil</label><select id="dnMode"><option value="stat">Hanya dicatat (statistik) — skor tidak berubah</option><option value="kurang">Mengurangi skor hasil pertandingan</option></select>'+
  '<p class="leg">Mengurangi skor: denda tim dikurangkan dari skor tim itu saat hasil dikonfirmasi di Penghitung skor (skor akhir tidak di bawah 0). Skor asli tetap disimpan dan ditampilkan.</p>'+
  '<div id="dnRows">'+rows()+'</div>'+cats()+'<div class="row" style="margin-top:8px"><button class="sec grow" data-add>+ Jenis baru</button><button class="ghost grow" data-def>Kembalikan bawaan</button></div>'+
  '<div class="row" style="margin-top:12px"><button class="ghost grow" data-c>Batal</button><button class="grow" data-s>Simpan</button></div>',function(b,close){
  $('dnMode').value=c.mode;b.querySelector('[data-c]').onclick=close;
  b.querySelector('[data-add]').onclick=function(){read(b);L.push({id:'d'+uid(),name:'',pts:1,cat:'Umum',scope:'ind',on:true});$('dnRows').innerHTML=rows();var r=b.querySelectorAll('.dn-cf');r[r.length-1].querySelector('[data-f="name"]').focus();};
  b.querySelector('[data-def]').onclick=async function(){if(!(await confirmBox('Kembalikan daftar ke bawaan? Jenis buatan sendiri hilang dari daftar (catatan lama tetap).','Kembalikan')))return;L=DENDA_DEF.map(function(y){return Object.assign({on:true},y);});$('dnRows').innerHTML=rows();};
  b.querySelector('[data-s]').onclick=function(){read(b);var bad=L.find(function(y){return !y.name||!/^\d+$/.test(String(y.pts))||+y.pts>99;});
   if(bad){toast(!bad.name?'Nama pelanggaran tidak boleh kosong.':'Nilai denda harus angka bulat 0–99.',4000);return;}
   var nm={},dup=L.find(function(y){var k=y.name.toLowerCase();if(nm[k])return true;nm[k]=1;return false;});if(dup){toast('Nama pelanggaran ganda: '+dup.name);return;}
   var t2=cur();t2.dendaCfg={mode:$('dnMode').value==='kurang'?'kurang':'stat',types:L.map(function(y){return {id:y.id,name:y.name,pts:+y.pts,cat:y.cat,scope:y.scope,on:!!y.on};})};
   save();close();toast('✓ Pengaturan denda disimpan');dnDraw();var yy=window.scrollY;render();window.scrollTo(0,yy);};});}
function dnCard(t){var c=dnCfg(t),n=c.types.filter(function(y){return y.on;}).length;
 return '<div class="card"><h2><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>Denda / Pelanggaran</h2><p class="mut" style="margin-top:0">'+n+' jenis aktif'+(c.custom?'':' (daftar bawaan)')+' · '+(c.mode==='kurang'?'denda <b>mengurangi skor</b> hasil':'denda <b>hanya dicatat</b>, skor tidak berubah')+'. Operator mencatat denda di Penghitung skor.</p><button class="sec adm" style="width:100%" data-dn="cfg">Atur jenis & nilai denda</button></div>';}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dn]');if(!b)return;var a=b.dataset.dn;
 if(a==='cfg')dnSettings();else if(a==='add')dnForm();else if(a==='ed')dnForm(b.dataset.v);else if(a==='del')dnDel(b.dataset.v);});
