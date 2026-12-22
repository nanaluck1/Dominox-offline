/* ---------------- Format ATURAN ORADO (patch T11) ----------------
   Sumber: THE LAW OF DOMINO 101 · Federasi Olahraga Domino Nasional (ORADO) 2026, Revisi I.
   Aktif per turnamen lewat t.orado = {on:true, f5:true|false} (Setting Turnamen). Tanpa itu tidak ada yang berubah.
   - Babak grup / liga: 1 partai = 1 set sampai 101 (keputusan penyelenggara). Klasemen tetap memakai sa/sb seperti biasa.
   - Babak KO: Best of 3 (Psl 11c-d); opsional final Best of 5 (Psl 11e).
   - Set: tim pertama yang mencapai >= 101 menang set (Psl 10j). Balak pembuka mulai dari 0 lagi setiap set (Psl 9d).
   - Apollo (Psl 12d): menang set saat lawan masih 0 = menang 2 set; tidak berlaku bila 101 dicapai di ronde pertama,
     tidak berlaku pada kemenangan 7 balak / 1 seri lengkap (Psl 8e).
   - 7 balak / 1 seri lengkap (Psl 8e): set langsung dimenangkan, skor pemenang digenapkan menjadi 101.
   - Penalti = poin DITAMBAHKAN ke tim lawan (Psl 10, 14). Pelanggaran ringan: peringatan; setiap kali ke-2 dalam 1 set
     = +11 untuk lawan dan dihitung 1 pelanggaran berat (Psl 14a). Pelanggaran berat (penalti >= 11): setiap akumulasi
     ke-3 dalam 1 set = kalah set itu, skor pemenang set digenapkan 101 (Psl 14b; lingkup per set & pembulatan 101 =
     keputusan penyelenggara).
   - Pass palsu sisa >= 4 batu: +50 lawan dan ronde berakhir. Sisa <= 3 batu: kalah set; skor lawan < 51 digenapkan 101,
     selain itu lawan +75 (Psl 10e).
   Catatan pelanggaran disimpan di t.viol (sanksi:'denda', or:1, os=set, ok=jenis) sehingga ikut sinkron per catatan,
   backup, Riwayat, dan izin operator skor/wasit yang sudah ada. */
var ORADO_T=[
 {id:'o1',name:'Menyentuh batu tanpa alasan / mengatur posisi batu',ok:'ringan',cat:'Pelanggaran ringan (Psl 14a)',scope:'ind'},
 {id:'o2',name:'Menyebabkan suara mengganggu',ok:'ringan',cat:'Pelanggaran ringan (Psl 14a)',scope:'ind'},
 {id:'o3',name:'Bertanya di luar giliran / selain "berapa?"',ok:'ringan',cat:'Pelanggaran ringan (Psl 14a)',scope:'ind'},
 {id:'o4',name:'Berbicara',ok:'berat',pts:11,cat:'Pelanggaran berat +11 (Psl 14b)',scope:'ind'},
 {id:'o5',name:'Tidak menurunkan batu yang telah diangkat',ok:'berat',pts:11,cat:'Pelanggaran berat +11 (Psl 14b)',scope:'ind'},
 {id:'o6',name:'Mengintip batu lawan',ok:'berat',pts:11,cat:'Pelanggaran berat +11 (Psl 14b)',scope:'ind'},
 {id:'o7',name:'Sinyal tangan / kode suara / gerakan mata / kode non-verbal',ok:'berat',pts:11,cat:'Pelanggaran berat +11 (Psl 14b)',scope:'ind'},
 {id:'o8',name:'Koordinasi antar pemain yang melanggar sportivitas',ok:'berat',pts:11,cat:'Pelanggaran berat +11 (Psl 14b)',scope:'tim'},
 {id:'o9',name:'Penggunaan alat bantu ilegal',ok:'berat',pts:11,cat:'Pelanggaran berat +11 (Psl 14b)',scope:'ind'},
 {id:'o10',name:'Melebihi batas waktu 30 detik',ok:'berat',pts:11,cat:'Penalti permainan (Psl 10)',scope:'ind'},
 {id:'o11',name:'Menurunkan batu yang tidak sesuai',ok:'berat',pts:25,cat:'Penalti permainan (Psl 10)',scope:'ind'},
 {id:'o12',name:'Menurunkan batu sebelum giliran',ok:'berat',pts:25,cat:'Penalti permainan (Psl 10)',scope:'ind'},
 {id:'o13',name:'Pass palsu — sisa batu 4 atau lebih (ronde berakhir)',ok:'berat',pts:50,end:1,cat:'Penalti permainan (Psl 10)',scope:'ind'},
 {id:'o14',name:'Pass palsu — sisa batu 3 atau kurang (kalah set)',ok:'pp3',cat:'Penalti permainan (Psl 10)',scope:'ind'}];
