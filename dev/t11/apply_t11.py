# T11: format Aturan ORADO (The Law of Domino 101, 2026). python3 dev/t11/apply_t11.py index.html index-t11-orado.html
import sys,os
src,dst=sys.argv[1],sys.argv[2];here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();js=open(os.path.join(here,'orado.js'),encoding='utf-8').read();css=open(os.path.join(here,'orado.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R("\n</style>\n</head>","\n"+css+"</style>\n</head>")
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",js+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# ---- Best of 5 (final, opsional) pada isian set manual ----
R("for(var i=0;i<3;i++){var x=sets[i];if(!x||x[0]==null||x[1]==null)continue;played.push(i);}","for(var i=0;i<sets.length;i++){var x=sets[i];if(!x||x[0]==null||x[1]==null)continue;played.push(i);}")
R(" add(0);add(1);\n if(mode==='bo3'){",
  " add(0);add(1);\n if(mode==='bo5'){for(var j=0;j<sets.length;j++){if(played.indexOf(j)>=0&&sets[j][0]===sets[j][1])return {err:'Set '+(j+1)+' tidak boleh seri.'};}\n  for(var q=2;q<5&&wa<3&&wb<3;q++){if(played.indexOf(q)<0)return {err:'Set '+wa+'–'+wb+'. Isi Set '+(q+1)+'.',need:'set'+(q+1)};add(q);}\n  if(wa>=3)return {w:'a',wa:wa,wb:wb,ta:ta,tb:tb};if(wb>=3)return {w:'b',wa:wa,wb:wb,ta:ta,tb:tb};return {err:'Best of 5: perlu 3 set menang.'};}\n if(mode==='bo3'){")
R("var S=m.st==='done'&&m.sets?m.sets:[null,null,null],mode=koMode(t),h='<div class=\"sg\" data-sets>",
  "var S=m.st==='done'&&m.sets?m.sets:[null,null,null],mode=orOn(t)&&t.orado.f5&&orFinal(t,m.id)?'bo5':koMode(t),nS=mode==='bo5'?5:3,h='<div class=\"sg\" data-sets data-mode=\"'+mode+'\">")
R(" for(var i=0;i<3;i++){var x=S[i]||[null,null];h+='<div class=\"sgr'+(i===2?' s3':'')+'\"><span>Set '+(i+1)+(i===2?'<small>'+(mode==='bo3'?'bila 1–1':'penentu')+'</small>':'')",
  " for(var i=0;i<nS;i++){var x=S[i]||[null,null];h+='<div class=\"sgr'+(i>=2?' s3':'')+'\"><span>Set '+(i+1)+(i>=2?'<small>'+(mode==='bo5'?'bila perlu':mode==='bo3'?'bila 1–1':'penentu')+'</small>':'')")
R("if(sg){var sets=[0,1,2].map(function(i){","if(sg){var sets=(sg.dataset.mode==='bo5'?[0,1,2,3,4]:[0,1,2]).map(function(i){")
R("var r=koSetResult(koMode(cur()),sets);","var r=koSetResult(sg.dataset.mode||koMode(cur()),sets);")
R("if(koMode(cur())==='bo3'&&r.wa+r.wb===2&&sets[2]){sets[2]=null;}","if(koMode(cur())==='bo3'&&r.wa+r.wb===2&&sets[2]){sets[2]=null;}if(sg.dataset.mode==='bo5')for(var q5=r.wa+r.wb;q5<sets.length;q5++)sets[q5]=null;")
# ---- Setting turnamen ----
R("KOS[k]+'</option>';}).join('')+'</select>':'')+",
  "KOS[k]+'</option>';}).join('')+'</select>':'')+\n  '<div class=\"or-set\"><label style=\"display:flex;gap:8px;align-items:center;color:var(--ink);margin-top:10px\"><input id=\"sOr\" type=\"checkbox\" style=\"width:22px;min-height:22px\" '+(orOn(t)?'checked':'')+'> <span><b>Aturan ORADO</b> · The Law of Domino 101 (2026)</span></label><p class=\"leg\">Grup/liga: 1 partai = 1 set sampai 101. Babak gugur: Best of 3. Penalti ditambahkan ke tim lawan, Apollo, 7 balak, balak pembuka mulai dari 0 tiap set. Penghitung skor & pelanggaran mengikuti aturan ini.</p>'+(t.format!=='league'?'<label style=\"display:flex;gap:8px;align-items:center;color:var(--ink)\"><input id=\"sOrF5\" type=\"checkbox\" style=\"width:22px;min-height:22px\" '+(t.orado&&t.orado.f5?'checked':'')+'> Final Best of 5 (opsional)</label>':'')+'</div>'+")
R("if($('sKoSets'))t.koSets=$('sKoSets').value;",
  "if($('sKoSets'))t.koSets=$('sKoSets').value;if($('sOr')){var orx=$('sOr').checked;if(orx||t.orado)t.orado={on:orx,f5:!!($('sOrF5')&&$('sOrF5').checked)};if(orx&&t.format!=='league')t.koSets='bo3';}")
R("fm.push(['Babak gugur',e(KOS[koMode(t)])","if(orOn(t))fm.push(['Aturan','ORADO · The Law of Domino 101 (2026)'+(t.orado.f5?' · final Best of 5':'')]);fm.push(['Babak gugur',e(KOS[koMode(t)])")
# ---- penghitung ----
R("if(x.ko&&koMode(t)!=='1'){toast('Penghitung skor belum mendukung KO","if(x.ko&&koMode(t)!=='1'&&!orOn(t)){toast('Penghitung skor belum mendukung KO")
R("(ko&&koMode(t)!=='1'?'':'<button class=\"sec\" data-calc","(ko&&koMode(t)!=='1'&&!orOn(t)?'':'<button class=\"sec\" data-calc")
R("d.r=x.m.rd.r.map(function(y){return {a:+y[0]||0,b:+y[1]||0,k:y[2]==null?null:+y[2]};});skxBkRe(d);",
  "d.r=x.m.rd.r.map(function(y){var z={a:+y[0]||0,b:+y[1]||0,k:y[2]==null?null:+y[2]};if(y[3]!=null)z.s=+y[3];if(y[4]){z.x=y[4];z.w=y[5]||'';}return z;});if(!x.m.rd.o)skxBkRe(d);")
R("SKX={t:t.id,id:id,ko:x.ko,key:key,d:d,ed:-1,busy:false};","SKX={t:t.id,id:id,ko:x.ko,key:key,d:d,ed:-1,busy:false,or:orOn(t)?orMode(t,x):null};if(SKX.or)orBkRe(d);")
R("<b>PENGHITUNG SKOR</b>","<b>PENGHITUNG SKOR'+(orOn(t)?' · ORADO':'')+'</b>")
R("<div class=\"skx-tmc\"><button class=\"sec\" data-skx=\"reset\">RESET</button></div>","<div class=\"skx-tmc\"><button class=\"sec\" data-skx=\"reset\">RESET</button>'+(orOn(t)?'<button class=\"sec or-wt\" data-skx=\"wto\">+11 LEWAT 30 DTK</button>':'')+'</div>")
R("<button class=\"ghost\" data-skx=\"edc\" id=\"skxEdc\" style=\"display:none\">Batal koreksi</button></div>'+",
  "<button class=\"ghost\" data-skx=\"edc\" id=\"skxEdc\" style=\"display:none\">Batal koreksi</button></div>'+(orOn(t)?'<div class=\"or-hp\"><button class=\"sec sm\" data-skx=\"x2\">×2 Habis dua ujung</button><button class=\"sec sm\" data-skx=\"p50\">+50 Balak sempurna</button><button class=\"sec sm\" data-skx=\"b7\">7 Balak / seri lengkap</button></div>':'')+")
R("else if(a==='add')skxAdd();","else if(a==='x2'||a==='p50')orHelp(a);else if(a==='b7')orBalak7();else if(a==='wto')orForm(null,'o10');else if(a==='add')skxAdd();")
R("function skxBkNext(r){","function skxBkNext(r){if(SKX&&SKX.or)return orBkNext(r);")
R("function skxBkRe(d){","function skxBkRe(d){if(SKX&&SKX.or)return orBkRe(d);")
R(" dnDraw();var sn=$('sktSnd');"," orDraw();dnDraw();var sn=$('sktSnd');")
R("async function skxAdd(){if(!SKX)return;var v=skxRead();if(!v)return;",
  "async function skxAdd(){if(!SKX)return;var v=skxRead();if(!v)return;\n if(SKX.or){var C0=orNow();if(SKX.ed>=0){var o0=SKX.d.r[SKX.ed];if(o0&&o0.x){toast('Baris khusus tidak bisa dikoreksi. Hapus lalu catat ulang.',3500);return;}v.s=o0?(+o0.s||0):0;}else{if(C0&&C0.done){toast('Partai sudah selesai. Ketuk SELESAI · RINGKASAN.',3500);return;}v.s=C0?C0.cur:0;}}")
R("function skxSummary(){if(!SKX)return;","function skxSummary(){if(!SKX)return;if(SKX.or)return orSummary();")
R("function skxRdOk(m,a,b){var d=m&&m.rd;","function skxRdOk(m,a,b){var d=m&&m.rd;if(d&&d.o)return !!(m.st==='done'&&Array.isArray(d.r)&&d.res&&+d.res[0]===+m.sa&&+d.res[1]===+m.sb&&(!a||!d.a||d.a===a)&&(!b||!d.b||d.b===b));")
R("skxHistTable(r,d.bk,false)+","skxHistTable(r,d.bk,false)+(d.o&&d.sets?'<p class=\"leg\">ORADO · '+d.sets.map(function(z,i){return 'Set '+(i+1)+': '+z[0]+'–'+z[1]+(z[4]?' (Apollo)':'');}).join(' · ')+'</p>':'')+")
# ---- pelanggaran ----
R("function dnDraw(){var box=$('dnBox');if(!box||!SKX)return;","function dnDraw(){var box=$('dnBox');if(!box||!SKX)return;if(SKX.or)return orDnDraw();")
R("function dnForm(vid){if(guard()||!SKX)return;","function dnForm(vid){if(guard()||!SKX)return;if(SKX.or)return orForm(vid);")
R("function dnSettings(){var t=cur();if(!t)return;","function dnSettings(){var t=cur();if(!t)return;if(orOn(t))return orRules();")
R("function dnCardLine(t,m,a,b){if(!t||!m)return '';","function dnCardLine(t,m,a,b){if(!t||!m)return '';if(orOn(t))return orCardLine(t,m,a,b);")
R("(v.sanksi==='denda'?' '+dnFmt(+v.tot||0)+(v.n>1?' ('+v.n+'×)':''):'')","(v.sanksi==='denda'?(v.or?' ORADO'+(v.tot?' +'+v.tot+' lawan':''):' '+dnFmt(+v.tot||0)+(v.n>1?' ('+v.n+'×)':'')):'')")
R("if(!(await confirmBox('Hapus catatan denda \"'+v.kind+(v.n>1?' ×'+v.n:'')+'\" ('+dnFmt(+v.tot||0)+' poin)?','Hapus')))return;",
  "if(!(await confirmBox(v.or?'Hapus catatan pelanggaran \"'+v.kind+'\"? Skor dan status set dihitung ulang.':'Hapus catatan denda \"'+v.kind+(v.n>1?' ×'+v.n:'')+'\" ('+dnFmt(+v.tot||0)+' poin)?','Hapus')))return;")
R("save();toast('Catatan denda dihapus.');dnDraw();","save();toast(v.or?'Catatan pelanggaran dihapus.':'Catatan denda dihapus.');if(SKX&&SKX.or)skxDraw();else dnDraw();")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
