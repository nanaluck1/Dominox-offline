import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read(); aud=open('/home/claude/patch/audit.js',encoding='utf-8').read()
def R(a,b):
    global s
    n=s.count(a); assert n==1,(n,a[:80]); s=s.replace(a,b)
# 1 modul audit
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}", aud+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# 2 load
R("lastJSON=JSON.stringify(db);UNDO=[];if(typeof undoBtn==='function')undoBtn();}","lastJSON=JSON.stringify(db);UNDO=[];if(typeof undoBtn==='function')undoBtn();audReset();}")
# 3 save
R("function save(silent){var js=JSON.stringify(db);","function save(silent){var js=JSON.stringify(db),audCh=lastJSON!==js;")
R("db.tours.some(function(x){return x.sync;}))syKick();}","db.tours.some(function(x){return x.sync;}))syKick();if(audCh||(AUD.src&&AUD.src.force))audTrack(silent);else AUD.src=null;}")
# 4 undo
R("try{localStorage.setItem(KEY,u.j);}catch(e){}undoBtn();","try{localStorage.setItem(KEY,u.j);}catch(e){}undoBtn();audSrc('undo','Undo: membatalkan perubahan pukul '+new Date(u.at).toLocaleTimeString('id-ID'));audTrack(false);")
# 5 restore
R("save();toast('✓ Data dipulihkan');render();return true;}","var ni=0;try{ni=await audImport(o.audit);}catch(e){}audSrc('restore','Restore ('+(mode==='replace'?'ganti semua':'gabungkan')+') · '+d.tours.length+' turnamen dari backup '+String(o.at||'').slice(0,16).replace('T',' ')+(ni?' · '+ni+' catatan riwayat diimpor':''));save();toast('✓ Data dipulihkan');render();return true;}")
# 6 terima file
R("   if(list.length===1)db.cur=list[0].id;save();render();","   if(list.length===1)db.cur=list[0].id;audSrc('terima_file','Terima file: '+msgs.join('; '),{module:'sinkron'});save();render();")
# 7 sinkron masuk
R("if(changed){save(true);","if(changed){audSrc('sinkron_masuk','Sinkron masuk: '+changed+' item dari perangkat lain',{module:'sinkron',force:false});save(true);")
# 8 gabung sinkron
R("try{localStorage.removeItem('dxo_syoff_'+c);}catch(e){}save(true);","try{localStorage.removeItem('dxo_syoff_'+c);}catch(e){}audSrc('sinkron_gabung','Gabung sinkron kode '+c+' · '+(R.name||''),{module:'sinkron'});save(true);")
# 9 backup file
R("backup:function(){var data=JSON.stringify({app:'dominox-offline',v:1,at:new Date().toISOString(),db:db},null,1),","backup:async function(){var bo=await audWithLog({app:'dominox-offline',v:1,at:new Date().toISOString(),db:db}),data=JSON.stringify(bo,null,1),")
R("var done=function(){localStorage.setItem(BKEY,String(Date.now()));localStorage.removeItem(CKEY);render();};","var done=function(){localStorage.setItem(BKEY,String(Date.now()));localStorage.removeItem(CKEY);audEvent('backup','Backup file JSON'+(bo.audit?' · '+bo.audit.entries.length+' catatan riwayat ikut':' · riwayat tidak ikut'));render();};")
# 10 backup Google Drive
R("content=JSON.stringify({app:'dominox-offline',v:1,at:new Date().toISOString(),db:db}),day=","content=JSON.stringify(await audWithLog({app:'dominox-offline',v:1,at:new Date().toISOString(),db:db},2000)),day=")
R("gdCfg('last',Date.now());localStorage.setItem(BKEY","audEvent('backup','Backup Google Drive'+(manual?'':' (otomatis)')+' · riwayat: 2000 catatan terakhir',{auto:!manual});gdCfg('last',Date.now());localStorage.setItem(BKEY")
# 11 akses uji (sementara, sebelum halaman P1b)
R("window.__dxo={get db(){return db;},","window.__dxo={audit:{withLog:audWithLog,verify:audVerify,all:function(){return audAll('log');},imported:function(){return audAll('imp');},exportLog:audExport,status:function(){return {err:AUD.err,last:AUD.last,mem:AUD.mem.length};},flush:function(){return AUD.q;}},get db(){return db;},")
open(dst,'w',encoding='utf-8').write(s); print('patched',len(s))
