/* ---------------- Halaman Audit Log (patch P1b) ---------------- */
var AUDV={all:null,loading:false,f:{q:'',from:'',to:'',u:'',type:'',tid:'',src:''},lim:50,t:null};
var AUD_F={sa:'Skor A',sb:'Skor B',st:'Status',tb:'Meja',live:'Sedang main',calledAt:'Dipanggil',startedAt:'Mulai',at:'Waktu hasil',dur:'Durasi',ref:'Wasit',round:'Babak',no:'No. partai',group:'Grup',zone:'Zona',a:'Pasangan A',b:'Pasangan B',pa:'Pasangan A',pb:'Pasangan B',a0:'Pasangan A',b0:'Pasangan B',w:'Pemenang',name:'Nama',p1:'Pemain 1',p2:'Pemain 2',club:'Klub',seed:'Unggulan',here:'Hadir',hereAt:'Waktu hadir',paid:'Lunas',paidAt:'Waktu bayar',paidAmt:'Jumlah bayar',payM:'Cara bayar',dq:'Diskualifikasi',subs:'Ganti pemain'};
var AUD_ST={pending:'Belum main',done:'Selesai',woa:'WO (A tidak hadir)',wob:'WO (B tidak hadir)',wo2:'WO (keduanya)'};
var AUD_ROLE={admin:'Admin',terkunci:'Mode lihat',tanpa_pin:'Tanpa PIN'};
function audWho(e){var a=e.actor||{},s=a.name||AUD_ROLE[a.role]||a.role||'?';if(a.zone!=null)s+=' · Zona '+(+a.zone+1);s+=' · '+(e.dev===devId()?'HP ini':'HP '+String(e.dev||'?').slice(-4));return s;}
function audTime(ts){var d=new Date(ts),p=function(n){return ('0'+n).slice(-2);};return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());}
function audTour(tid){var t=(db.tours||[]).find(function(x){return x.id===tid;});return t?t.name:(tid?'(turnamen '+tid+')':'');}
function audVal(f,v){if(v===null||v===undefined||v==='')return '—';if(v&&typeof v==='object'&&v._dipotong)return '(data besar, '+Math.round(v.ukuran/1024)+' KB, tidak disalin)';
 if(f==='st')return AUD_ST[v]||v;if(typeof v==='boolean')return v?'Ya':'Tidak';if(/^(at|calledAt|startedAt|hereAt|paidAt|created)$/.test(f)&&typeof v==='number')return audTime(v);if(f==='dur'&&typeof v==='number')return Math.round(v/60000)+' mnt';
 var s=typeof v==='object'?JSON.stringify(v):String(v);return s.length>160?s.slice(0,160)+'…':s;}
async function audLoad(){if(AUDV.loading)return;AUDV.loading=true;try{await AUD.q;var L=await audAll('log'),I=await audAll('imp');
  L.forEach(function(e){e._imp=false;});I.forEach(function(e){e._imp=true;});var all=L.concat(I);
  all.forEach(function(e){var c=(e.changes||[]).map(function(x){var y=x.ctx||{};return [y.A,y.B,y.nama,y.label].join(' ');}).join(' ');e._s=[e.note,AUD_LBL[e.type]||e.type,audWho(e),audTour(e.tid),e.ref,c].join(' ').toLowerCase();});
  all.sort(function(a,b){return (b.at-a.at)||((b.seq||0)-(a.seq||0));});AUDV.all=all;}
 catch(err){AUDV.all=[];AUDV.err=err&&err.message||String(err);}finally{AUDV.loading=false;}}
function audFiltered(){var f=AUDV.f,q=f.q.trim().toLowerCase(),fr=f.from?new Date(f.from+'T00:00:00').getTime():0,to=f.to?new Date(f.to+'T23:59:59.999').getTime():Infinity;
 return (AUDV.all||[]).filter(function(e){if(e.at<fr||e.at>to)return false;if(f.type&&e.type!==f.type)return false;if(f.tid&&e.tid!==f.tid)return false;if(f.src&&(f.src==='imp')!==e._imp)return false;
  if(f.u&&audWho(e)!==f.u)return false;if(q&&e._s.indexOf(q)<0)return false;return true;});}
