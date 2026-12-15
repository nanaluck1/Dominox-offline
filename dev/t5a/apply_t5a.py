import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'org.js'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:80]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# migrasi saat dibuka + penetapan komunitas saat menyimpan
R(" if(!db||!Array.isArray(db.tours))db={v:1,tours:[],cur:null};lastJSON=JSON.stringify(db);UNDO=[];",
  " if(!db||!Array.isArray(db.tours))db={v:1,tours:[],cur:null};var _om=!db.orgs;if(orgEnsure()){try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){}if(_om&&db.tours.length)setTimeout(function(){audEvent('komunitas','Data lama dimasukkan ke komunitas '+orgCurObj().name+' ('+db.tours.length+' turnamen)',{module:'komunitas'});},0);}lastJSON=JSON.stringify(db);UNDO=[];")
R("function save(silent){var js=JSON.stringify(db)","function save(silent){try{orgEnsure();}catch(e){}var js=JSON.stringify(db)")
# perubahan yang tidak dilacak (profil komunitas) tidak membuat langkah Undo salinan penuh
R("if(!ch.length)return null;","if(!ch.length)return false;")
R("UNDO.push(ue||{j:lastJSON,at:Date.now()});","if(ue!==false)UNDO.push(ue||{j:lastJSON,at:Date.now()});")
# daftar turnamen per komunitas
R("'<div class=\"dw-l\">Turnamen</div>'+(db.tours.length?db.tours.map(","'<div class=\"dw-l\">Turnamen · '+esc(orgCurObj().name)+'</div>'+(orgTours().length?orgTours().map(")
R("function switcher(){dialog('<h3 style=\"margin:0 0 10px\">Pilih turnamen</h3>'+(db.tours.length?'<div style=\"display:grid;gap:8px\">'+db.tours.map(","function switcher(){dialog('<h3 style=\"margin:0 0 4px\">Pilih turnamen</h3><p class=\"mut\" style=\"margin:0 0 10px\">'+esc(orgCurObj().name)+'</p>'+(orgTours().length?'<div style=\"display:grid;gap:8px\">'+orgTours().map(")
R(" if(!db.tours.length)h+='<div class=\"empty\"><b>Belum ada turnamen</b>"," if(!orgTours().length)h+='<div class=\"empty\"><b>Belum ada turnamen</b>")
R("else h+='<div class=\"list\">'+db.tours.map(function(x){","else h+='<div class=\"list\">'+orgTours().map(function(x){")
# rekap & musim per komunitas
R("function vRekap(){var seasons=db.seasons||[],","function vRekap(){var seasons=orgSeasons(),")
R("var tours=S?db.tours.filter(function(t){return S.tours.indexOf(t.id)>=0;}):db.tours,","var tours=S?db.tours.filter(function(t){return S.tours.indexOf(t.id)>=0;}):orgTours(),")
R("db.tours.map(function(t){return '<label style=\"display:flex;gap:8px","orgTours().map(function(t){return '<label style=\"display:flex;gap:8px")
R("if(!S.id){S.id=uid();(db.seasons=db.seasons||[]).push(S);}","if(!S.id){S.id=uid();S.orgId=db.orgCur;(db.seasons=db.seasons||[]).push(S);}")
# kartu di Lainnya
R(" h+=gdCard();\n"," h+=gdCard();\n h+=orgCard();\n")
R("ORD=['Live Center',","ORD=['Live Center','Komunitas',")
R("if(V==='lain'){safeFill();syStatBind();}","if(V==='lain'){safeFill();syStatBind();orgBind();}")
# restore: bawa daftar komunitas
R("if(mode==='replace')db={v:1,tours:d.tours,cur:d.cur||null,seasons:d.seasons||[]};else{",
  "if(mode==='replace')db={v:1,tours:d.tours,cur:d.cur||null,seasons:d.seasons||[],orgs:d.orgs,orgCur:d.orgCur,tourOrg:d.tourOrg};else{if(Array.isArray(d.orgs)){db.orgs=db.orgs||[];d.orgs.forEach(function(o){if(!db.orgs.some(function(x){return x.id===o.id;}))db.orgs.push(o);});}if(d.tourOrg){db.tourOrg=db.tourOrg||{};d.tours.forEach(function(t){if(d.tourOrg[t.id])db.tourOrg[t.id]=d.tourOrg[t.id];});}")
R("db={v:1,tours:D.tours,cur:D.cur||null,seasons:D.seasons||[]};","db={v:1,tours:D.tours,cur:D.cur||null,seasons:D.seasons||[],orgs:D.orgs,orgCur:D.orgCur,tourOrg:D.tourOrg};orgEnsure();")
R("['syJoin','syToggle'","""DX.orgEdit=function(){if(!orgAdmin())return;var o=orgCurObj();orgForm(o,function(v){Object.assign(o,v);audEvent('komunitas','Profil komunitas diubah: '+o.name,{module:'komunitas'});save();render();});};
DX.orgNew=function(){if(!orgAdmin())return;orgForm({},function(v){var o=Object.assign({id:'org'+uid(),created:Date.now()},v);db.orgs.push(o);audEvent('komunitas','Komunitas baru: '+o.name,{module:'komunitas'});orgSwitch(o.id);});};
['syJoin','syToggle'""")
R("nama_hp:'Nama HP'};","nama_hp:'Nama HP',komunitas:'Komunitas'};")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
