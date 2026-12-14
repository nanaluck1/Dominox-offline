/* ---------------- Manajemen Operator (patch P3) ----------------
   Operator disimpan PER HP (localStorage dxo_ops), tidak ikut backup, file kiriman, atau sinkron.
   PIN operator disimpan sebagai PBKDF2-SHA256 dengan garam acak. PIN admin utama (dxo_pin) tetap dipakai.
   Izin diperiksa di save(): setiap perubahan data dibandingkan per item (memakai potret Audit Log);
   bila ada perubahan di luar wewenang peran, seluruh perubahan dibatalkan. Ini pembatasan di perangkat,
   bukan keamanan setara server. */
var OPS={cur:null,fail:0,until:0,ITER:60000};
var OP_ROLES={skor:{n:'Operator Skor',d:'Input skor, koreksi skor, panggil dan pindah meja pada meja/grup yang ditugaskan.'},peserta:{n:'Operator Peserta',d:'Tambah dan ubah peserta, check-in, catat pembayaran. Tidak bisa mengubah hasil pertandingan.'},wasit:{n:'Wasit',d:'Melihat penugasan meja dan melaporkan hasil pertandingan di meja yang ditugaskan.'}};
/* jenis perubahan (dari Audit Log) yang boleh per peran */
var OP_ALLOW={skor:{skor_input:1,skor_ubah:1,hasil_batal:1,panggil_meja:1,meja_ubah:1},peserta:{peserta_tambah:1,peserta_ubah:1,checkin:1,pembayaran:1,antrean_ubah:1},wasit:{skor_input:1,panggil_meja:1}};
/* aksi tombol (DX) yang boleh per peran; aksi lain yang dibungkus guard() hanya untuk admin */
var OP_ACT={skor:{callAll:1},peserta:{addPart:1,bulk:1,importFile:1,scan:1,unwait:1,unwaitAll:1},wasit:{}};
function opList(){try{return JSON.parse(localStorage.getItem('dxo_ops')||'[]')||[];}catch(e){return [];}}
function opSave(L){localStorage.setItem('dxo_ops',JSON.stringify(L));}
function opHex(b){return Array.from(new Uint8Array(b)).map(function(x){return ('0'+x.toString(16)).slice(-2);}).join('');}
async function opHash(pin,salt,alg){if(alg!=='sha'){try{if(window.crypto&&crypto.subtle){var k=await crypto.subtle.importKey('raw',new TextEncoder().encode(String(pin)),'PBKDF2',false,['deriveBits']);
  var bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:OPS.ITER},k,256);return {alg:'pbkdf2',h:opHex(bits)};}}catch(e){}}
 return {alg:'sha',h:await pinHash('op|'+salt+'|'+pin)};}
function opSalt(){var a=new Uint8Array(16);crypto.getRandomValues(a);return opHex(a.buffer);}
function opRange(s){var out=[];String(s||'').split(/[,\s]+/).forEach(function(p){var m=p.match(/^(\d+)(?:-(\d+))?$/);if(!m)return;var a=+m[1],b=m[2]?+m[2]:a;for(var i=Math.min(a,b);i<=Math.max(a,b)&&out.length<500;i++)if(out.indexOf(i)<0)out.push(i);});return out.sort(function(a,b){return a-b;});}
function opRangeText(L){if(!L||!L.length)return '';var r=[],s=L[0],p=L[0];for(var i=1;i<=L.length;i++){if(L[i]===p+1){p=L[i];continue;}r.push(s===p?String(s):s+'–'+p);s=p=L[i];}return r.join(', ');}
function opScope(o){if(o.role==='peserta')return 'registrasi, check-in, pembayaran';var a=[];if(o.tables&&o.tables.length)a.push('Meja '+opRangeText(o.tables));if(o.groups&&o.groups.length)a.push('Grup '+o.groups.join(', '));return a.length?a.join(' · '):'Semua meja';}
function isAdmin(){return !pinSet()||(UNLOCKED&&!OPS.cur);}
function opDeny(k){if(!OPS.cur)return false;if((OP_ACT[OPS.cur.role]||{})[k])return false;toast('🚫 '+OP_ROLES[OPS.cur.role].n+' tidak berwenang untuk aksi ini.',3500,true);return true;}
/* periksa perubahan data terhadap wewenang operator; mengembalikan alasan penolakan atau null */
function opCheck(){var o=OPS.cur;if(!o)return null;if(!AUD.prev)return null;var A=AUD.prev,B=audSnap(db),allow=OP_ALLOW[o.role]||{},bad=null;
 var keys={};Object.keys(A).forEach(function(k){keys[k]=1;});Object.keys(B).forEach(function(k){keys[k]=1;});
 Object.keys(keys).some(function(k){if(A[k]===B[k])return false;var c={k:k,op:!(k in A)?'add':!(k in B)?'del':'upd'},x=audChange(c,A,B);if(!x)return false;
  if(!allow[x.type]){bad=(AUD_LBL[x.type]||x.type);return true;}
  var sub=k.slice(k.indexOf('|')+1);if((sub.charAt(0)==='m'||sub.charAt(0)==='k')&&((o.tables&&o.tables.length)||(o.groups&&o.groups.length))){
   var bo=k in A?JSON.parse(A[k]):{},ao=k in B?JSON.parse(B[k]):{},inT=function(m){return m&&m.tb!=null&&o.tables&&o.tables.indexOf(+m.tb)>=0;},inG=function(m){return m&&m.group&&o.groups&&o.groups.indexOf(String(m.group))>=0;};
   if(!(inT(bo)||inT(ao)||inG(bo)||inG(ao))){bad=(AUD_LBL[x.type]||x.type)+' di luar penugasan ('+opScope(o)+')';return true;}}
  return false;});
 return bad;}