function vAudit(){var back='<button class="ghost" style="margin-bottom:10px" onclick="DX.go(\'lain\')">← Lainnya</button>';
 if(isLocked())return back+'<div class="card empty"><b>🔒 Riwayat aktivitas hanya untuk admin</b>Masukkan PIN admin untuk membuka halaman ini.<div style="margin-top:12px"><button onclick="DX.lockTap()">Masukkan PIN</button></div></div>';
 var h=back+(pinSet()?'':'<div class="warn" style="margin:0 0 12px">⚠️ PIN admin belum dipasang, jadi siapa pun yang memegang HP ini bisa membuka riwayat. Pasang di Lainnya → Pengaturan → PIN admin.</div>');
 h+='<div class="card"><h2>Riwayat aktivitas</h2><p class="mut" style="margin-top:0">Catatan siapa mengubah apa dan kapan di HP ini, termasuk riwayat dari backup yang dipulihkan. Riwayat tidak terhapus oleh Undo.</p>'+
  '<input id="auQ" placeholder="Cari nama, skor, meja, keterangan…" value="'+esc(AUDV.f.q)+'">'+
  '<div class="grid2" style="margin-top:8px"><div style="min-width:0"><label>Dari tanggal</label><input id="auFrom" type="date" style="width:100%;min-width:0;max-width:100%;box-sizing:border-box" value="'+esc(AUDV.f.from)+'"></div><div style="min-width:0"><label>Sampai tanggal</label><input id="auTo" type="date" style="width:100%;min-width:0;max-width:100%;box-sizing:border-box" value="'+esc(AUDV.f.to)+'"></div></div>'+
  '<div class="grid2"><div><label>Pengguna</label><select id="auU"></select></div><div><label>Jenis aktivitas</label><select id="auT"></select></div></div>'+
  '<div class="grid2"><div><label>Turnamen</label><select id="auTid"></select></div><div><label>Sumber</label><select id="auSrc"><option value="">Semua</option><option value="loc"'+(AUDV.f.src==='loc'?' selected':'')+'>HP ini</option><option value="imp"'+(AUDV.f.src==='imp'?' selected':'')+'>Dari backup</option></select></div></div>'+
  '<div class="row" style="margin-top:10px"><button class="ghost grow" id="auReset">Hapus filter</button><button class="ghost grow" id="auReload">Muat ulang</button></div></div>'+
  '<div class="card"><div class="row"><b class="grow" id="auCount">Memuat…</b></div><div class="list" id="auList"></div><button class="ghost" id="auMore" style="width:100%;margin-top:8px;display:none">Tampilkan lebih banyak</button></div>'+
  '<div class="card"><h2>Kelola riwayat</h2><p class="mut" style="margin-top:0">Pemeriksaan keutuhan mendeteksi catatan yang diubah atau dihapus di HP ini. Ini bukan jaminan riwayat tidak bisa dimanipulasi oleh orang yang menguasai perangkat.</p>'+
  '<div style="display:grid;gap:8px"><button class="sec" id="auVerify">Periksa keutuhan riwayat</button><div class="row"><button class="ghost grow" id="auCsv">Ekspor CSV</button><button class="ghost grow" id="auJson">Ekspor JSON</button></div></div><p class="leg" id="auStat"></p></div>';
 return h;}
function audOpts(sel,list,val,all){var el=$(sel);if(!el)return;el.innerHTML='<option value="">'+all+'</option>'+list.map(function(x){return '<option value="'+esc(x[0])+'"'+(x[0]===val?' selected':'')+'>'+esc(x[1])+'</option>';}).join('');}
function audFillOpts(){var A=AUDV.all||[],us={},ts={},tids={};A.forEach(function(e){us[audWho(e)]=1;ts[e.type]=1;if(e.tid)tids[e.tid]=1;});
 audOpts('auU',Object.keys(us).sort().map(function(x){return [x,x];}),AUDV.f.u,'Semua pengguna');
 audOpts('auT',Object.keys(ts).sort(function(a,b){return (AUD_LBL[a]||a).localeCompare(AUD_LBL[b]||b);}).map(function(x){return [x,AUD_LBL[x]||x];}),AUDV.f.type,'Semua jenis');
 audOpts('auTid',Object.keys(tids).map(function(x){return [x,audTour(x)];}),AUDV.f.tid,'Semua turnamen');}
