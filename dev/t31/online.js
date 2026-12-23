/* ================= T31: login Google sebagai pintu utama, status online terlihat ================= */
/* PIN & daftar operator per HP (sebelum 2.59) tidak dipakai lagi */
(function(){try{if(localStorage.getItem('dxo_pin')||localStorage.getItem('dxo_ops'))localStorage.setItem('dxo_panitia','1');localStorage.removeItem('dxo_pin');localStorage.removeItem('dxo_ops');}catch(e){}})();
/* keadaan sinkron turnamen yang dibuka: k = ok | wait | warn | off */
function onState(){var t=cur(),s=gSess(),on=navigator.onLine;
 if(!t)return !s?{k:'warn',b:'BELUM LOGIN'}:on?{k:'ok',b:'ONLINE'}:{k:'off',b:'TANPA SINYAL'};
 var g=gOf(t);
 if(g&&!g.role)return s?{k:'warn',b:'TIDAK TERDAFTAR',m:'Akun <b>'+esc(s.email)+'</b> belum terdaftar di turnamen ini, jadi hanya bisa melihat data yang sudah ada di HP ini.',a:'req',l:'Ajukan akses'}:{k:'warn',b:'PERLU LOGIN',m:'Turnamen ini terkunci sampai Anda masuk dengan akun Google yang terdaftar.',a:'in',l:'Masuk dengan Google'};
 if(syOn(t)){var n=0;try{n=Object.keys(syDiff(t).ch).length;}catch(e){}
  if(!on||SY.err==='offline')return {k:'off',b:n?'MENUNGGU SINYAL':'TANPA SINYAL'};
  if(SY.err)return {k:'warn',b:'GAGAL SINKRON',m:'Data belum terkirim: '+esc(SY.err)+'. Data tetap tersimpan di HP dan dicoba lagi otomatis.',a:'now',l:'Coba sekarang'};
  return n||!SY.lastOk?{k:'wait',b:'MENGIRIM…'}:{k:'ok',b:'TERSINKRON'};}
 if(t.sync)return {k:'warn',b:'SINKRON MATI',m:'Sinkron dimatikan untuk turnamen ini di HP ini. Perubahan tidak terkirim ke HP lain.',a:'on',l:'Nyalakan'};
 if(!s)return {k:'warn',b:'BELUM LOGIN',m:'Turnamen ini hanya tersimpan di HP ini. Masuk dengan Google supaya tersimpan online dan bisa dibuka di HP lain.',a:'in',l:'Masuk dengan Google'};
 if(!on)return {k:'off',b:'TANPA SINYAL'};
 if(AC.busy)return {k:'wait',b:'MENGUNGGAH…'};
 return {k:'warn',b:'BELUM ONLINE',m:AC.err?'Turnamen ini gagal diunggah: '+esc(AC.err):acDone(t)?'Turnamen ini sudah selesai, jadi tidak diunggah otomatis.':'Turnamen ini belum tersimpan online.',a:'up',l:'Unggah sekarang'};}
function onBadge(){var el=document.getElementById('onPill');if(!el)return;var o=onState();if(el.textContent!==o.b)el.textContent=o.b;el.className='tb-off on-'+o.k;var d=document.getElementById('onMsg');if(d&&d.dataset.b!==o.b)d.outerHTML=onBanner();}
function onBanner(){var o=onState();return o.m?'<div class="warn" id="onMsg" data-b="'+o.b+'">☁️ '+o.m+'<div style="margin-top:8px"><button class="sm" onclick="DX.onAct(\''+o.a+'\')">'+o.l+'</button></div></div>':'<div id="onMsg" data-b="'+o.b+'"></div>';}
/* data turnamen ini sudah aman di server? (peringatan backup tidak diperlukan) */
function onSafe(t){return !!(t&&gSess()&&syOn(t)&&onState().k==='ok');}
DX.onAct=function(a){var t=cur();if(a==='in')gLogin();else if(a==='req'){if(t&&t.sync)panCheck(t.sync.room);}else if(a==='now')DX.syNow();else if(a==='on')DX.syToggle();else if(a==='up')DX.onUp();};
DX.onUp=async function(){var t=cur();if(!t||t.sync)return;if(!navigator.onLine){toast('Tidak ada sinyal.');return;}if(!gSess()){gLogin();return;}toast('Mengunggah…');
 try{if(AC.busy)await AC.busy;var r=(AC.list||[]).find(function(x){return x.tid===t.id;});if(r&&!cur().sync)await acFetch(r);else await syCreate(cur());AC.err='';toast('✓ Tersimpan online');render();syKick(200);}catch(e){AC.err=e.message||String(e);toast('⚠ '+AC.err,5000);render();}};
/* pemilik turnamen langsung menjadi Super Admin: kode gabung saja tidak cukup untuk mengubah data */
async function acClaim(room){var r=await rpc('dxo_room_claim',{p_room:room,p_admin:localStorage.getItem('dxo_adm_'+room)||''});if(r&&r.owned){r.at=Date.now();gInfoSet(room,r);}return r;}
DX.manT=function(o){F.man=o;};
/* status turnamen yang dibuka, di kartu Sinkron online */
function onCardStat(){var t=cur();if(!t)return AC.err?'<p style="color:#c0392b;margin:0 0 8px">⚠ '+esc(AC.err)+'</p>':'';return syOn(t)&&!onState().m?'<div class="ldp" data-systat style="margin-bottom:10px">'+syStatHTML(t)+'</div>':onBanner();}
