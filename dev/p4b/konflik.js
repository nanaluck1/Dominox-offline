/* ---------------- Konflik skor (patch P4b) ----------------
   Setiap kiriman sinkron membawa "basis" hasil tiap partai (hasil terakhir yang tersinkron di HP pengirim).
   Penerima hanya menerapkan hasil yang benar-benar diubah pengirim. Bila hasil di HP ini juga sudah berubah
   dari basis itu dan nilainya berbeda, keduanya dianggap KONFLIK: nilai HP ini dipertahankan, nilai HP lain
   disimpan, dan admin/operator memilih. Tidak ada hasil yang ditimpa diam-diam.
   Catatan konflik disimpan per HP (localStorage dxo_konf), bukan di data turnamen. */
var KF_RES=['st','sa','sb','w','sets','aggA','aggB','agg','ta','pa','pb'];
function kfRh(m){return h32(JSON.stringify(KF_RES.map(function(f){return m&&m[f]!=null?m[f]:null;})));}
function kfPend(m){return !m||!m.st||m.st==='pending';}
function kfAllKO(K){var a=[];if(!K||!K.rounds)return a;K.rounds.forEach(function(r){r.forEach(function(m){a.push(m);});});if(K.third)a.push(K.third);return a;}
function kfLoad(){try{return JSON.parse(localStorage.getItem('dxo_konf')||'{}')||{};}catch(e){return {};}}
function kfSave(o){try{localStorage.setItem('dxo_konf',JSON.stringify(o));}catch(e){}}
function kfList(t){var o=kfLoad()[t&&t.id]||{};return Object.keys(o).map(function(k){return o[k];});}
function kfAdd(t,key,mine,theirs,src,tag){var o=kfLoad(),T=o[t.id]=o[t.id]||{},isNew=!T[key];var mi={};KF_RES.concat(['at']).forEach(function(f){if(mine[f]!=null)mi[f]=mine[f];});
 T[key]={key:key,id:theirs.id,kind:key.charAt(0),tag:tag||null,mine:mi,mineRh:kfRh(mine),theirs:JSON.parse(JSON.stringify(theirs)),src:src||'HP lain',at:Date.now()};kfSave(o);
 if(isNew){try{audEvent('konflik_skor','Konflik skor terdeteksi: '+kfLabel(t,T[key])+' · HP ini '+kfScore(mine)+' vs '+(src||'HP lain')+' '+kfScore(theirs),{module:'sinkron',tid:t.id,auto:true});}catch(e){}}}
function kfDel(t,key){var o=kfLoad();if(o[t.id]&&o[t.id][key]){delete o[t.id][key];if(!Object.keys(o[t.id]).length)delete o[t.id];kfSave(o);}}
function kfScore(m){if(!m||kfPend(m))return 'kosong';if(m.st==='woa'||m.st==='wob')return 'WO';if(m.st==='wo2')return 'WO ganda';return (m.sa!=null?m.sa:'-')+'–'+(m.sb!=null?m.sb:'-');}
function kfFind(t,c){if(c.kind==='m')return (t.matches||[]).find(function(x){return x.id===c.id;})||null;var K=c.tag==='ko'?t.ko:c.tag==='kop'?t.kop:(t.kos||[])[+String(c.tag).slice(3)];return kfAllKO(K).find(function(x){return x.id===c.id;})||null;}
function kfLabel(t,c){var m=kfFind(t,c)||c.theirs,a=m.a||m.pa||m.a0,b=m.b||m.pb||m.b0;return (c.kind==='m'?'R'+m.round+(m.group?' Grup '+m.group:''):'Bagan KO')+': '+pname(t,a)+' vs '+pname(t,b);}
/* buang catatan yang sudah tidak relevan (hasil lokal sudah sama dengan HP lain, atau sudah diubah lagi di HP ini) */
function kfPrune(t){var o=kfLoad(),T=o[t.id];if(!T)return;var ch=false;Object.keys(T).forEach(function(k){var c=T[k],m=kfFind(t,c);if(!m||kfRh(m)===kfRh(c.theirs)||kfRh(m)!==c.mineRh){delete T[k];ch=true;}});if(ch){if(!Object.keys(T).length)delete o[t.id];kfSave(o);}}
function kfBanner(t){if(!t)return '';kfPrune(t);var n=kfList(t).length;return n?'<div class="warn" data-konf style="cursor:pointer;margin:0 0 12px">⚠️ <b>'+n+' konflik skor</b> antar-HP perlu diputuskan. Ketuk untuk meninjau.</div>':'';}
function kfDialog(){var t=cur();if(!t)return;kfPrune(t);var L=kfList(t);if(!L.length){toast('Tidak ada konflik.');render();return;}
 dialog('<h3 style="margin:0 0 6px">Konflik skor</h3><p class="mut" style="margin:0 0 8px">Skor partai berikut diisi berbeda di dua HP. Pilih nilai yang benar; pilihan dikirim ke HP lain.</p><div style="max-height:60vh;overflow:auto">'+L.map(function(c){var m=kfFind(t,c);return '<div class="card" style="padding:10px;margin:0 0 8px"><b>'+esc(kfLabel(t,c))+'</b>'+
  '<div class="grid2" style="margin-top:8px"><button class="sec" data-pick="mine" data-key="'+esc(c.key)+'">HP ini<br><b style="font-size:18px">'+esc(kfScore(m))+'</b></button><button class="sec" data-pick="theirs" data-key="'+esc(c.key)+'">'+esc(c.src)+'<br><b style="font-size:18px">'+esc(kfScore(c.theirs))+'</b></button></div></div>';}).join('')+'</div><button class="ghost" style="width:100%;margin-top:6px" data-c>Nanti</button>',
  function(b,close){b.querySelector('[data-c]').onclick=close;[].forEach.call(b.querySelectorAll('[data-pick]'),function(x){x.onclick=function(){close();kfResolve(x.dataset.key,x.dataset.pick);};});});}