function orOn(t){return !!(t&&t.orado&&t.orado.on);}
function orFinal(t,id){return [t&&t.ko,t&&t.kop].some(function(K){var R=K&&K.rounds;return !!(R&&R.length&&(R[R.length-1]||[]).some(function(m){return m&&m.id===id;}));});}
/* mode partai: 'one' (grup/liga, 1 set), 'bo3', 'bo5' (final, opsional) */
function orMode(t,x){if(!x||!x.ko)return 'one';return t.orado&&t.orado.f5&&x.ko==='1'&&orFinal(t,x.m.id)?'bo5':'bo3';}
function orNeed(mode){return mode==='bo5'?3:mode==='bo3'?2:1;}
function orType(id){return ORADO_T.find(function(y){return y.id===id;});}
function orViol(t,mid){return (t&&t.viol||[]).filter(function(v){return v.sanksi==='denda'&&v.or&&v.mid===mid;}).sort(function(a,b){return (+a.os||0)-(+b.os||0)||(+a.at||0)-(+b.at||0);});}
function orSideOf(x,v){return v.side==='b'||v.pid===x.b&&v.side!=='r'?'b':'a';}
/* Hitung seluruh partai dari putaran (d.r) + catatan pelanggaran ORADO. Tidak mengubah data. */
function orCalc(t,x,d,mode){var r=d.r||[],V=orViol(t,x.m.id),need=orNeed(mode),sets=[],wins={a:0,b:0},berat={a:0,b:0},ev={},S=0,maxS=0,err='';
 r.forEach(function(y){maxS=Math.max(maxS,+y.s||0);});V.forEach(function(v){maxS=Math.max(maxS,+v.os||0);});
 /* efek setiap pelanggaran, urut per set lalu waktu */
 var ring={},bs={};V.forEach(function(v){var sd=orSideOf(x,v),s=+v.os||0,y=orType(v.vt)||{ok:v.ok,pts:+v.pts||0},e={side:sd,set:s,give:0,txt:'',berat:false,lose:false};
  if(v.ok==='ringan'||y.ok==='ringan'){var k=sd+s;ring[k]=(ring[k]||0)+1;if(ring[k]%2===0){e.give=11;e.berat=true;e.txt='Ringan ke-'+ring[k]+' di set ini → +11 lawan (= 1 berat)';}else e.txt='Ringan ke-'+ring[k]+' di set ini → peringatan';}
  else if(v.ok==='pp3'||y.ok==='pp3'){e.berat=true;e.pp3=true;e.txt='Kalah set (pass palsu sisa ≤3 batu)';}
  else{e.give=+v.pts||y.pts||0;e.berat=true;e.txt='+'+e.give+' untuk lawan'+(y.end?' · ronde berakhir':'');}
  if(e.berat){var bk=sd+s;bs[bk]=(bs[bk]||0)+1;e.bn=bs[bk];if(bs[bk]%3===0){e.lose=true;e.txt+=' · berat ke-'+bs[bk]+' di set ini → kalah set';}else e.txt+=' · berat ke-'+bs[bk]+' di set ini';}
  ev[v.id]=e;});
 for(S=0;S<=maxS;S++){var R=r.filter(function(y){return (+y.s||0)===S;}),A0=0,B0=0,pa=0,pb=0,f=null;
  R.forEach(function(y){A0+=+y.a||0;B0+=+y.b||0;if(y.x==='b7'&&!f)f={why:'balak7',w:y.w==='b'?'b':'a'};});
  V.forEach(function(v){var e=ev[v.id];if((+v.os||0)!==S)return;if(e.side==='a')pb+=e.give;else pa+=e.give;
   if(!f&&(e.pp3||e.lose))f={why:e.pp3?'pp3':'berat3',w:e.side==='a'?'b':'a'};});
  var A=A0+pa,B=B0+pb,o={i:S,A0:A0,B0:B0,pa:pa,pb:pb,A:A,B:B,n:R.length,w:null,why:'',apo:false};
  if(f){o.w=f.w;o.why=f.why;var ws=f.w==='a'?'A':'B',ls=f.w==='a'?'B':'A';
   if(f.why==='balak7')o[ws]=Math.max(o[ws],101);
   else if(f.why==='pp3')o[ws]=o[ws]<51?101:o[ws]+75;
   else o[ws]=Math.max(o[ws],101);
   o.apo=f.why!=='balak7'&&o[ls]===0&&R.length>=1;}
  else if(A>=101||B>=101){if(A===B)err='Set '+(S+1)+': kedua tim ≥101 dengan skor sama. Periksa putaran.';else{o.w=A>B?'a':'b';o.why='101';var lo=o.w==='a'?B:A,pw=o.w==='a'?pa:pb;o.apo=lo===0&&(R.length>=2||(R.length>=1&&pw>0));}}
  sets.push(o);if(o.w){wins[o.w]=Math.min(need,wins[o.w]+(o.apo&&mode!=='one'?2:1));}
  if(!o.w&&S<maxS&&!err)err='Set '+(S+1)+' belum selesai, tetapi sudah ada putaran/pelanggaran di set berikutnya.';
  if(o.w&&(wins.a>=need||wins.b>=need)&&S<maxS&&!err)err='Partai sudah selesai di set '+(S+1)+', tetapi ada putaran/pelanggaran di set berikutnya.';}
 var done=wins.a>=need||wins.b>=need,last=sets[sets.length-1],cur=last&&last.w&&!done?sets.length:sets.length-1;if(cur<0)cur=0;
 berat={a:bs['a'+cur]||0,b:bs['b'+cur]||0};
 return {sets:sets,wins:wins,need:need,mode:mode,done:done,winner:done?(wins.a>=need?'a':'b'):null,cur:cur,ev:ev,berat:berat,err:err};}
