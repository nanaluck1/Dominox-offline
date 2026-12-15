/* ---------------- Arsip & template turnamen (patch T5b) ----------------
   db.tourArch : peta idTurnamen → waktu diarsipkan (per HP, tidak ikut sinkron/file kiriman)
   org.templates : template pengaturan turnamen milik komunitas {id,name,at,from,cfg} */
var TPL_SKIP={id:1,name:1,date:1,venue:1,parts:1,matches:1,ko:1,kop:1,kos:1,wait:1,viol:1,expenses:1,sync:1,zsync:1,created:1,lots:1,lotLog:1,kocok:1,kocokLog:1,pub:1,tmDone:1,skip:1,zg:1,regEnd:1,regEndTime:1,sponsors:1,tableMap:1,tableMapManual:1,ann:1,refs:1,regUrl:1,mapUrl:1};
function isArch(tid){return !!(db.tourArch||{})[tid];}
function orgToursA(){return orgTours().filter(function(t){return !isArch(t.id);});}
function orgToursArch(){return orgTours().filter(function(t){return isArch(t.id);}).sort(function(a,b){return (db.tourArch[b.id]||0)-(db.tourArch[a.id]||0);});}
function tplOf(t){var c={};Object.keys(t).forEach(function(k){if(TPL_SKIP[k])return;var v=t[k];if(v===undefined)return;var s=JSON.stringify(v);if(s&&s.length>200000)return;c[k]=JSON.parse(s);});return c;}
function tourRow(x,arch){var gm=(x.matches||[]).length,dn=(x.matches||[]).filter(isDone).length;
 return '<div class="it"><div class="nm grow"><b>'+esc(x.name)+'</b><span class="mut">'+esc(x.date||'')+(x.venue?' · '+esc(x.venue):'')+' · '+x.parts.length+' pasangan · '+dn+'/'+gm+' selesai'+(arch?' · diarsipkan '+audTime(db.tourArch[x.id]).slice(0,10):'')+'</span></div>'+
  '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'+(x.id===db.cur?'<span class="pill ok">Aktif</span>':'<button class="sm sec" data-pick="'+esc(x.id)+'">Buka</button>')+(arch?'<button class="sm ghost adm" data-unarch="'+esc(x.id)+'">Keluarkan</button>':'<button class="sm ghost adm" data-arch="'+esc(x.id)+'">Arsipkan</button>')+'</div></div>';}
function tourListHTML(){var A=orgToursA(),Z=orgToursArch(),T=(orgCurObj().templates||[]),h='';
 if(!A.length)h+='<div class="empty"><b>Belum ada turnamen aktif</b>Ketuk “+ Turnamen baru” untuk mulai.</div>';else h+='<div class="list">'+A.map(function(x){return tourRow(x,false);}).join('')+'</div>';
 h+='<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px">'+(T.length?'<button class="sec grow adm" onclick="DX.tplNew()">📋 Dari template ('+T.length+')</button>':'')+(cur()?'<button class="ghost grow adm" onclick="DX.tplSave()">Simpan pengaturan sebagai template</button>':'')+'</div>';
 if(Z.length)h+='<details style="margin-top:12px"'+(Z.some(function(x){return x.id===db.cur;})?' open':'')+'><summary style="cursor:pointer;font-weight:800">🗄️ Arsip ('+Z.length+')</summary><div class="list">'+Z.map(function(x){return tourRow(x,true);}).join('')+'</div></details>';
 return h;}
function arsAdmin(){if(guard())return false;if(typeof OPS!=='undefined'&&OPS.cur){toast('🚫 Hanya admin utama.');return false;}return true;}
async function tourArchive(id,on){if(!arsAdmin())return;var t=db.tours.find(function(x){return x.id===id;});if(!t)return;
 if(on&&!(await confirmBox('Arsipkan "'+t.name+'"? Turnamen disembunyikan dari daftar dan menu, tetapi datanya tetap ada dan tetap masuk rekap musim. Bisa dikeluarkan lagi kapan saja.','Arsipkan')))return;
 db.tourArch=db.tourArch||{};if(on)db.tourArch[id]=Date.now();else delete db.tourArch[id];
 if(on&&db.cur===id){var f=orgToursA()[0];db.cur=f?f.id:id;}
 audEvent('arsip',(on?'Turnamen diarsipkan: ':'Turnamen dikeluarkan dari arsip: ')+t.name,{module:'turnamen',tid:id});save();render();toast(on?'🗄️ Diarsipkan':'✓ Dikeluarkan dari arsip');}
