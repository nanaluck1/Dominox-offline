import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'konflik.js'),encoding='utf-8').read()
def R(a,b):
    global s
    c=s.count(a);assert c==1,(c,a[:80]);s=s.replace(a,b)
R("try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}",mod+"\ntry{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}")
# basis hasil saat sigInit
R("function sigInit(t){var room=t.sync.room,it=syItems(t),S={};Object.keys(it).forEach(function(k){S[k]=h32(JSON.stringify(it[k]));});",
  "function sigInit(t){var room=t.sync.room,it=syItems(t),S={};Object.keys(it).forEach(function(k){S[k]=h32(JSON.stringify(it[k]));});(t.matches||[]).forEach(function(m){S['r|'+m.id]=kfRh(m);});[t.ko,t.kop].concat(t.kos||[]).forEach(function(K){kfAllKO(K).forEach(function(m){S['r|'+m.id]=kfRh(m);});});")
# kirim basis
R("pl.m=batches[b].map(function(k){return D.it[k];});","pl.m=batches[b].map(function(k){return D.it[k];});var S0=sigLoad(room),KC=kfLoad()[t.id]||{};pl.mb={};pl.m.forEach(function(m){if(KC['m:'+m.id])pl.mb[m.id]=kfRh(m);else if(S0['r|'+m.id]!==undefined)pl.mb[m.id]=S0['r|'+m.id];});")
R("if(!pl.m.length)delete pl.m;var id=await rpc('dxo_push'","if(pl.k){pl.kb={};Object.keys(pl.k).forEach(function(k){var tg=kfTag(k);kfAllKO(pl.k[k]).forEach(function(m){if(KC['k:'+tg+':'+m.id])pl.kb[m.id]=kfRh(m);else if(S0['r|'+m.id]!==undefined)pl.kb[m.id]=S0['r|'+m.id];});});}\n  if(!pl.m.length)delete pl.m;var id=await rpc('dxo_push'")
R("sent.forEach(function(k){S[k]=D.ch[k];});","sent.forEach(function(k){S[k]=D.ch[k];});(pl.m||[]).forEach(function(m){S['r|'+m.id]=kfRh(m);});if(pl.k)Object.keys(pl.k).forEach(function(k){kfAllKO(pl.k[k]).forEach(function(m){S['r|'+m.id]=kfRh(m);});});")
# terima: partai grup
R("function syApply(t,pl){","function syApply(t,pl,dev){var kfSrc='HP '+String(dev||'?').slice(-4);")
R("  if(L&&un(k)&&mWhen(L)>mWhen(m))return;if(L){Object.keys(L).forEach(function(q){delete L[q];});Object.assign(L,m);}else{t.matches=t.matches||[];t.matches.push(m);}S[k]=h32(JSON.stringify(m));hit++;});",
  "  if(L){var dd=kfDecide(L,m,pl.mb?pl.mb[m.id]:undefined);if(dd==='keep')return;if(dd==='conflict'){kfAdd(t,'m:'+m.id,L,m,kfSrc);S['r|'+m.id]=kfRh(m);hit++;return;}if(dd==='legacy'&&un(k)&&mWhen(L)>mWhen(m))return;}\n  if(L){Object.keys(L).forEach(function(q){delete L[q];});Object.assign(L,m);}else{t.matches=t.matches||[];t.matches.push(m);}S[k]=h32(JSON.stringify(m));S['r|'+m.id]=kfRh(m);kfDel(t,'m:'+m.id);hit++;});")
# terima: bagan KO per partai
R("  if(L&&v&&un(k)&&kMax(L)>kMax(v))return;",
  """  if(L&&v&&L.rounds&&v.rounds&&pl.kb){var lm={},la=kfAllKO(L),va=kfAllKO(v);la.forEach(function(x){lm[x.id]=x;});
   if(la.length===va.length&&va.every(function(x){return lm[x.id];})){var tg=kfTag(k),any=0;
    va.forEach(function(R2){var x=lm[R2.id],dd=kfDecide(x,R2,pl.kb[R2.id]);if(dd==='keep')return;
     if(dd==='conflict'){kfAdd(t,'k:'+tg+':'+R2.id,x,R2,kfSrc,tg);S['r|'+R2.id]=kfRh(R2);any++;return;}
     if(dd==='legacy'&&mWhen(x)>=mWhen(R2))return;Object.keys(x).forEach(function(q){delete x[q];});Object.assign(x,R2);S['r|'+R2.id]=kfRh(R2);kfDel(t,'k:'+tg+':'+R2.id);any++;});
    Object.keys(v).forEach(function(q){if(q!=='rounds'&&q!=='third')L[q]=v[q];});S[k]=h32(JSON.stringify(v));if(any)hit++;return;}}
  if(L&&v&&un(k)&&kMax(L)>kMax(v))return;""")
