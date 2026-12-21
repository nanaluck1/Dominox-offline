# T8: sinkron pelanggaran/denda per catatan. python3 dev/t8/apply_t8.py index.html index-t8-sinkrondenda.html
import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'vm.js'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# sinkron online: data 'T' tetap seperti dulu, tetapi daftar pelanggaran digabung per catatan
R("if(pl.t&&!un('T')){var sy=t.sync;Object.keys(syMeta(t)).forEach(function(k){if(!(k in pl.t))delete t[k];});Object.assign(t,pl.t);t.sync=sy;S['T']=h32(JSON.stringify(syMeta(t)));hit++;}",
  "if(pl.t){var VM=vmMerge(t,pl.t);if(!un('T')){var sy=t.sync;Object.keys(syMeta(t)).forEach(function(k){if(!(k in pl.t))delete t[k];});Object.assign(t,pl.t);t.sync=sy;vmSet(t,VM);S['T']=VM.sameR?h32(JSON.stringify(syMeta(t))):'';hit++;}else if(vmSet(t,VM))hit++;}")
# terima file / gabung backup: gabung per catatan + penanda hapus
R("var vid={};(L.viol=L.viol||[]).forEach(function(v){vid[v.id]=1;});(R.viol||[]).forEach(function(v){if(!vid[v.id])L.viol.push(v);});",
  "vmSet(L,vmMerge(L,R));L.viol=L.viol||[];")
# hapus catatan: tinggalkan penanda hapus (dialog pelanggaran lama & modul denda)
R("  t.viol=t.viol.filter(function(x){return x!==v;});","  vmTomb(t,v);t.viol=t.viol.filter(function(x){return x!==v;});")
R("var t2=cur();t2.viol=(t2.viol||[]).filter(function(z){return z.id!==vid;});","var t2=cur();vmTomb(t2,(t2.viol||[]).find(function(z){return z.id===vid;}));t2.viol=(t2.viol||[]).filter(function(z){return z.id!==vid;});")
# Riwayat & izin: penanda hapus denda = jenis 'denda' (operator skor/wasit boleh), lainnya 'pelanggaran'
R("else if(kind==='T')type=ref==='viol'&&dnOnly(bo,ao)?'denda':audClassT(ref);",
  "else if(kind==='T')type=ref==='viol'&&dnOnly(bo,ao)?'denda':ref==='violDel'?vmDelType(bo,ao):audClassT(ref);")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
