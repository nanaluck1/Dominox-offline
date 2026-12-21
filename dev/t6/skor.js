/* ---------------- Penghitung Skor, Balak Berjalan, Match Timer, Tim Merah–Biru (patch T6) ----------------
   Identitas: Tim MERAH = sisi A partai (m.a / pasangan KO pertama), Tim BIRU = sisi B (m.b). Identitas mengikuti ID
   pasangan, bukan posisi layar. Draf putaran disimpan PER HP (localStorage dxo_skor) sampai hasil dikonfirmasi;
   draf tidak masuk data turnamen, Undo, Audit, atau sinkron. Hasil akhir disimpan lewat saveScore() yang sama
   dengan kartu skor biasa (sa/sb/st), ditambah rincian putaran m.rd. Balak hanya statistik: TIDAK menambah skor. */
var SKX_KEY='dxo_skor',SKX_PREF='dxo_skor_pref',SKX_DUR=[10,15,20,30],SKX=null;
function skxAll(){try{return JSON.parse(localStorage.getItem(SKX_KEY)||'{}')||{};}catch(e){return {};}}
function skxPut(k,v){var o=skxAll();if(v)o[k]=v;else delete o[k];try{localStorage.setItem(SKX_KEY,JSON.stringify(o));return true;}catch(e){return false;}}
function skxPref(){var p;try{p=JSON.parse(localStorage.getItem(SKX_PREF)||'{}')||{};}catch(e){p={};}if(SKX_DUR.indexOf(+p.dur)<0)p.dur=30;p.snd=!!p.snd;p.bk=!!p.bk;return p;}
function skxPrefSet(k,v){var p=skxPref();p[k]=v;try{localStorage.setItem(SKX_PREF,JSON.stringify(p));}catch(e){}}
function skxSum(r,f){return r.reduce(function(s,x){return s+(+x[f]||0);},0);}
/* rincian putaran tersimpan dianggap sah hanya bila totalnya sama dengan skor resmi dan pasangannya sama */
function skxRdOk(m,a,b){var d=m&&m.rd;if(!d||m.st!=='done'||!Array.isArray(d.r)||!d.r.length)return false;
 var A=d.r.reduce(function(s,x){return s+(+x[0]||0);},0),B=d.r.reduce(function(s,x){return s+(+x[1]||0);},0);
 if(A!==+m.sa||B!==+m.sb)return false;if(a&&d.a&&d.a!==a)return false;if(b&&d.b&&d.b!==b)return false;return true;}
function skxPlayers(t,id){var p=P(t,id);if(!p)return '';var a=[p.p1,p.p2].map(function(x){return String(x||'').trim();}).filter(Boolean);return a.length&&a.join(' & ')!==p.name?a.join(' · '):'';}
/* isi nama di kartu partai: label tim + nama pasangan + nama pemain (label & pemain di <small>, tidak ikut nmText) */
function skxTeam(t,id,side){var pl=skxPlayers(t,id);return '<small class="tmk">TIM '+(side==='r'?'MERAH':'BIRU')+'</small>'+pHTML(t,id)+(pl?'<small class="tpl">'+esc(pl)+'</small>':'');}
function skxFind(t,id,ko){if(!t)return null;var x=playables(t).find(function(y){return y.m.id===id;});if(x)return {m:x.m,a:x.a,b:x.b,ko:x.ko,label:x.label};
 if(!ko){var m=(t.matches||[]).find(function(z){return z.id===id;});return m?{m:m,a:m.a,b:m.b,ko:'',label:'R'+m.round+(isG(t)?' · '+gLabel(t,m.group):'')+(m.set?' · Set '+m.set:'')}:null;}
 var f=null;koList(t).forEach(function(o){var R=resolveKO(t,o.K),pre=o.label?o.label+' · ':'';R.rounds.forEach(function(arr,ri){arr.forEach(function(y){if(y.m.id===id&&y.a&&y.b)f={m:y.m,a:y.a,b:y.b,ko:'1',label:pre+roundName(o.K.size,ri+1)+' · Partai '+(y.m.i+1)};});});
  if(R.third&&R.third.m.id===id&&R.third.a&&R.third.b)f={m:R.third.m,a:R.third.a,b:R.third.b,ko:'3',label:pre+'Perebutan Juara 3'};});return f;}