R("rows.forEach(function(r){if(r.dev!==devId())got+=syApply(t,r.payload);","rows.forEach(function(r){if(r.dev!==devId())got+=syApply(t,r.payload,r.dev);")
R("for(var i=0;i<T.length;i++){var t=T[i];await syPush(t);","for(var i=0;i<T.length;i++){var t=T[i];try{kfInitBase(t);}catch(e){}await syPush(t);")
# terima file
R("else rm.forEach(function(m){var x=byId[m.id];","else rm.forEach(function(m){var x=byId[m.id];if(!kfPend(x)&&kfRh(x)!==kfRh(m)){if(!kfPend(m)||mWhen(m)>mWhen(x)){kfAdd(L,'m:'+m.id,x,m,'File dari HP lain');st.konf=(st.konf||0)+1;}return;}")
R("ra.forEach(function(m){var x=lk[m.id];if(mWhen(m)>mWhen(x)){","ra.forEach(function(m){var x=lk[m.id];if(!kfPend(x)&&kfRh(x)!==kfRh(m)){if(!kfPend(m)||mWhen(m)>mWhen(x)){kfAdd(L,'k:ko:'+m.id,x,m,'File dari HP lain','ko');st.konf=(st.konf||0)+1;}return;}if(mWhen(m)>mWhen(x)){")
R("allp(R.kop).forEach(function(m){var x=lkp[m.id];if(x&&mWhen(m)>mWhen(x)){","allp(R.kop).forEach(function(m){var x=lkp[m.id];if(x&&!kfPend(x)&&kfRh(x)!==kfRh(m)){if(!kfPend(m)||mWhen(m)>mWhen(x)){kfAdd(L,'k:kop:'+m.id,x,m,'File dari HP lain','kop');st.konf=(st.konf||0)+1;}return;}if(x&&mWhen(m)>mWhen(x)){")
R("all(K).forEach(function(m){var x=lk[m.id];if(x&&mWhen(m)>mWhen(x)){","all(K).forEach(function(m){var x=lk[m.id];if(x&&!kfPend(x)&&kfRh(x)!==kfRh(m)){if(!kfPend(m)||mWhen(m)>mWhen(x)){kfAdd(L,'k:kos'+z+':'+m.id,x,m,'File dari HP lain','kos'+z);st.konf=(st.konf||0)+1;}return;}if(x&&mWhen(m)>mWhen(x)){")
R("return st;}","if(st.konf)st.note.push(st.konf+' konflik skor — nilai di HP ini dipertahankan. Buka peringatan ⚠ untuk memilih.');return st;}")
# tampilan
R("if(OPS.cur&&V!=='ops')h=opBanner()+h;","if(t&&V!=='ops'&&V!=='audit')h=kfBanner(t)+h;if(OPS.cur&&V!=='ops')h=opBanner()+h;")
R("try{opBind();}catch(e){}}","try{opBind();}catch(e){}[].forEach.call(document.querySelectorAll('[data-konf]'),function(el){el.onclick=kfDialog;});}")
R("operator_pin:'PIN operator'};","operator_pin:'PIN operator',konflik_skor:'Konflik skor',konflik_selesai:'Konflik diputuskan'};")
R("window.__dxo={","window.__dxo={conflicts:function(){var t=cur();if(!t)return [];kfPrune(t);return kfList(t);},")
R("if(k==='K:ko')t.ko=v;else if(k==='K:kop')t.kop=v;else{t.kos=t.kos||[];t.kos[+k.split(':')[2]]=v;}S[k]=h32(JSON.stringify(v));hit++;});",
  "if(k==='K:ko')t.ko=v;else if(k==='K:kop')t.kop=v;else{t.kos=t.kos||[];t.kos[+k.split(':')[2]]=v;}S[k]=h32(JSON.stringify(v));kfAllKO(v).forEach(function(m){S['r|'+m.id]=kfRh(m);});hit++;});")
R("<p class=\"leg\">Gabungkan: peserta baru ditambah, hasil pertandingan memakai yang paling akhir diisi di HP mana pun.</p>","<p class=\"leg\">Gabungkan: peserta baru ditambah, hasil baru diterima. Bila skor partai yang sama berbeda di kedua HP, skor di HP ini dipertahankan dan muncul peringatan konflik untuk dipilih.</p>")
R("msgs.push('🔄 '+R.name+': '+st.newRes+' hasil baru, '+st.upd+' diperbarui'","msgs.push('🔄 '+R.name+': '+st.newRes+' hasil baru, '+st.upd+' diperbarui'+(st.konf?', '+st.konf+' konflik skor':'')")
R("msgs.push('🗺️ Hasil '+zName(L,o.fromZone)+': '+stz.newRes+' hasil baru, '+stz.upd+' diperbarui');","msgs.push('🗺️ Hasil '+zName(L,o.fromZone)+': '+stz.newRes+' hasil baru, '+stz.upd+' diperbarui'+(stz.konf?', '+stz.konf+' konflik skor':''));")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
