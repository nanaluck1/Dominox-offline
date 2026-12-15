import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'arsip.js'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:80]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
a=" if(!orgTours().length)h+='<div class=\"empty\"><b>Belum ada turnamen</b>";b="}).join('')+'</div>';\n h+='</div>';\n if(t){var locked=hasSched(t);"
i=s.index(a);j=s.index(b,i);assert s.count(a)==1
s=s[:i]+" h+=tourListHTML();\n h+='</div>';\n if(t){var locked=hasSched(t);"+s[j+len(b):]
R("(orgTours().length?orgTours().map(","(orgToursA().length?orgToursA().map(")
R("'<div style=\"display:grid;gap:8px\">'+orgTours().map(","'<div style=\"display:grid;gap:8px\">'+orgToursA().map(")
R("var f=orgTours()[0];db.cur=f?f.id:null;","var f=orgToursA()[0];db.cur=f?f.id:null;")
R("Object.keys(db.tourOrg).forEach(function(k){if(!tid[k]){delete db.tourOrg[k];ch=true;}});","Object.keys(db.tourOrg).forEach(function(k){if(!tid[k]){delete db.tourOrg[k];ch=true;}});if(db.tourArch)Object.keys(db.tourArch).forEach(function(k){if(!tid[k]){delete db.tourArch[k];ch=true;}});")
R("orgBind();}","orgBind();}try{arsBind();}catch(e){}")
R("orgs:d.orgs,orgCur:d.orgCur,tourOrg:d.tourOrg}","orgs:d.orgs,orgCur:d.orgCur,tourOrg:d.tourOrg,tourArch:d.tourArch}")
R("tourOrg:D.tourOrg};","tourOrg:D.tourOrg,tourArch:D.tourArch};")
R("['syJoin','syToggle'","DX.tplNew=tplNew;DX.tplSave=tplSave;\n['syJoin','syToggle'")
R("komunitas:'Komunitas'};","komunitas:'Komunitas',arsip:'Arsip turnamen',template:'Template turnamen'};")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
