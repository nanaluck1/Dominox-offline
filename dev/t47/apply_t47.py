# T47: format 2 set = satu kartu berisi Set 1 & Set 2, boleh disimpan satu set dulu (di atas T46)
# pakai: python3 apply_t47.py <index-t46> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# daftar skor: satu kartu per pertemuan
R("h+=list.map(function(m){return matchCard(t,m,","""var seen={};
 h+=list.map(function(m){var pr=setPair(t,m);if(pr){if(seen[pr[0].id])return '';seen[pr[0].id]=1;
   if(F.st==='done'&&!(isDone(pr[0])&&isDone(pr[1])))return '';
   return pairCard(t,pr,'R'+m.round+(roundTime(t,m.round)?' 🕒'+roundTime(t,m.round):'')+' · #'+pr[0].no+'–'+pr[1].no+(isG(t)?' · '+esc(gLabel(t,m.group)):''));}
  return matchCard(t,m,""")
# dialog "Isi skor" dari tab Meja
R("var mm=Object.assign({},x.m);mm._res=null;\n dialog('<h3 style=\"margin:0 0 8px\">Meja '+x.m.tb+'</h3>'+matchCard(t,mm,x.label,x.a,x.b,!!ko).replace('data-mid=\"',(ko?'data-ko=\"'+ko+'\" ':'')+'data-mid=\"')+",
  "var mm=Object.assign({},x.m);mm._res=null;var pr=!ko&&setPair(t,x.m);\n dialog('<h3 style=\"margin:0 0 8px\">Meja '+x.m.tb+'</h3>'+(pr?pairCard(t,pr,esc(x.label.replace(/ · Set \\d/,''))):matchCard(t,mm,x.label,x.a,x.b,!!ko).replace('data-mid=\"',(ko?'data-ko=\"'+ko+'\" ':'')+'data-mid=\"'))+")
