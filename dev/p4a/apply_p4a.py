import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'undo.js'),encoding='utf-8').read()
def R(a,b):
    global s
    c=s.count(a);assert c==1,(c,a[:80]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
R("if(!silent&&lastJSON&&lastJSON!==js){UNDO.push({j:lastJSON,at:Date.now()});if(UNDO.length>30)UNDO.shift();}",
  "if(!silent&&lastJSON&&lastJSON!==js){var ue=null;try{ue=undoMake(lastJSON);}catch(e){ue=null;AUD.snapCache=null;}UNDO.push(ue||{j:lastJSON,at:Date.now()});if(UNDO.length>30)UNDO.shift();}")
R("try{var B=audSnap(db),A=AUD.prev,raw=[];","try{var B=AUD.snapCache||audSnap(db),A=AUD.prev,raw=[];AUD.snapCache=null;")
R("function doUndo(){if(!UNDO.length||isLocked()||OPS.cur)return;var u=UNDO.pop();db=JSON.parse(u.j);",
  """function doUndo(){if(!UNDO.length||isLocked()||OPS.cur)return;var u=UNDO.pop();
 if(!u.j){var r=undoApply(u),js=JSON.stringify(db);lastJSON=js;try{localStorage.setItem(KEY,js);}catch(e){alert('Gagal menyimpan ke perangkat: '+e.message);}undoBtn();
  audSrc('undo','Undo: membatalkan perubahan pukul '+new Date(u.at).toLocaleTimeString('id-ID')+(r.skip?' · '+r.skip+' data tidak dibatalkan karena sudah diubah lagi':''));audTrack(false);
  if(typeof gdSchedule==='function')gdSchedule();if(typeof syKick==='function'&&db.tours.some(function(x){return x.sync;}))syKick();
  var y0=window.scrollY;render();window.scrollTo(0,y0);
  toast(r.done?'↩ Perubahan dibatalkan'+(r.skip?' sebagian: '+r.skip+' data sudah diubah lagi (mis. dari HP lain) dan tidak disentuh':'')+(UNDO.length?' · masih bisa '+UNDO.length+'× lagi':''):'⚠ Tidak ada yang dibatalkan: data itu sudah diubah lagi (mis. dari HP lain).',r.skip?6000:3200);return;}
 db=JSON.parse(u.j);""")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