function orWhy(o){return o.why==='balak7'?'7 balak / seri lengkap':o.why==='pp3'?'pass palsu lawan':o.why==='berat3'?'3 pelanggaran berat lawan':'';}
function orNow(){if(!SKX||!SKX.or)return null;var t=cur(),x=t&&skxFind(t,SKX.id,SKX.ko);return x?orCalc(t,x,SKX.d,SKX.or):null;}
/* balak pembuka per set (Psl 9d: mulai lagi dari balak 0 setiap set) */
function orBkNext(r){var C=orNow(),cs=C?C.cur:0,L=r.filter(function(y){return (+y.s||0)===cs;}),l=L.length?L[L.length-1].k:null;
 return (SKX.d.bka||l==null||isNaN(+l))?L.length%7:((+l)+1)%7;}
function orBkRe(d){if(!d||!d.bk||!d.bka)return;var c={};d.r.forEach(function(y){var s=+y.s||0;c[s]=c[s]||0;y.k=c[s]%7;c[s]++;});}
/* tampilan penghitung */
function orHist(d,C){var h='',r=d.r;C.sets.forEach(function(o){var nr=0;
  h+='<div class="or-sh'+(o.w?' '+o.w:'')+'"><b>SET '+(o.i+1)+'</b><span>'+o.A+' – '+o.B+'</span><em>'+(o.w?(o.w==='a'?'Merah':'Biru')+' menang'+(o.why!=='101'?' · '+orWhy(o):'')+(o.apo?' · APOLLO (2 set)':''):(o.i===C.cur&&!C.done?'berjalan':''))+'</em></div>';
  var rows=r.map(function(y,i){return {y:y,i:i};}).filter(function(z){return (+z.y.s||0)===o.i;});
  if(rows.length)h+='<table class="skx-tb"><thead><tr><th>#</th><th class="r">Merah</th><th class="b">Biru</th>'+(d.bk?'<th>Balak</th>':'')+'<th></th></tr></thead><tbody>'+rows.map(function(z){nr++;var y=z.y,lb=y.x==='b7'?'7 balak/seri '+(y.w==='b'?'Biru':'Merah'):y.x==='pp'?'pass palsu':'';
   return '<tr'+(SKX.ed===z.i?' class="ed"':'')+'><td>'+nr+'</td>'+(lb?'<td colspan="2" class="or-x">'+lb+'</td>':'<td class="r">'+y.a+'</td><td class="b">'+y.b+'</td>')+(d.bk?'<td>'+(y.k==null?'–':y.k)+'</td>':'')+'<td class="ac">'+(lb?'':'<button class="sm sec" data-ske="'+z.i+'" aria-label="Koreksi putaran">✎</button>')+'<button class="sm ghost" data-skd="'+z.i+'" aria-label="Hapus putaran">🗑</button></td></tr>';}).join('')+'</tbody></table>';
  if(o.pa||o.pb)h+='<p class="or-pn">Penalti diterima: Merah +'+o.pa+' · Biru +'+o.pb+'</p>';});
 return h||'<p class="mut" style="text-align:center;margin:8px 0">Belum ada putaran.</p>';}