# tombol "lihat partai" tetap menemukan kartu gabungan
R("""var el=document.querySelector('[data-mid="'+id+'"]');""","""var el=document.querySelector('[data-mid="'+id+'"]')||document.querySelector('[data-also="'+id+'"]');""")
R("var sb=card.querySelector('[data-save]');if(!sb)return;","var sb=card.querySelector('[data-save]');if(!sb)return;\n  if(card.dataset.pair){bindPair(card);return;}")
R("function matchCard(t,m,label,a,b,ko){","""/* format 2 set: dua partai (Set 1, Set 2) ditampilkan sebagai satu kartu; datanya tetap terpisah */
function setPair(t,m){if(!m.set||m.stage!=='group')return null;var o=(t.matches||[]).find(function(q){return q.set===3-m.set&&q.stage==='group'&&q.group===m.group&&q.round===m.round&&q.a===m.a&&q.b===m.b;});return o?(m.set===1?[m,o]:[o,m]):null;}
function pairCard(t,pr,label){var cr=pr.find(function(m){return !isDone(m);})||pr[0],other=pr[0]===cr?pr[1]:pr[0],all=isDone(pr[0])&&isDone(pr[1]),live=pr.find(function(m){return m.live&&!isDone(m);}),a=cr.a,b=cr.b;
 var woT=function(m){return m.st==='wo2'?'WO ganda':m.st==='woa'?'WO: '+pname(t,m.a):m.st==='wob'?'WO: '+pname(t,m.b):'';};
 var pill=live?'<span class="pill gold">🎯 Meja '+live.tb+' · Set '+live.set+'</span>':all?'<span class="pill ok">Selesai</span>':isDone(pr[0])?'<span class="pill ok">Set 1 selesai</span>':'<span class="pill">Belum</span>';
 var row=function(m){var i=m.set,c=m===cr,w=woT(m);return '<div class="sgr"><span>Set '+i+'</span>'+['a','b'].map(function(k){var v=m.st==='done'?m['s'+k]:null;return '<input inputmode="numeric" pattern="[0-9]*" data-k="'+i+k+'"'+(c?' data-s'+k:'')+' value="'+(v==null?'':esc(v))+'" placeholder="'+(w?'WO':'0')+'" aria-label="Set '+i+' '+esc(pname(t,m[k]))+'">';}).join('')+'</div>'+(w?'<div class="leg">'+esc(w)+' tidak hadir</div>':'')+skxCardLine(t,m,m.a,m.b)+dnCardLine(t,m,m.a,m.b);};
 return '<div class="match'+(all?' done':'')+(live?' live':'')+'" data-pair="'+esc(pr[0].id+'|'+pr[1].id)+'" data-mid="'+esc(cr.id)+'" data-also="'+esc(other.id)+'"><div class="hd"><span>'+label+'</span><span>'+pill+'</span></div>'+
  '<div class="sg"><div class="sgh"><span></span><b class="tmR">'+skxTeam(t,a,'r')+'</b><b class="tmB">'+skxTeam(t,b,'b')+'</b></div>'+row(pr[0])+row(pr[1])+'</div>'+
  '<button class="sec" data-calc style="width:100%;margin-top:10px;min-height:46px">🧮 Penghitung skor · Set '+cr.set+' · timer</button><div class="act"><button class="grow" data-save>Simpan</button><button class="sec ic" data-ocr title="Baca skor Set '+cr.set+' dari foto" aria-label="Baca skor dari foto"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button><button class="ghost" data-wo>WO</button>'+(isDone(pr[0])||isDone(pr[1])?'<button class="ghost" data-clear>Kosongkan</button>':'')+'</div></div>';}
/* simpan beberapa set: yang sedang di meja paling akhir, supaya meja baru dilepas setelah semuanya tercatat */
function saveSets(list,card){var f=afterSave;afterSave=null;var T=cur().matches;
 var lv=function(o){var m=T.find(function(z){return z.id===o.id;});return m&&m.live?1:0;};
 list.sort(function(a,b){return lv(a)-lv(b);}).forEach(function(o){saveScore(o.id,'',o.patch,card);});if(f)f();}
function pairMatches(card){var t=cur();return card.dataset.pair.split('|').map(function(id){return (t.matches||[]).find(function(z){return z.id===id;});});}
function bindPair(card){var sb=card.querySelector('[data-save]');
 sb.onclick=async function(){var pr=pairMatches(card),list=[],big=false;if(!pr[0]||!pr[1])return;
  for(var i=0;i<2;i++){var m=pr[i],a=card.querySelector('[data-k="'+(i+1)+'a"]').value.trim(),b=card.querySelector('[data-k="'+(i+1)+'b"]').value.trim();
   if(a===''&&b===''){if(m.st==='done'){toast('Untuk menghapus skor Set '+(i+1)+', pakai tombol Kosongkan.',4000);return;}continue;}
   if(!/^\\d+$/.test(a)||!/^\\d+$/.test(b)){toast(a===''||b===''?'Isi kedua skor Set '+(i+1)+'.':'Skor harus angka bulat, tanpa minus atau koma.',4000);return;}
   if(m.st==='done'&&+a===m.sa&&+b===m.sb)continue;
   if(+a>SKOR_MAKS||+b>SKOR_MAKS)big=true;
   list.push({id:m.id,set:i+1,patch:{st:'done',sa:+a,sb:+b,sets:null,w:null,agg:false}});}
  if(!list.length){toast('Belum ada skor baru yang diisi.');return;}
  if(!isDone(pr[0])&&list[0].set!==1){toast('Isi Set 1 dulu.');return;}
  if(big&&!(await confirmBox('Ada skor di atas '+SKOR_MAKS+'. Yakin tidak salah ketik?','Ya, benar')))return;
  saveSets(list,card);};
 card.querySelector('[data-wo]').onclick=function(){pairWo(card);};
 var oc=card.querySelector('[data-ocr]');if(oc)oc.onclick=function(){ocrPick(card);};
 var cl=card.querySelector('[data-clear]');if(cl)cl.onclick=function(){var pr=pairMatches(card),d=pr.filter(isDone);
  var go=function(L){saveSets(L.map(function(m){return {id:m.id,patch:{st:'pending',sa:null,sb:null,sets:null,w:null,agg:false,aggA:null,aggB:null}};}),card);};
  if(d.length<2){go(d);return;}
  dialog('<h3 style="margin:0 0 10px">Kosongkan hasil</h3><div style="display:grid;gap:8px"><button class="sec" data-x="0">Set 1 saja</button><button class="sec" data-x="1">Set 2 saja</button><button class="danger" data-x="2">Kedua set</button><button class="ghost" data-x="">Batal</button></div>',function(box,close){
   [].forEach.call(box.querySelectorAll('[data-x]'),function(btn){btn.onclick=function(){close();var v=btn.dataset.x;if(v!=='')go(v==='2'?d:[d[+v]]);};});});};
 [].forEach.call(card.querySelectorAll('input'),function(inp){inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();sb.click();}});});}
function pairWo(card){if(guard())return;var t=cur(),pr=pairMatches(card),nA=pname(t,pr[0].a),nB=pname(t,pr[0].b);
 var opt=[];if(!isDone(pr[0]))opt.push(['2','Kedua set']);opt.push(['0','Set 1 saja']);if(isDone(pr[0]))opt.push(['1','Set 2 saja'],['2','Kedua set']);
 dialog('<h3 style="margin:0 0 10px">Walkover (WO)</h3><label>Berlaku untuk</label><select data-sc>'+opt.map(function(o){return '<option value="'+o[0]+'"'+(isDone(pr[0])&&o[0]==='1'?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select><p class="mut">Pilih pasangan yang <b>tidak hadir</b>. Skor WO tidak dihitung ke SM/SK.</p><div style="display:grid;gap:8px"><button class="sec" data-w="woa">'+esc(nA)+' tidak hadir</button><button class="sec" data-w="wob">'+esc(nB)+' tidak hadir</button><button class="danger" data-w="wo2">Keduanya tidak hadir (sama-sama kalah)</button><button class="ghost" data-viol>Catat pelanggaran…</button><button class="ghost" data-w="">Batal</button></div>',function(box,close){
  box.querySelector('[data-viol]').onclick=function(){close();violDialog([pr[0].a,pr[0].b],card.dataset.mid,nA+' vs '+nB);};
  [].forEach.call(box.querySelectorAll('[data-w]'),function(btn){btn.onclick=function(){var v=box.querySelector('[data-sc]').value;close();if(!btn.dataset.w)return;
   saveSets((v==='2'?pr:[pr[+v]]).map(function(m){return {id:m.id,patch:{st:btn.dataset.w,sa:null,sb:null,sets:null,w:null,agg:false}};}),card);};});});}
function matchCard(t,m,label,a,b,ko){""")
open(dst,'w',encoding='utf-8').write(s)
