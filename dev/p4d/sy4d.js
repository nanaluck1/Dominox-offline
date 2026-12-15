/* ---------------- Status & riwayat sinkron, data peserta (patch P4d) ----------------
   - Nama HP (dxo_devname) ikut terkirim agar HP lain bisa menampilkan nama, bukan kode.
   - Setiap kiriman membawa "sidik" hasil pertandingan; HP yang tidak sedang mengubah data
     membandingkan sidiknya dengan HP lain untuk memperingatkan bila data berbeda.
   - Riwayat sinkron (dxo_syhist, 60 terakhir) dan daftar HP lain (dxo_peers) disimpan per HP.
   - Data peserta digabung per peserta dengan basis (rp|id), sehingga check-in/bayar di dua HP
     bersamaan tidak saling menghapus. */
function devName(){try{return localStorage.getItem('dxo_devname')||'';}catch(e){return '';}}
function syPeers(){try{return JSON.parse(localStorage.getItem('dxo_peers')||'{}')||{};}catch(e){return {};}}
function syPeerSet(room,dev,pl){if(!dev||dev===devId())return;var P=syPeers(),k=room+'|'+dev,o=P[k]||{};o.room=room;o.dev=dev;o.at=Date.now();if(pl.dn)o.dn=pl.dn;if(pl.dg)o.dg=pl.dg;if(pl.fz!=null)o.fz=pl.fz;P[k]=o;try{localStorage.setItem('dxo_peers',JSON.stringify(P));}catch(e){}}
function devLabel(dev){if(dev===devId())return (devName()||'HP ini')+' (HP ini)';var P=syPeers();for(var k in P)if(P[k].dev===dev&&P[k].dn)return P[k].dn;return 'HP '+String(dev||'?').slice(-4);}
function syHist(){try{return JSON.parse(localStorage.getItem('dxo_syhist')||'[]')||[];}catch(e){return [];}}
function syHistAdd(e){var L=syHist();e.at=Date.now();L.unshift(e);if(L.length>60)L.length=60;try{localStorage.setItem('dxo_syhist',JSON.stringify(L));}catch(x){}}
/* sidik hasil: semua partai grup & KO beserta hasilnya */
function syDigest(t){var a=[],n=0;(t.matches||[]).forEach(function(m){a.push(m.id+':'+kfRh(m));if(!kfPend(m))n++;});[t.ko,t.kop].concat(t.kos||[]).forEach(function(K){kfAllKO(K).forEach(function(m){a.push(m.id+':'+kfRh(m));if(!kfPend(m))n++;});});
 a.sort();return {h:h32(a.join('|')+'#'+(t.parts||[]).length),n:n,p:(t.parts||[]).length,at:Date.now()};}
/* HP lain di ruang yang sama yang datanya berbeda (hanya dibandingkan bila HP ini tidak punya perubahan tertunda) */
function syDiffPeers(t){if(!syOn(t))return [];var room=t.sync.room,P=syPeers(),out=[],pend=0;try{pend=Object.keys(syDiff(t).ch).length;}catch(e){}if(pend)return [];
 var mine=syDigest(t),lp=(SY.lastPush||{})[room]||0;Object.keys(P).forEach(function(k){var o=P[k];if(o.room!==room||!o.dg)return;if(Date.now()-o.at>30*60000)return;if(o.dg.at<lp)return;if(o.dg.h!==mine.h)out.push({dev:o.dev,name:o.dn||('HP '+o.dev.slice(-4)),theirs:o.dg,mine:mine});});return out;}