function orDraw(){if(!SKX||!SKX.or)return;var C=orNow();if(!C)return;var d=SKX.d,o=C.sets[C.cur]||{A:0,B:0};
 $('skxTA').textContent=o.A;$('skxTB').textContent=o.B;
 var mt=C.mode==='one'?'1 set':C.mode==='bo5'?'Best of 5':'Best of 3';
 $('skxSt').innerHTML='<span>'+mt+' · <b>Set '+(C.cur+1)+'</b></span>'+(C.mode!=='one'?'<span>Set Merah <b>'+C.wins.a+'</b> – Biru <b>'+C.wins.b+'</b></span>':'')+(d.bk&&!C.done?'<span>Balak berikut <b>'+orBkNext(d.r)+'</b></span>':'')+
  '<span>Berat set ini: Merah <b>'+C.berat.a+'</b> · Biru <b>'+C.berat.b+'</b></span>';
 var kn=d.r.length+'|'+C.cur+'|'+d.bk+'|'+d.bka;if(SKX.ed<0&&SKX.kn2!==kn){SKX.kn2=kn;$('skxK').value=orBkNext(d.r);}
 $('skxH').innerHTML=(C.err?'<div class="warn" style="margin:6px 0">'+esc(C.err)+'</div>':'')+(C.done?'<div class="or-done">PARTAI SELESAI · '+(C.winner==='a'?'MERAH':'BIRU')+' MENANG'+(C.mode!=='one'?' '+C.wins.a+'–'+C.wins.b:'')+' · ketuk SELESAI · RINGKASAN</div>':'')+orHist(d,C);
 var ad=$('skxAdd');if(ad&&SKX.ed<0)ad.disabled=C.done;}
/* tombol bantu hitung poin ronde (Psl 12c) */
function orHelp(kind){var a=$('skxA'),b=$('skxB'),va=a.value.trim(),vb=b.value.trim(),ia=va!==''&&+va>0,ib=vb!==''&&+vb>0;
 if(ia===ib){toast('Isi sisa titik batu lawan di kotak tim pemenang ronde saja, lalu ketuk tombol ini.',4000);return;}
 var el=ia?a:b,v=+el.value;if(!/^\d+$/.test(el.value.trim())){toast('Skor harus angka bulat.');return;}
 el.value=kind==='x2'?v*2:v+50;toast(kind==='x2'?'Habis dua ujung cocok: ×2 = '+el.value:'Habis balak sempurna: +50 = '+el.value,2500);}