/* ringkasan kecil di kartu partai yang selesai lewat penghitung */
function skxCardLine(t,m,a,b){if(!skxRdOk(m,a,b))return '';var d=m.rd,bk=d.bk?d.r.reduce(function(s,x){return s+(+x[2]||0);},0):null;
 return '<button class="ghost sm skx-rdb" data-rdv="'+esc(m.id)+'">📋 '+d.r.length+' putaran'+(bk!=null?' · '+bk+' balak':'')+' · rincian</button>';}
function skxHistTable(r,bk,act){return '<table class="skx-tb"><thead><tr><th>#</th><th class="r">Merah</th><th class="b">Biru</th>'+(bk?'<th>Balak</th>':'')+(act?'<th></th>':'')+'</tr></thead><tbody>'+
 r.map(function(x,i){return '<tr'+(act&&SKX&&SKX.ed===i?' class="ed"':'')+'><td>'+(i+1)+'</td><td class="r">'+x.a+'</td><td class="b">'+x.b+'</td>'+(bk?'<td>'+(x.k||0)+'</td>':'')+(act?'<td class="ac"><button class="sm sec" data-ske="'+i+'" aria-label="Koreksi putaran '+(i+1)+'">✎</button><button class="sm ghost" data-skd="'+i+'" aria-label="Hapus putaran '+(i+1)+'">🗑</button></td>':'')+'</tr>';}).join('')+
 '</tbody><tfoot><tr><td>TOTAL</td><td class="r">'+skxSum(r,'a')+'</td><td class="b">'+skxSum(r,'b')+'</td>'+(bk?'<td>'+skxSum(r,'k')+'</td>':'')+(act?'<td></td>':'')+'</tr></tfoot></table>';}
function skxRdDialog(id){var t=cur();if(!t)return;var m=(t.matches||[]).find(function(z){return z.id===id;})||findKO(t,id);if(!m||!m.rd)return;var d=m.rd;
 var r=d.r.map(function(x){return {a:x[0],b:x[1],k:x[2]};});
 dialog('<h3 style="margin:0 0 6px">Rincian putaran</h3><div class="skx-vs"><span class="skx-c r">'+esc(pname(t,d.a)||d.na)+'</span><span class="skx-c b">'+esc(pname(t,d.b)||d.nb)+'</span></div>'+skxHistTable(r,d.bk,false)+
  '<p class="mut" style="font-size:12.5px">'+(d.bk?'Balak dicatat sebagai statistik, tidak menambah skor. ':'')+'Disimpan '+(d.at?new Date(d.at).toLocaleString('id-ID'):'')+'.</p><button class="ghost" style="width:100%" data-c>Tutup</button>',function(b,close){b.querySelector('[data-c]').onclick=close;});}

/* ---------- Match Timer (berbasis tenggat, bukan hitung mundur per detik) ---------- */
var SKT={dur:30,left:30000,end:0,run:false,over:false,iv:0};
function sktNow(){return (window.performance&&performance.now)?performance.now():Date.now();}
function sktLeft(){return SKT.run?Math.max(0,SKT.end-sktNow()):SKT.left;}
function sktSet(sec){if(SKX_DUR.indexOf(+sec)<0)sec=30;sec=Math.min(30,+sec);SKT.dur=sec;SKT.left=sec*1000;SKT.run=false;SKT.over=false;skxPrefSet('dur',sec);sktDraw();}
function sktStart(){if(SKT.run)return;if(SKT.left<=0){SKT.left=SKT.dur*1000;SKT.over=false;}SKT.end=sktNow()+SKT.left;SKT.run=true;
 if(skxPref().snd){try{beepCtx=beepCtx||new (window.AudioContext||window.webkitAudioContext)();if(beepCtx.resume)beepCtx.resume();}catch(e){}}sktDraw();}
function sktPause(){if(!SKT.run)return;SKT.left=Math.max(0,SKT.end-sktNow());SKT.run=false;sktDraw();}
function sktReset(){SKT.run=false;SKT.over=false;SKT.left=SKT.dur*1000;sktDraw();}
function sktTick(){if(SKT.run&&SKT.end-sktNow()<=0){SKT.run=false;SKT.left=0;SKT.over=true;
  if(skxPref().snd){try{beep();navigator.vibrate&&navigator.vibrate([250,120,250]);}catch(e){}}}
 sktDraw();}