function arsBind(){if(V!=='home'&&V!=='lain')return;[].forEach.call(document.querySelectorAll('[data-arch]'),function(b){b.onclick=function(){tourArchive(b.dataset.arch,true);};});[].forEach.call(document.querySelectorAll('[data-unarch]'),function(b){b.onclick=function(){tourArchive(b.dataset.unarch,false);};});}
function tplSave(){if(!arsAdmin())return;var t=cur();if(!t)return;var o=orgCurObj(),c=tplOf(t);
 dialog('<h3 style="margin:0 0 6px">Simpan sebagai template</h3><p class="mut" style="margin-top:0">Menyimpan pengaturan "'+esc(t.name)+'" ('+esc(FMT[t.format]||t.format)+') untuk komunitas '+esc(o.name)+'. Peserta, jadwal, hasil, dan sponsor tidak ikut.</p><label>Nama template</label><input id="tpN" maxlength="50" value="'+esc((FMT[t.format]||'Turnamen')+(t.groups&&t.format!=='ko'?' '+t.groups+' grup':''))+'"><div class="row" style="margin-top:10px"><button class="ghost grow" data-c>Batal</button><button class="grow" data-s>Simpan</button></div>',
 function(b,close){b.querySelector('[data-c]').onclick=close;b.querySelector('[data-s]').onclick=function(){var n=$('tpN').value.trim();if(!n){toast('Nama wajib diisi.');return;}o.templates=o.templates||[];var ex=o.templates.find(function(x){return x.name.toLowerCase()===n.toLowerCase();});
  if(ex){ex.cfg=c;ex.at=Date.now();ex.from=t.name;}else o.templates.push({id:'tp'+uid(),name:n,at:Date.now(),from:t.name,cfg:c});close();audEvent('template','Template disimpan: '+n+' (dari '+t.name+')',{module:'turnamen',tid:t.id});save();render();toast('✓ Template disimpan');};});}
function tplNew(){if(!arsAdmin())return;var o=orgCurObj(),T=o.templates||[];if(!T.length){toast('Belum ada template.');return;}
 dialog('<h3 style="margin:0 0 6px">Turnamen dari template</h3><label>Template</label><select id="tpS">'+T.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name)+' · '+esc(FMT[x.cfg.format]||x.cfg.format||'')+'</option>';}).join('')+'</select><p class="leg" id="tpInfo"></p><label>Nama turnamen</label><input id="tpT" maxlength="80" placeholder="mis. Domino Cup RW 05 — Januari"><label>Tanggal</label><input id="tpD" type="date"><label>Tempat</label><input id="tpV" maxlength="80">'+
  '<div style="display:grid;gap:8px;margin-top:10px"><button data-s>Buat turnamen</button><button class="danger" data-del>Hapus template ini</button><button class="ghost" data-c>Batal</button></div>',
  function(b,close){var sel=$('tpS'),info=function(){var x=T.find(function(y){return y.id===sel.value;});$('tpInfo').textContent=x?'Dari "'+(x.from||'-')+'", disimpan '+audTime(x.at).slice(0,10)+(x.cfg.groups?' · '+x.cfg.groups+' grup':'')+(x.cfg.tables?' · '+x.cfg.tables+' meja':''):'';};sel.onchange=info;info();
   b.querySelector('[data-c]').onclick=close;
   b.querySelector('[data-del]').onclick=async function(){var x=T.find(function(y){return y.id===sel.value;});if(!x)return;close();if(!(await confirmBox('Hapus template "'+x.name+'"?','Hapus')))return;o.templates=T.filter(function(y){return y.id!==x.id;});audEvent('template','Template dihapus: '+x.name,{module:'turnamen'});save();render();};
   b.querySelector('[data-s]').onclick=function(){var x=T.find(function(y){return y.id===sel.value;}),n=$('tpT').value.trim();if(!x)return;if(!n){toast('Nama turnamen wajib diisi.');return;}
    var t=Object.assign(JSON.parse(JSON.stringify(x.cfg)),{id:uid(),name:n,date:$('tpD').value||'',venue:$('tpV').value.trim(),parts:[],matches:[],ko:null,created:Date.now()});delete t.kop;delete t.kos;
    db.tours.unshift(t);db.cur=t.id;close();audEvent('template','Turnamen dibuat dari template '+x.name+': '+n,{module:'turnamen',tid:t.id});save();setView('home');toast('✓ Turnamen dibuat dari template');};});}