function opDenied(why){var m='🚫 Tidak disimpan: '+why+' tidak termasuk wewenang '+OP_ROLES[OPS.cur.role].n+'.';toast(m,5000,true);toast.lockUntil=Date.now()+1500;setTimeout(function(){var y=window.scrollY;render();window.scrollTo(0,y);},50);}
function opBanner(){var o=OPS.cur;if(!o)return '';return '<div class="ldp" style="margin-bottom:12px;padding:8px 12px"><b>👤 '+esc(o.name)+'</b> · '+esc(OP_ROLES[o.role].n)+'<br><span class="mut" style="font-size:12.5px">Tugas: '+esc(opScope(o))+'. Ketuk ikon kunci untuk keluar atau ganti PIN.</span></div>';}
function opLock(){return Date.now()<OPS.until?Math.ceil((OPS.until-Date.now())/1000):0;}
function opFail(){OPS.fail++;try{navigator.vibrate&&navigator.vibrate(200);}catch(e){}if(OPS.fail>=5){OPS.until=Date.now()+30000;OPS.fail=0;toast('PIN salah 5×. Coba lagi dalam 30 detik.',4000);}else toast('PIN salah.');}
function adminLogin(){if(opLock()){toast('Tunggu '+opLock()+' detik.');return;}askPin('🔓 Masukkan PIN admin',async function(v){if(!v)return;if(await pinHash(v)===localStorage.getItem('dxo_pin')){OPS.fail=0;OPS.cur=null;UNLOCKED=true;lockUI();render();toast('🔓 Mode admin');}else opFail();});}
function opLogin(o){if(opLock()){toast('Tunggu '+opLock()+' detik.');return;}askPin('PIN '+esc(o.name),async function(v){if(!v)return;var L=opList(),x=L.find(function(y){return y.id===o.id;});if(!x||!x.active){toast('Operator tidak aktif.');return;}
  var H=await opHash(v,x.salt,x.alg);if(H.h===x.pinH){OPS.fail=0;UNLOCKED=false;OPS.cur=x;x.lastAt=Date.now();opSave(L);lockUI();if(V==='ops'||V==='audit')setView(cur()?'jadwal':'home');else render();audEvent('operator_masuk',x.name+' masuk sebagai '+OP_ROLES[x.role].n,{module:'operator'});toast('👤 Masuk: '+x.name+' · '+OP_ROLES[x.role].n,3500);}else opFail();});}
function opMenu(){var o=OPS.cur;dialog('<h3 style="margin:0 0 6px">'+esc(o.name)+'</h3><p class="mut" style="margin-top:0">'+esc(OP_ROLES[o.role].n)+' · '+esc(opScope(o))+'</p><div style="display:grid;gap:8px"><button data-a="out">🔒 Keluar (kunci)</button><button class="sec" data-a="pin">Ganti PIN saya</button><button class="ghost" data-a="">Batal</button></div>',
 function(b,close){[].forEach.call(b.querySelectorAll('[data-a]'),function(x){x.onclick=function(){close();if(x.dataset.a==='out'){audEvent('operator_keluar',o.name+' keluar',{module:'operator'});OPS.cur=null;lockUI();render();toast('🔒 Terkunci — mode lihat');}else if(x.dataset.a==='pin')opSelfPin();};});});}
