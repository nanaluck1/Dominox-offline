import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'safe.js'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:80]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# restoreObj: periksa isi, ringkasan, salinan pengaman, matikan sinkron data lama
i=s.index("async function restoreObj(o){");j=s.index("\n/* ---------------- Backup ke Google Drive")
seg=s[i:j]
def RS(a,b):
    global seg
    assert seg.count(a)==1,a[:60];seg=seg.replace(a,b)
RS("throw new Error('Bukan file backup DominoX Offline.');","throw new Error('Bukan file backup DominoX Offline.');\n var chk=bkCheck(d,o);if(chk.err.length){bkErr(chk);return false;}")
RS("<p class=\"mut\">Dari backup '+esc(String(o.at||'').slice(0,16).replace('T',' '))+'.</p>","<p class=\"mut\">Dari backup '+esc(String(o.at||'').slice(0,16).replace('T',' '))+'. Data di HP ini disimpan dulu sebagai salinan pengaman.</p>'+bkSumHTML(d,chk)+'")
RS("if(!mode)return false;","if(!mode)return false;\n if(!(await safeSnapT('restore','Sebelum restore '+(mode==='replace'?'ganti semua':'gabungkan')+' dari backup '+String(o.at||'').slice(0,16).replace('T',' '))))return false;")
RS("save();toast('✓ Data dipulihkan');render();return true;}","var off=safeSyncOff(d.tours.map(function(x){return db.tours.find(function(y){return y.id===x.id;});}));save();toast('✓ Data dipulihkan. Kondisi sebelumnya tersimpan di Salinan pengaman.'+safeSyncMsg(off),off.length?9000:4000);render();return true;}")
s=s[:i]+seg+s[j:]
# terima file
R("var msgs=[];\n   for(var i=0;i<list.length;i++){","var chk0=bkCheck({tours:list},o);if(chk0.err.length){bkErr(chk0,'File tidak bisa diterima');return;}\n   if(!(await safeSnapT('terima_file','Sebelum terima file: '+list.map(function(x){return x.name;}).join(', '))))return;\n   var msgs=[];\n   for(var i=0;i<list.length;i++){")
# gabung sinkron
R("if(L)db.tours[db.tours.indexOf(L)]=R;else db.tours.unshift(R);db.cur=R.id;sigInit(R);","if(L&&!(await safeSnapT('gabung_sinkron','Sebelum gabung sinkron: '+L.name)))return;if(L)db.tours[db.tours.indexOf(L)]=R;else db.tours.unshift(R);db.cur=R.id;sigInit(R);")
# hapus turnamen
R("  db.tours=db.tours.filter(function(x){return x.id!==t.id;});db.cur=db.tours[0]?db.tours[0].id:null;save();render();},","  if(!(await safeSnapT('hapus_turnamen','Sebelum hapus turnamen: '+t.name)))return;db.tours=db.tours.filter(function(x){return x.id!==t.id;});db.cur=db.tours[0]?db.tours[0].id:null;save();render();toast('Turnamen dihapus. Bisa dikembalikan lewat Lainnya → Data & backup → Salinan pengaman.',5000);},")
# kartu di Lainnya
R(" h+=gdCard();\n"," h+=gdCard();\n h+=safeCard();\n")
R("'Google Drive','Riwayat'","'Google Drive','Salinan','Riwayat'")
R("/Backup|Kirim|Terima|Google Drive|Sinkron|Riwayat/","/Backup|Kirim|Terima|Google Drive|Sinkron|Riwayat|Salinan/")
R("try{opBind();}catch(e){}","try{opBind();}catch(e){}if(V==='lain')safeFill();")
R("['syJoin','syToggle'","DX.safeRestore=safeRestore;\n['syJoin','syToggle'")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