async function orBalak7(){if(!SKX)return;var C=orNow();if(!C||C.done){toast('Partai sudah selesai.');return;}var t=cur(),x=skxFind(t,SKX.id,SKX.ko);
 dialog('<h3 style="margin:0 0 6px">7 Balak / 1 seri lengkap</h3><p class="mut" style="margin:0 0 10px">Psl 8e: tim yang mendapat 7 balak atau 1 seri batu lengkap langsung memenangkan Set '+(C.cur+1)+'; skornya digenapkan menjadi 101. Apollo tidak berlaku.</p>'+
  '<div class="dn-pick"><button class="r" data-w="a"><small>TIM MERAH</small>'+esc(pname(t,x.a))+'</button><button class="b" data-w="b"><small>TIM BIRU</small>'+esc(pname(t,x.b))+'</button></div><button class="ghost" style="width:100%;margin-top:10px" data-c>Batal</button>',
  function(b,close){b.querySelector('[data-c]').onclick=close;[].forEach.call(b.querySelectorAll('[data-w]'),function(z){z.onclick=function(){close();var C2=orNow();if(!C2||C2.done)return;
   SKX.d.r.push({a:0,b:0,k:SKX.d.bk?orBkNext(SKX.d.r):null,s:C2.cur,x:'b7',w:z.dataset.w});orBkRe(SKX.d);skxPersist();skxDraw();toast('Set '+(C2.cur+1)+' dimenangkan '+(z.dataset.w==='a'?'Merah':'Biru')+' (7 balak / seri lengkap)',3000);};});});}
/* kotak pelanggaran ORADO di halaman penghitung */
function orDnDraw(){var box=$('dnBox');if(!box||!SKX)return;var t=cur(),x=t&&skxFind(t,SKX.id,SKX.ko);if(!x){box.innerHTML='';return;}
 var C=orCalc(t,x,SKX.d,SKX.or),L=orViol(t,x.m.id);
 var row=function(v){var e=C.ev[v.id]||{};return '<div class="dn-it"><div class="grow"><b>'+esc(v.kind)+'</b><span>Set '+((+v.os||0)+1)+' · '+esc(e.txt||'')+(v.plN||v.note?' · '+esc([v.plN,v.note].filter(Boolean).join(' · ')):'')+'</span></div><i class="or-g">'+(e.pp3||e.lose?'SET':e.give?'+'+e.give:'!')+'</i><button class="sm sec" data-dn="ed" data-v="'+esc(v.id)+'" aria-label="Koreksi">✎</button><button class="sm ghost" data-dn="del" data-v="'+esc(v.id)+'" aria-label="Hapus">🗑</button></div>';};
 var side=function(sd,cl,lb){var a=L.filter(function(v){return orSideOf(x,v)===sd;});return '<div class="dn-sd '+cl+'"><div class="dn-sh"><span>TIM '+lb+'</span><b>berat set ini '+C.berat[sd]+'/3</b></div>'+(a.length?a.map(row).join(''):'<p class="mut">Tidak ada pelanggaran.</p>')+'</div>';};
 box.innerHTML='<div class="dn-box"><div class="dn-h"><b>PELANGGARAN · ATURAN ORADO</b><span class="pill">poin ke lawan</span><button class="sm ghost" data-dn="cfg" aria-label="Lihat aturan">ⓘ Aturan</button></div>'+
  side('a','r','MERAH')+side('b','b','BIRU')+'<button class="dn-add" data-dn="add">+ CATAT PELANGGARAN</button></div>';}