function opSelfPin(){var o=OPS.cur;askPin('PIN lama',async function(v){var L=opList(),x=L.find(function(y){return y.id===o.id;});if(!x||(await opHash(v,x.salt,x.alg)).h!==x.pinH){opFail();return;}
 askPin('PIN baru (4–8 angka)',function(a){if(!/^\d{4,8}$/.test(a)){toast('PIN harus 4–8 angka.');return;}askPin('Ulangi PIN baru',async function(b2){if(a!==b2){toast('PIN tidak sama.');return;}var s=opSalt(),H=await opHash(a,s);x.salt=s;x.alg=H.alg;x.pinH=H.h;x.pinAt=Date.now();opSave(L);OPS.cur=x;audEvent('operator_pin','PIN '+x.name+' diganti oleh operator sendiri',{module:'operator'});toast('✓ PIN diganti');});});});}
function vOps(){var back='<button class="ghost" style="margin-bottom:10px" onclick="DX.go(\'lain\')">← Lainnya</button>';
 if(!pinSet())return back+'<div class="card empty"><b>Pasang PIN admin dulu</b>Operator hanya bisa dibuat setelah PIN admin utama dipasang, supaya HP bisa dikunci.<div style="margin-top:12px"><button onclick="DX.pinSetup()">Pasang PIN admin</button></div></div>';
 if(!isAdmin())return back+'<div class="card empty"><b>🔒 Hanya admin utama</b>Pengelolaan operator membutuhkan PIN admin utama.<div style="margin-top:12px"><button onclick="DX.lockTap()">Masuk</button></div></div>';
 var L=opList();
 return back+'<div class="card"><h2>Operator di HP ini</h2><p class="mut" style="margin-top:0">Operator masuk dengan PIN masing-masing tanpa mengetahui PIN admin. Daftar ini hanya tersimpan di HP ini dan tidak ikut backup atau sinkron. Setiap tindakan operator tercatat dengan namanya di Riwayat aktivitas.</p>'+
  (L.length?'<div class="list">'+L.map(function(o){return '<div class="it" style="align-items:flex-start"><div class="nm grow" style="min-width:0"><b>'+esc(o.name)+(o.active?'':' <span class="pill wo">nonaktif</span>')+'</b><span class="mut" style="font-size:12px">'+esc(OP_ROLES[o.role].n)+' · '+esc(opScope(o))+(o.lastAt?' · terakhir masuk '+audTime(o.lastAt).slice(0,16):'')+'</span></div><button class="sm sec" data-ope="'+esc(o.id)+'">Ubah</button></div>';}).join('')+'</div>':'<p class="mut">Belum ada operator.</p>')+
  '<button style="width:100%;margin-top:10px" id="opAdd">+ Tambah operator</button></div>'+
  '<div class="card"><h2>Peran</h2>'+Object.keys(OP_ROLES).map(function(k){return '<p style="margin:6px 0"><b>'+OP_ROLES[k].n+'</b><br><span class="mut">'+OP_ROLES[k].d+'</span></p>';}).join('')+'<p style="margin:6px 0"><b>Admin utama</b><br><span class="mut">Semua fitur, termasuk pengaturan, backup/restore, Riwayat aktivitas, dan pengelolaan operator.</span></p><p style="margin:6px 0"><b>Publik</b><br><span class="mut">Mode lihat saat HP terkunci, atau link klasemen publik. Tidak bisa mengubah data.</span></p><p class="leg">Pembatasan ini berjalan di HP, bukan di server. Orang yang menguasai HP dan paham alat developer browser tetap bisa melewatinya.</p></div>';}
