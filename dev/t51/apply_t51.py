# T51: batas waktu hadir setelah dipanggil ke meja (hitung mundur, panggil ulang, WO) (di atas T50)
# pakai: python3 apply_t51.py <index-t50> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# data & audit
R("x.m.calledAt=Date.now();x.m.startedAt=Date.now();x.m.timeUp=false;}",
  """x.m.calledAt=Date.now();x.m.startedAt=Date.now();x.m.timeUp=false;x.m.callN=1;delete x.m.hadir;delete x.m.reAt;
 /* Set 2 yang langsung lanjut di meja yang sama: pemain sudah di meja */
 var p=x.m.set===2&&setPair(t,x.m);if(p&&p[0].st==='done'&&+p[0].tb===+tb)x.m.hadir=Date.now();}""")
R("calledAt:'Dipanggil',","calledAt:'Dipanggil',callN:'Panggilan ke',hadir:'Hadir di meja',reAt:'Panggil ulang',waitMin:'Batas hadir (menit)',")
R("if(/^(at|calledAt|startedAt|hereAt|paidAt|created)$/","if(/^(at|calledAt|startedAt|hadir|reAt|hereAt|paidAt|created)$/")
R(" if(F.indexOf('tb')>=0||F.indexOf('live')>=0)return 'meja_ubah';\n"," if(F.indexOf('tb')>=0||F.indexOf('live')>=0)return 'meja_ubah';\n if(has({hadir:1,callN:1,reAt:1}))return 'panggil_meja';\n")
R("tableMode|tableBorrow|autoCall)$","tableMode|tableBorrow|autoCall|waitMin)$")
# sinkron
R("return Math.max(+m.at||0,+m.calledAt||0,","return Math.max(+m.at||0,+m.calledAt||0,+m.hadir||0,+m.reAt||0,")
assert s.count("'calledAt'].forEach(function(k){x[k]=m[k];})")>=4
s=s.replace("'calledAt'].forEach(function(k){x[k]=m[k];})","'calledAt','callN','hadir','reAt'].forEach(function(k){x[k]=m[k];})")
# tampilan kartu meja & pengaturan
R("""(x.m.ref?' · Wasit: '+esc(x.m.ref):'')+'</div>'+
   '<button class="sm" style="width:100%;margin-top:8px" data-tsc=""","""(x.m.ref?' · Wasit: '+esc(x.m.ref):'')+'</div>'+hwBox(t,x,k)+
   '<button class="sm" style="width:100%;margin-top:8px" data-tsc=""")