function sktDraw(){var el=document.getElementById('sktNum');if(!el)return;var ms=sktLeft(),s=Math.ceil(ms/1000),box=document.getElementById('sktBox');
 el.textContent=String(s);box.classList.toggle('warn',s>0&&s<=10);box.classList.toggle('over',s<=0&&SKT.over);
 var st=document.getElementById('sktSt');if(st)st.textContent=s<=0&&SKT.over?'WAKTU HABIS':SKT.run?'berjalan':(ms<SKT.dur*1000?'dijeda':'siap');
 var bar=document.getElementById('sktBar');if(bar)bar.style.width=(100*ms/(SKT.dur*1000)).toFixed(1)+'%';
 var go=document.getElementById('sktGo');if(go){go.textContent=SKT.run?'PAUSE':(ms>0&&ms<SKT.dur*1000?'LANJUTKAN':'MULAI');go.dataset.st=SKT.run?'run':'idle';}
 [].forEach.call(document.querySelectorAll('[data-skt]'),function(b){b.classList.toggle('on',+b.dataset.skt===SKT.dur);b.disabled=SKT.run;});}
document.addEventListener('visibilitychange',sktTick);

/* ---------- Halaman penghitung ---------- */
function skxOpen(id,ko,force){if(guard())return;var t=cur(),x=skxFind(t,id,ko);if(!x){toast('Partai tidak ditemukan atau belum lengkap.');return;}
 if(x.ko&&koMode(t)!=='1'){toast('Penghitung skor belum mendukung KO bersistem set. Isi skor set di kartu partai.',4500);return;}
 var key=skxKey(t,id),d=skxAll()[key];
 if(d&&(d.a!==x.a||d.b!==x.b)&&!force){confirmBox('Susunan tim partai ini berubah sejak draf dibuat (draf: '+(d.na||'?')+' vs '+(d.nb||'?')+'; sekarang: '+pname(t,x.a)+' vs '+pname(t,x.b)+'). Draf lama dibuang dan mulai dari awal?','Buang draf').then(function(ok){if(ok){skxPut(key,null);skxOpen(id,ko,true);}});return;}
 var note='';
 if(!d){d={v:1,a:x.a,b:x.b,na:pname(t,x.a),nb:pname(t,x.b),bk:skxPref().bk,r:[],at:Date.now()};
  if(skxRdOk(x.m,x.a,x.b)){d.bk=!!x.m.rd.bk;d.r=x.m.rd.r.map(function(y){return {a:+y[0]||0,b:+y[1]||0,k:y[2]==null?null:+y[2]};});note='Rincian putaran hasil tersimpan dimuat untuk koreksi.';}
  else if(x.m.st==='done')note='Partai ini sudah punya hasil '+x.m.sa+'–'+x.m.sb+'. Menyimpan dari penghitung akan menggantinya.';
  else if(x.m.st!=='pending')note='Partai ini tercatat WO. Menyimpan dari penghitung akan menggantinya dengan skor.';}
 else note='Draf putaran sebelumnya dipulihkan ('+d.r.length+' putaran).';
 var old=document.getElementById('skx');if(old)old.remove();[].forEach.call(document.querySelectorAll('.dlg'),function(z){z.remove();});afterSave=null;
 SKX={t:t.id,id:id,ko:x.ko,key:key,d:d,ed:-1,busy:false};var pr=skxPref();if(SKT.dur!==pr.dur&&!SKT.run)sktSet(pr.dur);
 var el=document.createElement('div');el.id='skx';el.setAttribute('role','dialog');el.setAttribute('aria-label','Penghitung skor');
 el.innerHTML='<div class="skx-in"><div class="skx-top"><button class="ghost sm" data-skx="close" aria-label="Tutup">←</button><div class="grow" style="min-width:0"><b>PENGHITUNG SKOR</b><span>'+esc((x.m.tb?'Meja '+x.m.tb+' · ':'')+x.label)+'</span></div></div>'+
  (note?'<p class="skx-note">'+esc(note)+'</p>':'')+
  '<div class="skx-tm" id="sktBox"><div class="skx-tmh"><b>MATCH TIMER</b><span id="sktSt"></span><button class="ghost sm" data-skx="snd" id="sktSnd"></button></div><div class="skx-tmn"><span id="sktNum">30</span><i>detik</i></div><div class="skx-bar"><i id="sktBar"></i></div><div class="skx-wo">⚠ WAKTU HABIS</div>'+
  '<div class="skx-tmd">'+SKX_DUR.map(function(s){return '<button class="sm sec" data-skt="'+s+'">'+s+' dtk</button>';}).join('')+'</div><div class="skx-tmc"><button id="sktGo" data-skx="go">MULAI</button><button class="sec" data-skx="reset">RESET</button></div></div>'+
  '<div class="skx-pn"><div class="skx-p r"><small>TIM MERAH</small><b>'+esc(pname(t,x.a))+'</b>'+(skxPlayers(t,x.a)?'<span>'+esc(skxPlayers(t,x.a))+'</span>':'')+'<div class="skx-tot" id="skxTA">0</div><input id="skxA" inputmode="numeric" pattern="[0-9]*" placeholder="skor" aria-label="Skor putaran Tim Merah"></div>'+
  '<div class="skx-p b"><small>TIM BIRU</small><b>'+esc(pname(t,x.b))+'</b>'+(skxPlayers(t,x.b)?'<span>'+esc(skxPlayers(t,x.b))+'</span>':'')+'<div class="skx-tot" id="skxTB">0</div><input id="skxB" inputmode="numeric" pattern="[0-9]*" placeholder="skor" aria-label="Skor putaran Tim Biru"></div></div>'+
  '<div class="skx-bk"><label class="skx-sw"><input type="checkbox" id="skxBk"><span>BALAK BERJALAN: <b id="skxBkT">OFF</b></span></label><div id="skxBkIn" class="skx-bki"><span>Balak putaran ini</span><button class="sec sm" data-skx="bk-">−</button><input id="skxK" inputmode="numeric" pattern="[0-9]*" value="0" aria-label="Jumlah balak putaran ini"><button class="sec sm" data-skx="bk+">+</button></div></div>'+
  '<div class="skx-add"><button class="grow" data-skx="add" id="skxAdd">+ TAMBAH PUTARAN</button><button class="ghost" data-skx="edc" id="skxEdc" style="display:none">Batal koreksi</button></div>'+
  '<div class="skx-st" id="skxSt"></div><div id="skxH"></div>'+
  '<div class="skx-ft"><button class="ghost" data-skx="wipe">Hapus semua</button><button class="grow" data-skx="sum">SELESAI · RINGKASAN</button></div></div>';
 document.body.appendChild(el);document.body.classList.add('skx-on');
 $('skxBk').checked=!!d.bk;$('skxBk').onchange=function(){SKX.d.bk=this.checked;skxPrefSet('bk',this.checked);skxPersist();skxDraw();};
 [].forEach.call(el.querySelectorAll('#skxA,#skxB,#skxK'),function(i){i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(i.id==='skxA')$('skxB').focus();else skxAdd();}});});
 el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!el.contains(b))return;
  if(b.dataset.skt){sktSet(+b.dataset.skt);return;}if(b.dataset.ske!=null){skxEdit(+b.dataset.ske);return;}if(b.dataset.skd!=null){skxDel(+b.dataset.skd);return;}
  var a=b.dataset.skx;if(a==='close')skxClose();else if(a==='go'){if(SKT.run)sktPause();else sktStart();}else if(a==='reset')sktReset();
  else if(a==='snd'){skxPrefSet('snd',!skxPref().snd);if(skxPref().snd){try{beepCtx=beepCtx||new (window.AudioContext||window.webkitAudioContext)();if(beepCtx.resume)beepCtx.resume();}catch(e2){}}skxDraw();}
  else if(a==='bk-'||a==='bk+'){var k=$('skxK'),v=Math.max(0,(parseInt(k.value,10)||0)+(a==='bk+'?1:-1));k.value=v;}
  else if(a==='add')skxAdd();else if(a==='edc'){SKX.ed=-1;skxClearIn();skxDraw();}else if(a==='wipe')skxWipe();else if(a==='sum')skxSummary();});
 if(!SKT.iv)SKT.iv=setInterval(sktTick,200);skxDraw();sktDraw();setTimeout(function(){var i=$('skxA');if(i)i.focus();},60);}