function orForm(vid,pre){if(guard()||!SKX)return;var t=cur(),x=skxFind(t,SKX.id,SKX.ko);if(!x)return;var E=vid?(t.viol||[]).find(function(v){return v.id===vid;}):null;if(vid&&!E)return;
 var C=orCalc(t,x,SKX.d,SKX.or);if(!E&&C.done){toast('Partai sudah selesai. Pelanggaran baru tidak lagi memengaruhi hasil.',4000);return;}
 var cats=[];ORADO_T.forEach(function(y){if(cats.indexOf(y.cat)<0)cats.push(y.cat);});var st={side:E?(orSideOf(x,E)==='b'?'b':'r'):'r'};
 dialog('<h3 style="margin:0 0 8px">'+(E?'Koreksi pelanggaran':'Catat pelanggaran')+' · Set '+((E?+E.os||0:C.cur)+1)+'</h3>'+
  '<div class="dn-pick"><button class="r" data-sd="r"><small>TIM MERAH</small>'+esc(pname(t,x.a))+'</button><button class="b" data-sd="b"><small>TIM BIRU</small>'+esc(pname(t,x.b))+'</button></div>'+
  '<label>Jenis pelanggaran</label><select id="dnT">'+cats.map(function(k){return '<optgroup label="'+esc(k)+'">'+ORADO_T.filter(function(y){return y.cat===k;}).map(function(y){return '<option value="'+y.id+'">'+esc(y.name)+(y.pts?' (+'+y.pts+' lawan)':'')+'</option>';}).join('')+'</optgroup>';}).join('')+'</select>'+
  '<div id="dnPlW"><label>Pemain yang melanggar</label><select id="dnPl"></select></div>'+
  '<div class="dn-v">Akibat <b id="dnV"></b></div>'+
  '<label>Catatan (opsional)</label><input id="dnNote" maxlength="140" value="'+esc(E&&E.note||'')+'" placeholder="mis. ronde 3">'+
  '<div class="row" style="margin-top:12px"><button class="ghost grow" data-c>Batal</button><button class="grow danger-f" data-s>SIMPAN</button></div>',function(b,close){
  var T=$('dnT');T.value=E?E.vt:(pre||'o1');var ty=function(){return orType(T.value);};
  function pl(){var y=ty(),pid=st.side==='r'?x.a:x.b,p=P(t,pid)||{},o='<option value="">— Tim (tanpa nama pemain) —</option>';
   ['p1','p2'].forEach(function(k){if(String(p[k]||'').trim())o+='<option value="'+k+'">'+esc(p[k])+'</option>';});var s0=$('dnPl').value;$('dnPl').innerHTML=o;
   var ind=y&&y.scope==='ind'&&/<option value="p/.test(o);$('dnPlW').style.display=ind?'':'none';if(ind)$('dnPl').value=s0||(E&&E.pl&&E.pid===pid?E.pl:'');else $('dnPl').value='';}
  function draw(){[].forEach.call(b.querySelectorAll('[data-sd]'),function(z){z.classList.toggle('on',z.dataset.sd===st.side);z.setAttribute('aria-pressed',String(z.dataset.sd===st.side));});
   var y=ty()||{},lw=st.side==='r'?'Biru':'Merah';$('dnV').textContent=y.ok==='ringan'?'peringatan; ke-2 dalam set ini = +11 untuk '+lw:y.ok==='pp3'?'kalah set; '+lw+' menang set (skor <51 → 101, selain itu +75)':'+'+y.pts+' poin untuk '+lw+(y.end?' · ronde berakhir':'');}
  [].forEach.call(b.querySelectorAll('[data-sd]'),function(z){z.onclick=function(){st.side=z.dataset.sd;$('dnPl').value='';pl();draw();};});
  T.onchange=function(){pl();draw();};pl();draw();b.querySelector('[data-c]').onclick=close;var sv=b.querySelector('[data-s]');
  sv.onclick=function(){if(sv.disabled)return;var y=ty();if(!y){toast('Pilih jenis pelanggaran.');return;}if(guard())return;sv.disabled=true;
   var t2=cur(),x2=skxFind(t2,SKX.id,SKX.ko);if(!x2){close();return;}var C2=orCalc(t2,x2,SKX.d,SKX.or),pid=st.side==='r'?x2.a:x2.b,pk=$('dnPl').value,p=P(t2,pid)||{};
   var o={pid:pid,mid:x2.m.id,side:st.side,vt:y.id,kind:y.name,cat:y.cat,scope:y.scope,or:1,ok:y.ok,pts:y.pts||0,n:1,tot:y.pts||0,pl:pk||'',plN:pk?String(p[pk]||''):'',note:$('dnNote').value.trim()};
   var V0=E?(t2.viol||[]).find(function(v){return v.id===E.id;}):null,id;
   if(E){if(!V0){close();toast('Catatan sudah tidak ada.');return;}Object.assign(V0,o,{ed:Date.now()});id=V0.id;}
   else{id=uid();o.os=C2.cur;(t2.viol=t2.viol||[]).push(Object.assign({id:id,set:'Set '+(C2.cur+1),sanksi:'denda',at:Date.now()},o));
    if(y.end){SKX.d.r.push({a:0,b:0,k:SKX.d.bk?orBkNext(SKX.d.r):null,s:C2.cur,x:'pp'});orBkRe(SKX.d);skxPersist();}}
   save();close();if((cur().viol||[]).some(function(v){return v.id===id;}))toast('⚠ Pelanggaran '+(E?'dikoreksi':'dicatat')+': '+(st.side==='r'?'Merah':'Biru')+' · '+y.name,3000);
   skxDraw();var yy=window.scrollY;render();window.scrollTo(0,yy);};});}
function orRules(){dialog('<h3 style="margin:0 0 6px">Aturan ORADO yang dipakai</h3><p class="mut" style="font-size:12.5px;margin:0 0 8px">THE LAW OF DOMINO 101 · ORADO 2026 (Revisi I). Nilai mengikuti aturan, tidak bisa diubah di sini.</p>'+
  '<div class="or-rl">'+ORADO_T.map(function(y){return '<div><b>'+esc(y.name)+'</b><span>'+(y.ok==='ringan'?'peringatan; ke-2 dalam 1 set = +11 lawan & dihitung 1 berat':y.ok==='pp3'?'kalah set (lawan <51 → 101, selain itu +75)':'+'+y.pts+' lawan'+(y.end?', ronde berakhir':''))+'</span></div>';}).join('')+'</div>'+
  '<p class="leg">Setiap akumulasi 3 pelanggaran berat dalam 1 set = kalah set itu (skor pemenang set digenapkan 101). Set dimenangkan tim pertama yang mencapai 101. Apollo: menang set saat lawan 0 = 2 set (tidak berlaku bila 101 di ronde pertama atau menang 7 balak).</p><button style="width:100%" data-c>Tutup</button>',function(b,close){b.querySelector('[data-c]').onclick=close;});}
/* ringkasan & simpan */
function orSummary(){if(!SKX)return;SKX.busy=false;var t=cur();if(!t||t.id!==SKX.t){toast('Turnamen aktif berubah. Tutup penghitung lalu buka lagi.');return;}
 var x=skxFind(t,SKX.id,SKX.ko);if(!x){toast('Partai tidak ditemukan.');return;}if(x.a!==SKX.d.a||x.b!==SKX.d.b){toast('Susunan tim partai ini berubah. Tutup penghitung lalu buka lagi.',4500);return;}
 if(SKX.ed>=0){toast('Selesaikan atau batalkan koreksi putaran dulu.');return;}
 var C=orCalc(t,x,SKX.d,SKX.or);if(!SKX.d.r.length&&!C.sets.some(function(o){return o.w;})){toast('Belum ada putaran yang diisi.');return;}
 var block=C.err||(SKX.or!=='one'&&!C.done?'Partai '+(SKX.or==='bo5'?'Best of 5':'Best of 3')+' belum selesai (set Merah '+C.wins.a+' – Biru '+C.wins.b+').':''),warn='';
 var s1=C.sets[0]||{A:0,B:0};if(SKX.or==='one'&&!s1.w)warn='Set belum mencapai 101. Hasil disimpan sesuai skor saat ini'+(s1.A===s1.B?' (seri)':'')+'.';
 var A,B,res;if(SKX.or==='one'){A=s1.A;B=s1.B;res=A+' – '+B;}else{A=C.wins.a;B=C.wins.b;res='Set '+A+' – '+B;}
 var win=SKX.or==='one'?(A>B?'MERAH — '+pname(t,x.a):B>A?'BIRU — '+pname(t,x.b):'SERI'):(C.winner==='a'?'MERAH — '+pname(t,x.a):'BIRU — '+pname(t,x.b));
 dialog('<h3 style="margin:0 0 4px">Ringkasan hasil · Aturan ORADO</h3><p class="mut" style="margin:0 0 10px">'+esc(t.name)+' · '+esc(x.label)+'<br>Meja: <b>'+(x.m.tb?esc(x.m.tb):'—')+'</b> · '+(SKX.or==='one'?'1 set':SKX.or==='bo5'?'Best of 5':'Best of 3')+'</p>'+
  '<div class="skx-sm"><div class="r"><small>TIM MERAH</small><b>'+esc(pname(t,x.a))+'</b><i>'+A+'</i></div><div class="b"><small>TIM BIRU</small><b>'+esc(pname(t,x.b))+'</b><i>'+B+'</i></div></div>'+
  '<div class="or-ss">'+C.sets.filter(function(o){return o.w||o.n||o.pa||o.pb;}).map(function(o){return '<div><b>Set '+(o.i+1)+'</b> '+o.A+' – '+o.B+(o.w?' · '+(o.w==='a'?'Merah':'Biru')+(o.why!=='101'?' ('+orWhy(o)+')':'')+(o.apo?' · <b>APOLLO</b>'+(SKX.or!=='one'?' (2 set)':''):''):' · belum selesai')+(o.pa||o.pb?'<br><small>penalti diterima Merah +'+o.pa+' · Biru +'+o.pb+'</small>':'')+'</div>';}).join('')+'</div>'+
  (warn?'<p class="leg">'+esc(warn)+'</p>':'')+(block?'<div class="warn" style="margin:8px 0">'+esc(block)+'</div>':'<p style="margin:8px 0;font-weight:800">Pemenang: '+esc(win)+'</p>')+
  (x.m.st!=='pending'?'<p class="mut" style="font-size:12.5px;margin:0 0 8px">Hasil tersimpan sekarang: '+esc(kfScore(x.m))+' — akan diganti.</p>':'')+
  '<div style="display:grid;gap:8px"><button data-y'+(block?' disabled':'')+'>KONFIRMASI SIMPAN</button><button class="sec" data-k>KEMBALI UNTUK KOREKSI</button><button class="ghost" data-n>BATAL</button></div>',
  function(b,close){b.querySelector('[data-k]').onclick=close;b.querySelector('[data-n]').onclick=function(){close();skxClose();toast('Belum disimpan. Draf putaran tetap ada di HP ini.',3500);};
   var y=b.querySelector('[data-y]');y.onclick=function(){if(y.disabled||SKX.busy)return;y.disabled=true;SKX.busy=true;close();orCommit(x,C);};});}
function orCommit(x,C){var t=cur(),d=SKX.d,tok=uid(),id=SKX.id,ko=SKX.ko,key=SKX.key,mode=SKX.or,patch;
 var rd={v:1,o:1,id:tok,a:x.a,b:x.b,na:pname(t,x.a),nb:pname(t,x.b),bk:!!d.bk,ba:d.bk&&d.bka?1:undefined,mode:mode,
  r:d.r.map(function(y){var z=[y.a,y.b,d.bk?(y.k==null?null:y.k):null,+y.s||0];if(y.x)z.push(y.x,y.w||'');return z;}),
  sets:C.sets.map(function(o){return [o.A,o.B,o.w||'',o.why||'',o.apo?1:0];}),at:Date.now()};
 if(mode==='one'){var o=C.sets[0]||{A:0,B:0};patch={st:'done',sa:o.A,sb:o.B,sets:null,w:null,agg:false};}
 else{var n=mode==='bo5'?5:3,S=[],ta=0,tb=0;C.sets.forEach(function(o){if(!o.w)return;var v=[o.A,o.B];if(o.why!=='101'&&o.A===o.B)v=o.w==='a'?[o.A+1,o.B]:[o.A,o.B+1];S.push(v);ta+=o.A;tb+=o.B;if(o.apo)S.push(v.slice());});
  S=S.slice(0,C.wins.a+C.wins.b);while(S.length<n)S.push(null);patch={st:'done',sets:S,sa:C.wins.a,sb:C.wins.b,aggA:ta,aggB:tb,ta:undefined,agg:false,w:C.winner};}
 rd.res=[patch.sa,patch.sb];patch.rd=rd;
 var done=function(){var t2=cur(),m=t2&&((t2.matches||[]).find(function(z){return z.id===id;})||findKO(t2,id));
  if(m&&m.rd&&m.rd.id===tok&&m.st==='done'){skxPut(key,null);skxClose();}else if(SKX)SKX.busy=false;};
 done.skx=1;afterSave=done;saveScore(id,ko||'',patch,null);
 setTimeout(function(){if(SKX&&SKX.busy&&afterSave!==done)SKX.busy=false;},50);}
/* baris di kartu partai */
function orCardLine(t,m,a,b){var L=orViol(t,m.id);if(!L.length)return '';var x={m:m,a:a,b:b},n={a:0,b:0};L.forEach(function(v){n[orSideOf(x,v)]++;});
 return '<div class="dn-cl">⚠ Pelanggaran ORADO: <b class="r">Merah '+n.a+'</b> · <b class="b">Biru '+n.b+'</b> · poin penalti untuk lawan</div>';}
