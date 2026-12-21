/* ---------------- Sinkron pelanggaran & denda per catatan (patch T8) ----------------
   Sebelumnya t.viol ikut sinkron sebagai satu paket di data pengaturan turnamen ('T'): bila dua HP mencatat
   bersamaan, daftar salah satu HP bisa tertimpa. Sekarang daftar digabung PER CATATAN:
   - catatan baru dari kedua HP disatukan;
   - catatan yang sama diubah di dua HP → yang paling baru (ed / at) dipakai;
   - catatan dihapus → penanda hapus t.violDel[id] = {at, s:sanksi}, ikut sinkron, sehingga hapus juga terkirim.
   Format t.viol tidak berubah; HP versi lama tetap bisa membaca. */
function vmWhen(v){return +(v&&(v.ed||v.at))||0;}
function vmMerge(L,R){var dl=L.violDel||{},dr=R.violDel||{},del={},ids=[],by={};
 Object.keys(dl).concat(Object.keys(dr)).forEach(function(id){var a=dl[id],b=dr[id],x=!a?b:!b?a:((+b.at||0)>(+a.at||0)?b:a);del[id]=x;});
 (L.viol||[]).forEach(function(v){if(v&&v.id&&!by[v.id]){by[v.id]=v;ids.push(v.id);}});
 (R.viol||[]).forEach(function(v){if(!v||!v.id)return;if(!by[v.id]){by[v.id]=v;ids.push(v.id);}else if(vmWhen(v)>vmWhen(by[v.id]))by[v.id]=v;});
 var viol=ids.filter(function(id){var d=del[id];return !d||vmWhen(by[id])>(+d.at||0);}).map(function(id){return by[id];});
 var key=function(a,d){return JSON.stringify([a.map(function(v){return v.id+':'+vmWhen(v)+':'+h32(JSON.stringify(v));}).sort(),Object.keys(d||{}).sort()]);};
 return {viol:viol,del:del,sameR:key(viol,del)===key(R.viol||[],dr)};}
function vmSet(t,M){var b=JSON.stringify([t.viol||[],t.violDel||{}]);
 if(M.viol.length||t.viol)t.viol=M.viol;if(Object.keys(M.del).length)t.violDel=M.del;else delete t.violDel;
 return JSON.stringify([t.viol||[],t.violDel||{}])!==b;}
function vmTomb(t,v){if(!v||!v.id)return;(t.violDel=t.violDel||{})[v.id]={at:Date.now(),s:v.sanksi||''};}
/* jenis Riwayat untuk perubahan penanda hapus */
function vmDelType(B,A){var b=B||{},a=A||{},ch=Object.keys(Object.assign({},b,a)).filter(function(k){return JSON.stringify(b[k])!==JSON.stringify(a[k]);});
 return ch.length&&ch.every(function(k){return ((a[k]||b[k])||{}).s==='denda';})?'denda':'pelanggaran';}