function skxKey(t,id){return t.id+'|'+id;}
function skxPersist(){if(!SKX)return;SKX.d.at=Date.now();if(!skxPut(SKX.key,SKX.d))toast('⚠ Draf putaran tidak bisa disimpan di HP ini (memori penuh?).',4500,true);}
function skxClearIn(){$('skxA').value='';$('skxB').value='';$('skxK').value='0';}
function skxDraw(){if(!SKX||!$('skx'))return;var d=SKX.d,r=d.r,A=skxSum(r,'a'),B=skxSum(r,'b'),df=A-B;
 $('skxTA').textContent=A;$('skxTB').textContent=B;$('skxBkT').textContent=d.bk?'ON':'OFF';$('skxBkIn').style.display=d.bk?'':'none';
 $('skxSt').innerHTML='<span>Putaran <b>'+r.length+'</b></span><span>Selisih <b>'+(df===0?'0':(df>0?'Merah +'+df:'Biru +'+(-df)))+'</b></span>'+(d.bk?'<span>Total balak <b>'+skxSum(r,'k')+'</b></span>':'');
 $('skxH').innerHTML=r.length?skxHistTable(r,d.bk,true):'<p class="mut" style="text-align:center;margin:8px 0">Belum ada putaran. Isi skor Merah & Biru lalu ketuk Tambah putaran.</p>';
 var ed=SKX.ed>=0;$('skxAdd').textContent=ed?'SIMPAN KOREKSI PUTARAN '+(SKX.ed+1):'+ TAMBAH PUTARAN';$('skxEdc').style.display=ed?'':'none';
 var sn=$('sktSnd');if(sn)sn.textContent=skxPref().snd?'🔔 Suara ON':'🔕 Suara OFF';}