function kfResolve(key,pick){var t=cur();if(!t)return;var c=(kfLoad()[t.id]||{})[key];if(!c)return;var m=kfFind(t,c);if(!m){kfDel(t,key);render();return;}
 var room=t.sync&&t.sync.room,S=room?sigLoad(room):null;
 if(pick==='theirs'){var th=c.theirs;Object.keys(m).forEach(function(q){delete m[q];});Object.assign(m,th);audSrc('konflik_selesai','Konflik diputuskan: '+kfLabel(t,c)+' · dipakai nilai '+c.src+' '+kfScore(th));}
 else audEvent('konflik_selesai','Konflik diputuskan: '+kfLabel(t,c)+' · dipakai nilai HP ini '+kfScore(m),{module:'sinkron',tid:t.id});
 if(S){if(c.kind==='m')delete S['m:'+c.id];else delete S['K:'+(c.tag==='ko'?'ko':c.tag==='kop'?'kop':'kos:'+String(c.tag).slice(3))];S['r|'+c.id]=kfRh(c.theirs);sigSave(room);}
 kfDel(t,key);save();render();toast('✓ Konflik diputuskan');if(typeof syKick==='function')syKick(200);}
/* basis awal untuk ruang sinkron yang dibuat sebelum patch ini */
function kfInitBase(t){var room=t.sync.room;SY.kfb=SY.kfb||{};if(SY.kfb[room])return;SY.kfb[room]=1;var S=sigLoad(room),ch=false;
 (t.matches||[]).forEach(function(m){if(S['r|'+m.id]===undefined&&S['m:'+m.id]===h32(JSON.stringify(m))){S['r|'+m.id]=kfRh(m);ch=true;}});
 [['K:ko',t.ko],['K:kop',t.kop]].concat((t.kos||[]).map(function(K,z){return ['K:kos:'+z,K];})).forEach(function(p){if(p[1]&&S[p[0]]===h32(JSON.stringify(p[1])))kfAllKO(p[1]).forEach(function(m){if(S['r|'+m.id]===undefined){S['r|'+m.id]=kfRh(m);ch=true;}});});
 if(ch)sigSave(room);}
/* putuskan satu partai kiriman: 'apply' | 'keep' | 'conflict' */
function kfDecide(L,R,base){if(base===undefined)return 'legacy';var rl=kfRh(L),rr=kfRh(R);if(rl===rr)return 'legacy';if(rr===base)return 'keep';if(rl===base)return 'apply';return 'conflict';}
function kfTag(k){return k==='K:ko'?'ko':k==='K:kop'?'kop':'kos'+k.split(':')[2];}