function audList(){var el=$('auList');if(!el)return;if(!AUDV.all){el.innerHTML='<p class="mut">Memuat riwayat…</p>';return;}
 var L=audFiltered(),show=L.slice(0,AUDV.lim);$('auCount').textContent=L.length+' catatan'+(L.length!==AUDV.all.length?' (dari '+AUDV.all.length+')':'');
 el.innerHTML=show.length?show.map(function(e){return '<div class="it" data-au="'+esc(e.id)+'" style="cursor:pointer;align-items:flex-start"><div class="nm grow" style="min-width:0"><b style="display:block">'+esc(e.note||AUD_LBL[e.type]||e.type)+'</b><span class="mut" style="font-size:12px">'+audTime(e.at)+' · '+esc(audWho(e))+(e.tid?' · '+esc(audTour(e.tid)):'')+(e._imp?' · dari backup':'')+'</span></div><span class="pill">'+esc(AUD_LBL[e.type]||e.type)+'</span></div>';}).join(''):'<p class="mut">'+(AUDV.all.length?'Tidak ada catatan yang cocok dengan filter.':'Belum ada catatan. Riwayat mulai terisi saat data turnamen diubah.')+'</p>';
 var mb=$('auMore');if(mb)mb.style.display=L.length>AUDV.lim?'':'none';
 [].forEach.call(el.querySelectorAll('[data-au]'),function(b){b.onclick=function(){audDetail(b.dataset.au);};});}
function audDetail(id){var e=(AUDV.all||[]).find(function(x){return x.id===id;});if(!e)return;
 var rows=(e.changes||[]).map(function(c){var head='<div style="font-weight:800;margin-top:10px">'+esc(AUD_LBL[c.type]||c.type)+(c.ctx&&(c.ctx.A||c.ctx.B)?' · '+esc((c.ctx.label?c.ctx.label+': ':'')+(c.ctx.A||'?')+' vs '+(c.ctx.B||'?')):(c.ctx&&c.ctx.nama?' · '+esc(c.ctx.nama):c.ref?' · '+esc(c.ref):''))+' <span class="mut">('+(c.op==='add'?'baru':c.op==='del'?'dihapus':'diubah')+')</span></div>';
  var F=c.f||(c.op==='upd'?['nilai']:null),tb='';
  if(F){tb=F.map(function(f){var b=c.f?(c.b||{})[f]:c.b,a=c.f?(c.a||{})[f]:c.a;return '<tr><td>'+esc(AUD_F[f]||f)+'</td><td>'+esc(audVal(f,b))+'</td><td><b>'+esc(audVal(f,a))+'</b></td></tr>';}).join('');}
  else{var v=c.op==='add'?c.a:c.b;tb='<tr><td colspan="3">'+esc(audVal('',v))+'</td></tr>';}
  return head+'<table style="width:100%;font-size:12.5px;border-collapse:collapse"><tr class="mut"><td>Kolom</td><td>Sebelum</td><td>Sesudah</td></tr>'+tb+'</table>';}).join('');
 var more=e.n>(e.changes||[]).length?'<p class="leg">Ringkasan: '+esc(Object.keys(e.sum||{}).map(function(k){return (AUD_LBL[k]||k)+' '+e.sum[k];}).join(', '))+'. Hanya '+(e.changes||[]).length+' dari '+e.n+' perubahan disimpan rinci.</p>':'';
 dialog('<h3 style="margin:0 0 6px">'+esc(AUD_LBL[e.type]||e.type)+'</h3><p style="margin:0 0 6px">'+esc(e.note||'')+'</p><p class="mut" style="margin:0;font-size:12.5px">'+audTime(e.at)+'<br>'+esc(audWho(e))+(e.tid?'<br>Turnamen: '+esc(audTour(e.tid)):'')+'<br>Modul: '+esc(e.module||'-')+(e.ref?' · ID data: '+esc(e.ref):'')+(e._imp?'<br>Dari backup perangkat '+esc(String(e.impFrom||e.dev||'?').slice(-4)):'')+(e.auto?'<br>Perubahan otomatis aplikasi':'')+'</p>'+
  '<div style="max-height:50vh;overflow:auto;margin-top:6px">'+(rows||'<p class="mut">Tidak ada perubahan data (catatan kejadian).</p>')+more+'</div>'+
  '<p class="leg" style="word-break:break-all">No. '+(e.seq||'-')+' · hash '+esc(String(e.h||'').slice(0,16))+'…</p><button style="width:100%;margin-top:8px" data-c>Tutup</button>',function(b,close){b.querySelector('[data-c]').onclick=close;});}