function opForm(o){var isNew=!o;o=o||{name:'',role:'skor',tables:[],groups:[],active:true};
 dialog('<h3 style="margin:0 0 8px">'+(isNew?'Tambah operator':'Ubah operator')+'</h3><label>Nama</label><input id="opN" value="'+esc(o.name)+'" maxlength="40"><label>Peran</label><select id="opR">'+Object.keys(OP_ROLES).map(function(k){return '<option value="'+k+'"'+(o.role===k?' selected':'')+'>'+OP_ROLES[k].n+'</option>';}).join('')+'</select>'+
  '<label>Meja yang ditugaskan</label><input id="opT" placeholder="mis. 1-5, 8 (kosong = semua)" value="'+esc(opRangeText(o.tables))+'"><label>Grup yang ditugaskan</label><input id="opG" placeholder="mis. A, B (kosong = semua)" value="'+esc((o.groups||[]).join(', '))+'">'+
  (isNew?'<label>PIN operator (4–8 angka)</label><input id="opP" type="password" inputmode="numeric" maxlength="8" autocomplete="off">':'<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input id="opA" type="checkbox" style="width:22px;min-height:22px"'+(o.active?' checked':'')+'> Aktif</label>')+
  '<p class="leg">Penugasan meja/grup berlaku untuk Operator Skor dan Wasit.</p><div style="display:grid;gap:8px;margin-top:10px"><button data-s>Simpan</button>'+(isNew?'':'<button class="sec" data-p>Atur ulang PIN</button><button class="ghost" data-h>Lihat riwayat aktivitasnya</button>')+'<button class="ghost" data-c>Batal</button></div>',
  function(b,close){b.querySelector('[data-c]').onclick=close;
   b.querySelector('[data-s]').onclick=async function(){if(!isAdmin()){toast('Hanya admin utama.');return;}var n=$('opN').value.trim();if(!n){toast('Nama wajib diisi.');return;}var L=opList();
    if(L.some(function(x){return x.name.toLowerCase()===n.toLowerCase()&&x.id!==o.id;})){toast('Nama sudah dipakai.');return;}
    var rec={name:n,role:$('opR').value,tables:opRange($('opT').value),groups:$('opG').value.split(/[,\s]+/).map(function(x){return x.trim().toUpperCase();}).filter(Boolean)};
    if(isNew){var p=$('opP').value.trim();if(!/^\d{4,8}$/.test(p)){toast('PIN harus 4–8 angka.');return;}if(await pinHash(p)===localStorage.getItem('dxo_pin')){toast('PIN operator tidak boleh sama dengan PIN admin.');return;}
     var s=opSalt(),H=await opHash(p,s);Object.assign(rec,{id:'op'+uid(),active:true,salt:s,alg:H.alg,pinH:H.h,created:Date.now(),pinAt:Date.now()});L.push(rec);opSave(L);
     audEvent('operator_tambah','Operator ditambah: '+n+' · '+OP_ROLES[rec.role].n+' · '+opScope(rec),{module:'operator'});}
    else{var x=L.find(function(y){return y.id===o.id;});var before=JSON.stringify({role:x.role,tables:x.tables,groups:x.groups,active:x.active,name:x.name});Object.assign(x,rec);x.active=$('opA').checked;x.updated=Date.now();opSave(L);
     audEvent('operator_ubah','Operator diubah: '+x.name+' · '+OP_ROLES[x.role].n+' · '+opScope(x)+(x.active?'':' · NONAKTIF')+' (sebelumnya '+before+')',{module:'operator'});}
    close();render();toast('✓ Operator disimpan');};
   var pb=b.querySelector('[data-p]');if(pb)pb.onclick=function(){close();askPin('PIN baru untuk '+esc(o.name),function(a){if(!/^\d{4,8}$/.test(a)){toast('PIN harus 4–8 angka.');return;}askPin('Ulangi PIN baru',async function(b2){if(a!==b2){toast('PIN tidak sama.');return;}if(!isAdmin())return;var L=opList(),x=L.find(function(y){return y.id===o.id;}),s=opSalt(),H=await opHash(a,s);x.salt=s;x.alg=H.alg;x.pinH=H.h;x.pinAt=Date.now();opSave(L);audEvent('operator_pin','PIN '+x.name+' diatur ulang oleh admin',{module:'operator'});toast('✓ PIN diatur ulang');});});};
   var hb=b.querySelector('[data-h]');if(hb)hb.onclick=function(){close();AUDV.f={q:o.name.toLowerCase(),from:'',to:'',u:'',type:'',tid:'',src:''};AUDV.all=null;setView('audit');};});}
function opBind(){if(V!=='ops')return;var a=$('opAdd');if(a)a.onclick=function(){opForm(null);};[].forEach.call(document.querySelectorAll('[data-ope]'),function(b){b.onclick=function(){opForm(opList().find(function(x){return x.id===b.dataset.ope;}));};});}