/* penggabungan satu peserta yang diubah di dua HP: check-in & bayar memakai waktu terbaru, lainnya data HP ini */
function pMerge(L,R){var M=JSON.parse(JSON.stringify(L));if((R.hereAt||0)>(L.hereAt||0)){M.here=R.here;M.hereAt=R.hereAt;}
 if((R.paidAt||0)>(L.paidAt||0))['paid','payM','paidAt','paidAmt','fee','payNote'].forEach(function(k){if(R[k]===undefined)delete M[k];else M[k]=R[k];});
 if(R.dq)M.dq=true;if((R.subs||[]).length>(L.subs||[]).length){M.subs=R.subs;M.p1=R.p1;M.p2=R.p2;}return M;}
function pApply(t,pl,S){var Lp=t.parts||[],Lm={},out=[],seen={},pb=pl.pb,chg=0;Lp.forEach(function(p){Lm[p.id]=p;});
 pl.p.forEach(function(R){seen[R.id]=1;var L=Lm[R.id],hr=h32(JSON.stringify(R)),base=pb[R.id];
  if(!L){var kn=S['rp|'+R.id]!==undefined?S['rp|'+R.id]:S['rd|'+R.id];if(kn!==undefined&&base!==undefined&&hr===base){return;}out.push(R);S['rp|'+R.id]=hr;chg++;return;}
  var hl=h32(JSON.stringify(L));if(hl===hr){out.push(L);S['rp|'+R.id]=hr;return;}
  if(base!==undefined&&hr===base){out.push(L);return;}
  if(base!==undefined&&hl===base){out.push(R);S['rp|'+R.id]=hr;chg++;return;}
  out.push(pMerge(L,R));S['rp|'+R.id]=hr;chg++;});
 Lp.forEach(function(L){if(seen[L.id])return;var b=pb[L.id];if(b!==undefined&&h32(JSON.stringify(L))===b){S['rd|'+L.id]=b;delete S['rp|'+L.id];chg++;return;}out.push(L);});
 t.parts=out;return chg;}