function skxRead(){var a=$('skxA').value.trim(),b=$('skxB').value.trim(),k=$('skxK').value.trim();
 if(!/^\d+$/.test(a)||!/^\d+$/.test(b)){toast(a===''||b===''?'Isi skor putaran Merah dan Biru (boleh 0).':'Skor harus angka bulat, tanpa minus atau koma.',3500);return null;}
 if(SKX.d.bk&&!/^\d*$/.test(k)){toast('Jumlah balak harus angka bulat.',3500);return null;}
 return {a:+a,b:+b,k:SKX.d.bk?(+k||0):null};}
async function skxAdd(){if(!SKX)return;var v=skxRead();if(!v)return;
 if((v.a>SKOR_MAKS||v.b>SKOR_MAKS)&&!(await confirmBox('Skor putaran '+v.a+' – '+v.b+' di atas '+SKOR_MAKS+'. Yakin tidak salah ketik?','Ya, benar')))return;
 var r=SKX.d.r;if(SKX.ed>=0&&r[SKX.ed]){var o=r[SKX.ed];if(!SKX.d.bk)v.k=o.k;r[SKX.ed]=v;toast('✓ Putaran '+(SKX.ed+1)+' dikoreksi');SKX.ed=-1;}
 else{r.push(v);toast('✓ Putaran '+r.length+' dicatat',1600);}
 skxPersist();skxClearIn();skxDraw();var i=$('skxA');if(i)i.focus();}
function skxEdit(i){var x=SKX&&SKX.d.r[i];if(!x)return;SKX.ed=i;$('skxA').value=x.a;$('skxB').value=x.b;$('skxK').value=x.k||0;skxDraw();$('skxA').focus();}
async function skxDel(i){var x=SKX&&SKX.d.r[i];if(!x)return;if(!(await confirmBox('Hapus putaran '+(i+1)+' (Merah '+x.a+' – Biru '+x.b+')?','Hapus')))return;
 SKX.d.r.splice(i,1);if(SKX.ed===i){SKX.ed=-1;skxClearIn();}else if(SKX.ed>i)SKX.ed--;skxPersist();skxDraw();toast('Putaran dihapus. Total dihitung ulang.');}