function audCsvCell(v){v=v==null?'':String(v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function audBind(){if(V!=='audit'||isLocked())return;var f=AUDV.f,re=function(){AUDV.lim=50;audList();};
 var q=$('auQ');if(q)q.oninput=function(){clearTimeout(AUDV.t);AUDV.t=setTimeout(function(){f.q=q.value;re();},250);};
 [['auFrom','from'],['auTo','to'],['auU','u'],['auT','type'],['auTid','tid'],['auSrc','src']].forEach(function(x){var el=$(x[0]);if(el)el.onchange=function(){f[x[1]]=el.value;re();};});
 $('auReset').onclick=function(){AUDV.f={q:'',from:'',to:'',u:'',type:'',tid:'',src:''};render();};
 $('auReload').onclick=function(){AUDV.all=null;render();};
 $('auMore').onclick=function(){AUDV.lim+=50;audList();};
 $('auVerify').onclick=async function(){$('auStat').textContent='Memeriksa…';var v=await audVerify();
  var msg=v.ok?'✅ Riwayat utuh: '+v.count+' catatan (no. '+v.from+'–'+v.to+')'+(v.pruned?' · '+v.pruned+' catatan tertua sudah dipangkas sesuai batas penyimpanan':'')+'.':'⚠️ Ditemukan '+v.bad.length+' masalah'+(v.err?': '+v.err:'')+'.';
  $('auStat').textContent=msg;audEvent('verifikasi_riwayat','Periksa keutuhan riwayat: '+(v.ok?'utuh':'ada '+v.bad.length+' masalah'),{module:'audit'});
  if(!v.ok&&v.bad)dialog('<h3 style="margin:0 0 6px">Hasil pemeriksaan</h3><p class="mut" style="margin-top:0">Catatan berikut berubah atau hilang setelah ditulis:</p><div style="max-height:50vh;overflow:auto">'+v.bad.slice(0,100).map(function(x){return '<p style="margin:4px 0">No. '+x.seq+': '+esc(x.why)+'</p>';}).join('')+'</div><button style="width:100%;margin-top:8px" data-c>Tutup</button>',function(b,close){b.querySelector('[data-c]').onclick=close;});};
 $('auCsv').onclick=function(){var L=audFiltered(),H=['waktu','jenis','modul','keterangan','pengguna','perangkat','turnamen','id_data','jumlah_perubahan','sumber','no','hash'];
  var rows=[H.join(',')].concat(L.map(function(e){return [audTime(e.at),AUD_LBL[e.type]||e.type,e.module,e.note,audWho(e),e.dev,audTour(e.tid),e.ref,e.n,e._imp?'backup':'HP ini',e.seq||'',e.h].map(audCsvCell).join(',');}));
  dl(new Blob(['﻿'+rows.join('\n')],{type:'text/csv'}),'riwayat-dominox-'+stamp()+'.csv');audEvent('ekspor_riwayat','Ekspor riwayat CSV · '+L.length+' catatan',{module:'audit'});toast('✓ CSV diunduh');};
 $('auJson').onclick=async function(){var x=await audExport();dl(new Blob([JSON.stringify(x)],{type:'application/json'}),'riwayat-dominox-'+stamp()+'.json');audEvent('ekspor_riwayat','Ekspor riwayat JSON · '+x.entries.length+' catatan',{module:'audit'});toast('✓ JSON diunduh');};
 if(!AUDV.all){audList();audLoad().then(function(){if(V!=='audit')return;audFillOpts();audList();});}else{audFillOpts();audList();}}