R("""tmLine(t,TM)+'<div class="tbs">'""","""tmLine(t,TM)+hwSet(t)+'<div class="tbs">'""")
R("function bindTables(){","""/* ---------------- Batas waktu hadir ---------------- */
function waitMin(t){return t.waitMin===undefined?5:t.waitMin|0;}
function hwSet(t){var v=waitMin(t);return '<div class="row adm" style="align-items:center;margin:8px 0"><span class="grow mut">Batas waktu hadir</span><select data-hwset style="width:auto;margin:0">'+[0,3,5,10,15].map(function(n){return '<option value="'+n+'"'+(n===v?' selected':'')+'>'+(n?n+' menit':'Mati')+'</option>';}).join('')+'</select></div>';}
function hwState(start,lim,n){var el=(Date.now()-start)/1000,left=lim-el;return {over:left<0,due:left>=0&&n<3&&el>=lim*n/3,t:left>=0?'⏳ Menunggu hadir '+mmss(left):'⛔ Waktu hadir habis'};}
function hwBox(t,x,k){var m=x.m,lim=waitMin(t)*60;if(!lim||!m.callN||m.hadir)return '';var z=hwState(m.calledAt,lim,m.callN);
 return '<div class="hw'+(z.over?' over':z.due?' due':'')+'" data-hw="'+m.calledAt+'" data-lim="'+lim+'" data-n="'+m.callN+'"><b data-hwt>'+z.t+'</b><button class="sm adm" data-hwok="'+k+'">✓ Sudah hadir</button><button class="sm sec adm" data-hwre="'+k+'">📣 Panggil ulang (ke-'+(m.callN+1)+')</button><button class="sm ghost adm" data-hwwo="'+k+'">WO…</button></div>';}
var HWT={};
function hwTick(){[].forEach.call(document.querySelectorAll('[data-hw]'),function(el){var z=hwState(+el.dataset.hw,+el.dataset.lim,+el.dataset.n);el.querySelector('[data-hwt]').textContent=z.t;el.classList.toggle('over',z.over);el.classList.toggle('due',z.due);});
 var t=cur();if(!t||!waitMin(t))return;var lim=waitMin(t)*60000;
 liveList(t).forEach(function(x){var m=x.m,key=m.id+'|'+m.calledAt;if(!m.callN||m.hadir||HWT[key]||Date.now()-m.calledAt<=lim)return;HWT[key]=1;
  if(Date.now()-m.calledAt>lim+60000)return; /* sudah lama lewat (mis. aplikasi baru dibuka): cukup tanda di kartu */
  toast('⛔ Meja '+m.tb+': belum hadir setelah '+waitMin(t)+' menit',6000);try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}beep();});}
setInterval(hwTick,1000);
function hwWo(k){if(guard())return;var t=cur(),x=occupied(t)[k];if(!x)return;var id=x.m.id,nA=pname(t,x.a),nB=pname(t,x.b),pr=!x.ko&&setPair(t,x.m),two=pr&&pr.filter(function(m){return !isDone(m);}).length>1;
 dialog('<h3 style="margin:0 0 6px">WO Meja '+k+'</h3><p class="mut">Pilih pasangan yang <b>tidak hadir</b>.'+(two?' Berlaku untuk Set 1 dan Set 2.':'')+'</p><div style="display:grid;gap:8px"><button class="sec" data-w="woa">'+esc(nA)+' tidak hadir</button><button class="sec" data-w="wob">'+esc(nB)+' tidak hadir</button>'+(x.ko?'':'<button class="danger" data-w="wo2">Keduanya tidak hadir (sama-sama kalah)</button>')+'<button class="ghost" data-w="">Batal</button></div>',function(box,close){
  [].forEach.call(box.querySelectorAll('[data-w]'),function(b){b.onclick=function(){close();var w=b.dataset.w;if(!w)return;var t2=cur(),now=occupied(t2)[k];
   if(!now||now.m.id!==id){toast('Meja sudah berubah, coba lagi.',3500);render();return;}
   var patch=function(){return {st:w,sa:null,sb:null,sets:null,w:null,agg:false};};
   if(x.ko){saveScore(id,x.ko,patch(),null);return;}
   var p=setPair(t2,now.m),L=p?p.filter(function(m){return !isDone(m);}):[now.m];saveSets(L.map(function(m){return {id:m.id,patch:patch()};}),null);};});});}
function hwBind(){var sel=document.querySelector('[data-hwset]');if(sel)sel.onchange=function(){if(guard())return;cur().waitMin=+sel.value;save();render();};
 var act=function(attr,fn){[].forEach.call(document.querySelectorAll('['+attr+']'),function(b){b.onclick=function(){fn(+b.getAttribute(attr));};});};
 act('data-hwok',function(k){if(guard())return;var x=occupied(cur())[k];if(!x)return;x.m.hadir=Date.now();x.m.startedAt=Date.now();x.m.timeUp=false;save();render();});
 act('data-hwre',function(k){if(guard())return;var x=occupied(cur())[k];if(!x)return;var n=(x.m.callN||1)+1;x.m.callN=n;x.m.reAt=Date.now();save();var t=cur(),now=occupied(t)[k];if(!now||now.m.callN!==n)return;render();speak('Panggilan ke '+n+'. '+callText(t,now),[k]);});
 act('data-hwwo',hwWo);}
function bindTables(){
 hwBind();""")
R(".sg input[data-k]::placeholder{",".hw{display:grid;gap:6px;margin-top:8px;padding:8px;border-radius:12px;border:1px solid #d9c38a;background:#fff8e6;text-align:center}\n.hw.due{border-color:#d9a21b;background:#ffedb8}\n.hw.over{border-color:#d9444f;background:#fdecec;color:#a11b24}\n.hw:not(.over) [data-hwwo]{display:none}\n.sg input[data-k]::placeholder{")
open(dst,'w',encoding='utf-8').write(s)
