# T46: tombol "Pilih sendiri" di meja kosong = memilih partai yang dipanggil ke meja itu (di atas T45)
# pakai: python3 apply_t46.py <index-t45> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R("Panggil berikutnya</button></div>';}","""Panggil berikutnya</button><button class="sm ghost" style="width:100%;margin-top:6px" data-tpick="'+k+'" '+(q.length?'':'disabled')+'>☰ Pilih sendiri</button></div>';}""")
R("function bindTables(){","""/* pilih sendiri partai untuk satu meja kosong: grup meja itu di atas, yang belum bisa main tampil redup */
function pickDialog(k){var t=cur();if(!t||guard())return;var TM=tableMap(t),mg=TM&&TM[k],ok=queue(t),b0=busySet(t),hq=hereOn(t);
 var mine=function(x){return !mg||x.m.stage!=='group'||x.m.group===mg;};
 var why=function(x){if(ok.some(function(y){return y.m===x.m;}))return '';if(b0[x.a]||b0[x.b])return 'sedang main';var A=P(t,x.a),B=P(t,x.b);return hq&&(!A||!B||!A.here||!B.here)?'belum check-in':'tunggu Set 1';};
 var L=playables(t).filter(function(x){return !x.m.live;}).map(function(x){return {x:x,w:why(x),mine:mine(x),n:pname(t,x.a)+' vs '+pname(t,x.b)};});
 L.sort(function(a,b){return (a.w?1:0)-(b.w?1:0)||(b.mine?1:0)-(a.mine?1:0);});
 dialog('<h3 style="margin:0 0 4px">Pilih partai untuk Meja '+k+'</h3>'+(mg?'<p class="mut" style="margin:0 0 6px">Meja ini untuk '+esc(tbTag(t,mg))+'.</p>':'')+
  '<input type="text" data-q autocomplete="off" enterkeyhint="search" placeholder="Cari nama pasangan…"><div class="list" data-l style="max-height:50vh;overflow:auto;margin:6px 0"></div><button class="ghost" style="width:100%" data-c>Batal</button>',function(box,close){
  var list=box.querySelector('[data-l]'),inp=box.querySelector('[data-q]');
  var draw=function(){var q=inp.value.trim().toLowerCase(),F2=L.filter(function(o){return !q||o.n.toLowerCase().indexOf(q)>=0;});
   list.innerHTML=F2.slice(0,50).map(function(o){return '<div class="it"><div class="nm"><b style="white-space:normal">'+esc(o.n)+'</b><span class="mut">'+esc(o.x.label)+(o.w?' · '+o.w:'')+'</span></div><button class="sm'+(o.mine?'':' ghost')+'" data-p="'+esc(o.x.m.id)+'" '+(o.w?'disabled':'')+'>Panggil</button></div>';}).join('')+
    (F2.length>50?'<p class="mut">'+(F2.length-50)+' partai lagi, ketik nama untuk mencari.</p>':F2.length?'':'<p class="mut">Tidak ditemukan.</p>');
   [].forEach.call(list.querySelectorAll('[data-p]'),function(btn){btn.onclick=function(){var o=L.find(function(y){return y.x.m.id===btn.dataset.p;});close();pickCall(k,btn.dataset.p,o.mine?'':mg);};});};
  inp.oninput=draw;box.querySelector('[data-c]').onclick=close;draw();});}
async function pickCall(k,id,mg){if(mg&&!(await confirmBox('Meja '+k+' untuk '+tbTag(cur(),mg)+'. Tetap panggil partai grup lain ke meja ini?','Ya, panggil')))return;
 var t=cur(),x=queue(t).find(function(y){return y.m.id===id;});if(!x||occupied(t)[k]){toast('Meja atau partai sudah berubah, coba pilih lagi.',3500);render();return;}
 callMatch(t,x,k);save();t=cur();var now=occupied(t)[k];if(!now||now.m.id!==id)return; /* ditolak: di luar wewenang operator */
 render();if(vAuto(t))speak(callText(t,now),[k]);}
function bindTables(){
 [].forEach.call(document.querySelectorAll('[data-tpick]'),function(b){b.onclick=function(){pickDialog(+b.dataset.tpick);};});""")
open(dst,'w',encoding='utf-8').write(s)