function syStatCard(){var t=cur(),sz=0;try{sz=(localStorage.getItem(KEY)||'').length;}catch(e){}var sv=+localStorage.getItem('dxo_savedat')||0,bk=+localStorage.getItem(BKEY)||0,gd=0;try{gd=+gdCfg('last')||0;}catch(e){}
 var h='<div class="card"><h2><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>Status HP & Sinkron</h2>'+
  '<div class="row" style="align-items:center"><div class="grow"><b>'+esc(devName()||'HP ini (belum diberi nama)')+'</b><br><span class="mut" style="font-size:12px">Kode perangkat …'+esc(devId().slice(-4))+'</span></div><button class="sm sec" id="devNameBtn">Ubah nama</button></div>'+
  '<p style="margin:10px 0 0;font-size:13.5px">💾 Terakhir tersimpan di HP: <b>'+(sv?audTime(sv).slice(0,16):'—')+'</b><br>📦 Ukuran data: '+Math.round(sz/1024)+' KB'+(sz>3.5*1024*1024?' <b style="color:#a11b24">(hampir penuh, segera backup)</b>':'')+'<br>🗂️ Backup file terakhir: '+(bk?audTime(bk).slice(0,16):'belum pernah')+(gd?'<br>☁️ Google Drive terakhir: '+audTime(gd).slice(0,16):'')+'</p>';
 var T=(db.tours||[]).filter(function(x){return x.sync&&x.sync.room;});
 T.forEach(function(x){var on=syOn(x),p=0;try{p=on?Object.keys(syDiff(x).ch).length:0;}catch(e){}var room=x.sync.room,P=syPeers(),peers=Object.keys(P).map(function(k){return P[k];}).filter(function(o){return o.room===room;}).sort(function(a,b){return b.at-a.at;}),dif=syDiffPeers(x),dd={};dif.forEach(function(d){dd[d.dev]=d;});
  h+='<div style="border-top:1px dashed var(--ln2);margin-top:12px;padding-top:10px"><b>'+esc(x.name)+'</b> <span class="mut" style="font-size:12px">kode '+esc(room)+'</span><br><span style="font-size:13px">'+(on?(p?'⏳ '+p+' perubahan belum terkirim':'✅ Semua perubahan sudah terkirim')+(SY.lastOk?' · sinkron terakhir '+audTime(SY.lastOk).slice(11,16):''):'⏸️ Sinkron dimatikan di HP ini')+'</span>'+
   (peers.length?'<div class="list" style="margin-top:6px">'+peers.map(function(o){var d=dd[o.dev],same=o.dg&&!d&&on&&!p;return '<div class="it" style="padding:6px 0"><div class="nm grow"><b>'+esc(o.dn||('HP '+o.dev.slice(-4)))+'</b><span class="mut" style="font-size:12px">terlihat '+audTime(o.at).slice(0,16)+(o.dg?' · '+o.dg.n+' hasil':'')+'</span></div>'+(d?'<span class="pill wo">BEDA</span>':same?'<span class="pill ok">SAMA</span>':'<span class="pill">—</span>')+'</div>';}).join('')+'</div>':'<p class="mut" style="margin:4px 0 0;font-size:12.5px">Belum ada HP lain yang terlihat.</p>')+
   (dif.length?'<div class="warn" style="margin-top:6px;font-size:12.5px">⚠ Data HP ini ('+dif[0].mine.n+' hasil) berbeda dengan '+esc(dif.map(function(d){return d.name+' ('+d.theirs.n+' hasil)';}).join(', '))+'. Periksa konflik skor, atau minta HP tersebut menekan "Sinkron sekarang".</div>':'')+'</div>';});
 var H=syHist().slice(0,15);h+='<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:800">Riwayat sinkron ('+syHist().length+')</summary>'+(H.length?'<div class="list">'+H.map(function(e){return '<div class="it" style="padding:6px 0"><div class="nm grow"><span>'+(e.dir==='out'?'⬆️ Kirim ':'⬇️ Terima ')+e.n+' item'+(e.dir==='in'?' dari <b>'+esc(e.dn||('HP '+String(e.dev||'?').slice(-4)))+'</b>':'')+(e.kf?' · ⚠ '+e.kf+' konflik':'')+'</span><span class="mut" style="font-size:12px">'+audTime(e.at)+' · '+esc(e.tn||'')+'</span></div></div>';}).join('')+'</div>':'<p class="mut">Belum ada.</p>')+'</details></div>';
 return h;}
function syStatBind(){var b=$('devNameBtn');if(b)b.onclick=function(){if(typeof OPS!=='undefined'&&OPS.cur){toast('🚫 Hanya admin utama.');return;}dialog('<h3 style="margin:0 0 8px">Nama HP ini</h3><p class="mut" style="margin-top:0">Ditampilkan di HP lain saat sinkron dan di Riwayat aktivitas. Contoh: HP Zona 1, Meja Skor Utama.</p><input id="dnIn" maxlength="30" value="'+esc(devName())+'"><div class="row" style="margin-top:10px"><button class="ghost grow" data-c>Batal</button><button class="grow" data-s>Simpan</button></div>',
 function(x,close){x.querySelector('[data-c]').onclick=close;x.querySelector('[data-s]').onclick=function(){var v=$('dnIn').value.trim().slice(0,30);try{localStorage.setItem('dxo_devname',v);}catch(e){}close();audEvent('nama_hp','Nama HP diubah menjadi '+(v||'(kosong)'),{module:'sinkron'});render();toast('✓ Nama HP disimpan');};});};}
/* peserta: basis awal untuk ruang lama */
function syPBase(t){var room=t.sync.room;SY.kfp=SY.kfp||{};if(SY.kfp[room])return;SY.kfp[room]=1;var S=sigLoad(room);if(S['P']===h32(JSON.stringify(t.parts||[]))){var ch=false;(t.parts||[]).forEach(function(p){if(S['rp|'+p.id]===undefined){S['rp|'+p.id]=h32(JSON.stringify(p));ch=true;}});if(ch)sigSave(room);}}
