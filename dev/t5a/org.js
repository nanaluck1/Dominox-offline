/* ---------------- Komunitas / multi-organisasi (patch T5a) ----------------
   db.orgs      : daftar komunitas di HP ini {id,name,short,city,contact,created}
   db.orgCur    : komunitas aktif
   db.tourOrg   : peta idTurnamen → idKomunitas (sengaja TIDAK disimpan di objek turnamen,
                  supaya tidak ikut sinkron/file kiriman dan tidak mengubah data turnamen)
   season.orgId : musim/rekap milik komunitas
   Data lama otomatis masuk satu komunitas bawaan. Backup tetap berisi semua komunitas. */
function orgMostCommon(a){var c={},best=null;a.forEach(function(x){c[x]=(c[x]||0)+1;if(!best||c[x]>c[best])best=x;});return best;}
function orgEnsure(){if(!db||!Array.isArray(db.tours))return false;var ch=false;
 if(!Array.isArray(db.orgs)||!db.orgs.length){db.orgs=[{id:'org'+uid(),name:orgMostCommon(db.tours.map(function(t){return String(t.org||'').trim();}).filter(Boolean))||'Komunitas Saya',short:'',city:'',contact:'',created:Date.now()}];ch=true;}
 if(!db.orgs.some(function(o){return o.id===db.orgCur;})){db.orgCur=db.orgs[0].id;ch=true;}
 if(!db.tourOrg||typeof db.tourOrg!=='object'){db.tourOrg={};ch=true;}
 var ids={};db.orgs.forEach(function(o){ids[o.id]=1;});
 db.tours.forEach(function(t){if(!ids[db.tourOrg[t.id]]){db.tourOrg[t.id]=db.orgCur;ch=true;}});
 var tid={};db.tours.forEach(function(t){tid[t.id]=1;});Object.keys(db.tourOrg).forEach(function(k){if(!tid[k]){delete db.tourOrg[k];ch=true;}});
 (db.seasons||[]).forEach(function(s){if(!ids[s.orgId]){s.orgId=db.orgCur;ch=true;}});
 return ch;}
function orgCurObj(){return (db.orgs||[]).find(function(o){return o.id===db.orgCur;})||(db.orgs||[])[0]||{name:'Komunitas'};}
function orgOf(tid){return (db.tourOrg||{})[tid]||db.orgCur;}
function orgTours(){return (db.tours||[]).filter(function(t){return orgOf(t.id)===db.orgCur;});}
function orgSeasons(){return (db.seasons||[]).filter(function(s){return (s.orgId||db.orgCur)===db.orgCur;});}
function orgCard(){var o=orgCurObj(),L=db.orgs||[];
 return '<div class="card"><h2><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/></svg>Komunitas</h2>'+
  '<p style="margin:0 0 4px"><b style="font-size:17px">'+esc(o.name)+'</b>'+(o.short?' <span class="pill">'+esc(o.short)+'</span>':'')+'</p><p class="mut" style="margin:0 0 8px;font-size:13px">'+esc([o.city,o.contact].filter(Boolean).join(' · ')||'Profil belum dilengkapi')+' · '+orgTours().length+' turnamen</p>'+
  '<p class="mut" style="margin:0 0 8px;font-size:12.5px">Setiap komunitas punya daftar turnamen dan rekap musim sendiri. Backup tetap berisi semua komunitas di HP ini.</p>'+
  (L.length>1?'<div class="list">'+L.filter(function(x){return x.id!==o.id;}).map(function(x){var n=db.tours.filter(function(t){return orgOf(t.id)===x.id;}).length;return '<div class="it"><div class="nm grow"><b>'+esc(x.name)+'</b><span class="mut" style="font-size:12px">'+n+' turnamen</span></div><button class="sm sec" data-orgpick="'+esc(x.id)+'">Pakai</button></div>';}).join('')+'</div>':'')+
  '<div class="row" style="margin-top:10px"><button class="sec grow" onclick="DX.orgEdit()">Ubah profil</button><button class="ghost grow" onclick="DX.orgNew()">+ Komunitas baru</button></div></div>';}
function orgForm(o,cb){dialog('<h3 style="margin:0 0 8px">'+(o.id?'Profil komunitas':'Komunitas baru')+'</h3><label>Nama komunitas</label><input id="ogN" maxlength="60" value="'+esc(o.name||'')+'"><label>Singkatan</label><input id="ogS" maxlength="12" value="'+esc(o.short||'')+'" placeholder="mis. PCC"><label>Kota</label><input id="ogC" maxlength="40" value="'+esc(o.city||'')+'"><label>Kontak</label><input id="ogK" maxlength="60" value="'+esc(o.contact||'')+'" placeholder="mis. nomor WA panitia">'+
  '<div style="display:grid;gap:8px;margin-top:12px"><button data-s>Simpan</button>'+(o.id&&(db.orgs||[]).length>1?'<button class="danger" data-del>Hapus komunitas</button>':'')+'<button class="ghost" data-c>Batal</button></div>',
  function(b,close){b.querySelector('[data-c]').onclick=close;b.querySelector('[data-s]').onclick=function(){var n=$('ogN').value.trim();if(!n){toast('Nama wajib diisi.');return;}if((db.orgs||[]).some(function(x){return x.id!==o.id&&x.name.toLowerCase()===n.toLowerCase();})){toast('Nama komunitas sudah ada.');return;}
    cb({name:n,short:$('ogS').value.trim(),city:$('ogC').value.trim(),contact:$('ogK').value.trim()});close();};
   var del=b.querySelector('[data-del]');if(del)del.onclick=async function(){var n=db.tours.filter(function(t){return orgOf(t.id)===o.id;}).length;if(n){toast('Komunitas masih punya '+n+' turnamen. Pindahkan atau hapus turnamennya dulu.',4500);return;}
    close();if(!(await confirmBox('Hapus komunitas "'+o.name+'"?','Hapus')))return;db.orgs=db.orgs.filter(function(x){return x.id!==o.id;});db.seasons=(db.seasons||[]).filter(function(s){return s.orgId!==o.id;});if(db.orgCur===o.id)orgSwitch(db.orgs[0].id,true);audEvent('komunitas','Komunitas dihapus: '+o.name,{module:'komunitas'});save();render();};});}
function orgSwitch(id,quiet){if(!(db.orgs||[]).some(function(o){return o.id===id;}))return;db.orgCur=id;var f=orgTours()[0];db.cur=f?f.id:null;F.sid='all';if(!quiet){audEvent('komunitas','Pindah ke komunitas '+orgCurObj().name,{module:'komunitas'});save();setView('home');toast('Komunitas aktif: '+orgCurObj().name);}}
function orgAdmin(){if(guard())return false;if(typeof OPS!=='undefined'&&OPS.cur){toast('🚫 Hanya admin utama.');return false;}return true;}
function orgBind(){if(V!=='lain')return;[].forEach.call(document.querySelectorAll('[data-orgpick]'),function(b){b.onclick=function(){if(orgAdmin())orgSwitch(b.dataset.orgpick);};});}
