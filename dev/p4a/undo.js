/* ---------------- Undo aman (patch P4a) ----------------
   Setiap langkah Undo hanya menyimpan item yang berubah oleh aksi itu (sebelum & sesudah).
   Saat Undo, item dikembalikan HANYA bila nilainya sekarang masih sama dengan sesudah aksi.
   Item yang sudah diubah lagi (oleh HP lain lewat sinkron, atau aksi lain) tidak disentuh,
   sehingga Undo tidak bisa menghapus skor dari HP lain. */
function unTour(D,tid){return (D.tours||[]).find(function(x){return x.id===tid;})||null;}
function unKo(t,tag){if(!t)return undefined;if(tag==='ko')return t.ko;if(tag==='kop')return t.kop;return (t.kos||[])[+tag.slice(3)];}
function unKoSet(t,tag,v){if(tag==='ko')t.ko=v;else if(tag==='kop')t.kop=v;else{t.kos=t.kos||[];t.kos[+tag.slice(3)]=v;}}
function unJ(v){return v===undefined?null:JSON.stringify(v===undefined?null:v);}
/* buat langkah Undo dari potret sebelum (AUD.prev) dan sesudah (db sekarang) */
function undoMake(beforeJs){var A=AUD.prev;if(!A)return null;var B=audSnap(db);AUD.snapCache=B;var keys={},tours={},kos={},units=[],D0=null;
 Object.keys(A).forEach(function(k){keys[k]=1;});Object.keys(B).forEach(function(k){keys[k]=1;});
 var ch=Object.keys(keys).filter(function(k){return A[k]!==B[k];});if(!ch.length)return null;
 ch.forEach(function(k){var bar=k.indexOf('|');if(bar<0)return;var tid=k.slice(2,bar),sub=k.slice(bar+1);if(sub==='@')tours[tid]=1;else if(sub.indexOf('K:')===0)kos[tid+'|'+sub.slice(2)]=1;});
 var bef=function(){return D0||(D0=JSON.parse(beforeJs));};
 Object.keys(tours).forEach(function(tid){var t0=unTour(bef(),tid),t1=unTour(db,tid);units.push({u:'tour',tid:tid,b:t0?JSON.stringify(t0):null,a:t1?JSON.stringify(t1):null,i:t0?bef().tours.indexOf(t0):0});});
 Object.keys(kos).forEach(function(x){var tid=x.split('|')[0],tag=x.split('|')[1];if(tours[tid])return;units.push({u:'ko',tid:tid,tag:tag,b:unJ(unKo(unTour(bef(),tid),tag)),a:unJ(unKo(unTour(db,tid),tag))});});
 ch.forEach(function(k){var bar=k.indexOf('|'),tid=bar>0?k.slice(2,bar):null,sub=bar>0?k.slice(bar+1):k;if(tid&&tours[tid])return;if(sub==='@')return;
  if(sub.indexOf('K:')===0)return;if(sub.indexOf('k:')===0&&kos[tid+'|'+sub.split(':')[1]])return;var it={u:'item',k:k,b:k in A?A[k]:null,a:k in B?B[k]:null},c=sub.charAt(0);if(it.a==null&&it.b!=null&&(c==='p'||c==='m')){var t0=unTour(bef(),tid),arr=t0&&(c==='p'?t0.parts:t0.matches),id=sub.slice(2);it.i=arr?arr.findIndex(function(x){return x.id===id;}):-1;}units.push(it);});
 return {at:Date.now(),units:units};}
/* baca & tulis satu item potret */
function unGet(k){if(k==='S')return db.seasons?JSON.stringify(db.seasons):null;var bar=k.indexOf('|'),t=unTour(db,k.slice(2,bar)),sub=k.slice(bar+1);if(!t)return null;var c=sub.charAt(0),id=sub.slice(sub.indexOf(':')+1),f;
 if(c==='T')return Object.prototype.hasOwnProperty.call(t,id)?JSON.stringify(t[id]===undefined?null:t[id]):null;
 if(c==='p'){f=(t.parts||[]).find(function(x){return x.id===id;});return f?JSON.stringify(f):null;}
 if(c==='m'){f=(t.matches||[]).find(function(x){return x.id===id;});return f?JSON.stringify(f):null;}
 if(c==='W')return t.wait?JSON.stringify(t.wait):null;
 if(c==='k'){var tag=sub.split(':')[1],mid=sub.split(':')[2],K=unKo(t,tag),hit=null;if(!K||!K.rounds)return null;K.rounds.forEach(function(r){r.forEach(function(m){if(m.id===mid)hit=m;});});if(K.third&&K.third.id===mid)hit=K.third;return hit?JSON.stringify(hit):null;}
 return null;}
function unSetArr(arr,id,v,at){var i=arr.findIndex(function(x){return x.id===id;});if(v==null){if(i>=0)arr.splice(i,1);}else if(i>=0)arr[i]=v;else if(at!=null&&at>=0)arr.splice(Math.min(at,arr.length),0,v);else arr.push(v);}
function unSet(k,s,at){var v=s==null?null:JSON.parse(s);if(k==='S'){if(v==null)delete db.seasons;else db.seasons=v;return true;}var bar=k.indexOf('|'),t=unTour(db,k.slice(2,bar)),sub=k.slice(bar+1);if(!t)return false;var c=sub.charAt(0),id=sub.slice(sub.indexOf(':')+1);
 if(c==='T'){if(s==null)delete t[id];else t[id]=v;return true;}
 if(c==='p'){t.parts=t.parts||[];unSetArr(t.parts,id,v,at);return true;}
 if(c==='m'){t.matches=t.matches||[];unSetArr(t.matches,id,v,at);return true;}
 if(c==='W'){if(v==null)delete t.wait;else t.wait=v;return true;}
 if(c==='k'){var tag=sub.split(':')[1],mid=sub.split(':')[2],K=unKo(t,tag),ok=false;if(!K||!K.rounds)return false;K.rounds.forEach(function(r){r.forEach(function(m,i){if(m.id===mid&&v){r[i]=v;ok=true;}});});if(K.third&&K.third.id===mid&&v){K.third=v;ok=true;}return ok;}
 return false;}
/* jalankan satu langkah Undo; mengembalikan {done, skip} */
function undoApply(e){var done=0,skip=0,U=(e.units||[]).slice(),rank=function(u){return u.u!=='item'?0:u.b==null?1:u.i!=null?3:2;};
 U.sort(function(x,y){return rank(x)-rank(y)||(rank(x)===3?x.i-y.i:0);});
 U.forEach(function(u){
  if(u.u==='tour'){var t=unTour(db,u.tid),cj=t?JSON.stringify(t):null;if(cj!==u.a){skip++;return;}if(u.b==null){db.tours.splice(db.tours.indexOf(t),1);if(db.cur===u.tid)db.cur=db.tours[0]?db.tours[0].id:null;}else{var o=JSON.parse(u.b);if(t)db.tours[db.tours.indexOf(t)]=o;else db.tours.splice(Math.min(u.i,db.tours.length),0,o);}done++;return;}
  if(u.u==='ko'){var t2=unTour(db,u.tid);if(!t2){skip++;return;}if(unJ(unKo(t2,u.tag))!==u.a){skip++;return;}unKoSet(t2,u.tag,u.b==null?null:JSON.parse(u.b));done++;return;}
  if(unGet(u.k)!==u.a){skip++;return;}if(unSet(u.k,u.b,u.i))done++;else skip++;});
 return {done:done,skip:skip};}