async function skxWipe(){if(!SKX||!SKX.d.r.length)return;if(!(await confirmBox('Hapus SEMUA '+SKX.d.r.length+' putaran di penghitung ini? Hasil resmi yang sudah tersimpan tidak berubah.','Hapus semua')))return;SKX.d.r=[];SKX.ed=-1;skxClearIn();skxPersist();skxDraw();}
function skxClose(){var el=$('skx');if(el)el.remove();document.body.classList.remove('skx-on');if(afterSave&&afterSave.skx)afterSave=null;SKX=null;sktPause();}
/* pemenang mengikuti aturan yang sudah ada: grup = skor lebih besar menang, sama = seri; KO tidak boleh seri */
function skxSummary(){if(!SKX)return;SKX.busy=false;var t=cur();if(!t||t.id!==SKX.t){toast('Turnamen aktif berubah. Tutup penghitung lalu buka lagi.');return;}
 var x=skxFind(t,SKX.id,SKX.ko);if(!x){toast('Partai tidak ditemukan.');return;}
 if(x.a!==SKX.d.a||x.b!==SKX.d.b){toast('Susunan tim partai ini berubah. Tutup penghitung lalu buka lagi.',4500);return;}
 var r=SKX.d.r;if(!r.length){toast('Belum ada putaran yang diisi.');return;}if(SKX.ed>=0){toast('Selesaikan atau batalkan koreksi putaran dulu.');return;}
 var A=skxSum(r,'a'),B=skxSum(r,'b'),df=A-B,ko=!!x.ko,win=A>B?'MERAH — '+pname(t,x.a):B>A?'BIRU — '+pname(t,x.b):'SERI';
 var tie=ko&&A===B;
 dialog('<h3 style="margin:0 0 4px">Ringkasan hasil</h3><p class="mut" style="margin:0 0 10px">'+esc(t.name)+' · '+esc(x.label)+'<br>Meja: <b>'+(x.m.tb?esc(x.m.tb):'—')+'</b></p>'+
  '<div class="skx-sm"><div class="r"><small>TIM MERAH</small><b>'+esc(pname(t,x.a))+'</b>'+(skxPlayers(t,x.a)?'<span>'+esc(skxPlayers(t,x.a))+'</span>':'')+'<i>'+A+'</i></div><div class="b"><small>TIM BIRU</small><b>'+esc(pname(t,x.b))+'</b>'+(skxPlayers(t,x.b)?'<span>'+esc(skxPlayers(t,x.b))+'</span>':'')+'<i>'+B+'</i></div></div>'+
  '<div class="skx-st"><span>Selisih <b>'+Math.abs(df)+'</b></span><span>Putaran <b>'+r.length+'</b></span>'+(SKX.d.bk?'<span>Total balak <b>'+skxSum(r,'k')+'</b></span>':'')+'</div>'+
  (tie?'<div class="warn" style="margin:8px 0">Babak KO tidak boleh seri. Kembali dan koreksi putaran.</div>':'<p style="margin:8px 0;font-weight:800">Pemenang: '+esc(win)+'</p>')+
  (x.m.st!=='pending'?'<p class="mut" style="font-size:12.5px;margin:0 0 8px">Hasil tersimpan sekarang: '+esc(kfScore(x.m))+' — akan diganti.</p>':'')+
  '<div style="display:grid;gap:8px"><button data-y'+(tie?' disabled':'')+'>KONFIRMASI SIMPAN</button><button class="sec" data-k>KEMBALI UNTUK KOREKSI</button><button class="ghost" data-n>BATAL</button></div>',
  function(b,close){b.querySelector('[data-k]').onclick=close;b.querySelector('[data-n]').onclick=function(){close();skxClose();toast('Belum disimpan. Draf putaran tetap ada di HP ini.',3500);};
   var y=b.querySelector('[data-y]');y.onclick=async function(){if(y.disabled||SKX.busy)return;y.disabled=true;SKX.busy=true;
    if((A>SKOR_MAKS||B>SKOR_MAKS)&&!(await confirmBox('Skor akhir '+A+' – '+B+' di atas '+SKOR_MAKS+'. Yakin tidak salah ketik?','Ya, benar'))){y.disabled=false;SKX.busy=false;return;}
    close();skxCommit(x,A,B);};});}
function skxCommit(x,A,B){var t=cur(),d=SKX.d,tok=uid(),id=SKX.id,ko=SKX.ko,key=SKX.key;
 var rd={v:1,id:tok,a:x.a,b:x.b,na:pname(t,x.a),nb:pname(t,x.b),bk:!!d.bk,r:d.r.map(function(y){return d.bk?[y.a,y.b,y.k||0]:[y.a,y.b];}),at:Date.now()};
 var done=function(){var t2=cur(),m=t2&&((t2.matches||[]).find(function(z){return z.id===id;})||findKO(t2,id));
  if(m&&m.rd&&m.rd.id===tok&&m.st==='done'&&+m.sa===A&&+m.sb===B){skxPut(key,null);skxClose();}
  else if(SKX)SKX.busy=false;};
 done.skx=1;afterSave=done;
 saveScore(id,ko||'',{st:'done',sa:A,sb:B,sets:null,w:null,agg:false,rd:rd},null);
 /* saveScore bisa berhenti sebelum memanggil afterSave (mode lihat, konfirmasi KO dibatalkan) */
 setTimeout(function(){if(SKX&&SKX.busy&&afterSave!==done)SKX.busy=false;},50);}
/* tombol di kartu partai (delegasi, tetap jalan setelah render ulang) */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-calc],[data-rdv]');if(!b)return;
 if(b.dataset.rdv){skxRdDialog(b.dataset.rdv);return;}var card=b.closest('.match');if(!card)return;skxOpen(card.dataset.mid,card.dataset.ko||'');});
