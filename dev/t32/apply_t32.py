# T32: pengaturan & peserta yang diubah dari dua HP berakhir sama (di atas T31)
# pakai: python3 apply_t32.py <index-t31> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]);s=s.replace(a,b)
# Urutan server (nomor event) adalah kebenaran bersama. S['t|k'] = isi kolom k saat terakhir sama dengan server,
# S['e|…'] = nomor event terakhir yang menulisnya (kiriman sendiri maupun terima).
R("function sigLoad(room){","""function tHash(x){return x===undefined?'':h32(JSON.stringify(x));}
function tKeys(){var o={};[].forEach.call(arguments,function(M){Object.keys(M||{}).forEach(function(k){if(k!=='viol'&&k!=='violDel'&&k!=='sync')o[k]=1;});});return Object.keys(o);}
function tSKeys(S){var o={};Object.keys(S).forEach(function(q){if(q.indexOf('t|')===0)o[q.slice(2)]=1;});return o;}
function tBase(S,M){tKeys(M).forEach(function(k){S['t|'+k]=tHash(M[k]);});S.tb=1;}
function tChanged(S,M){return tKeys(M,tSKeys(S)).filter(function(k){return tHash(M[k])!==(S['t|'+k]||'');});}
function sigLoad(room){""")
R("S['rp|'+p.id]=h32(JSON.stringify(p));});SY.sig[room]=S;sigSave(room);}","S['rp|'+p.id]=h32(JSON.stringify(p));});tBase(S,it.T);SY.sig[room]=S;sigSave(room);}")
R("var S=sigLoad(room);if(S['P']===","var S=sigLoad(room);if(!S.tb&&S['T']&&S['T']===h32(JSON.stringify(syMeta(t)))){tBase(S,syMeta(t));sigSave(room);}if(S['P']===")
# kirim: sebutkan kolom yang benar-benar diubah
R("else if(k==='T')pl.t=D.it.T;","else if(k==='T'){pl.t=D.it.T;if(S0.tb)pl.tc=tChanged(S0,pl.t);tH={};tKeys(pl.t,tSKeys(S0)).forEach(function(q){tH[q]=tHash(pl.t[q]);});}")
R("sent=batches[b].slice();pl.m=","sent=batches[b].slice(),tH=null,pS=null;pl.m=")
R("if(!pl.m.length)delete pl.m;var id=await rpc(","if(!pl.m.length)delete pl.m;if(pl.p){pS={};pl.p.forEach(function(x){pS[x.id]=h32(JSON.stringify(x));});}var id=await rpc(")
R("var S=sigLoad(room);sent.forEach(function(k){S[k]=D.ch[k];});if(pl.p){var pids={};pl.p.forEach(function(x){pids[x.id]=1;S['rp|'+x.id]=h32(JSON.stringify(x));});",
"""var S=sigLoad(room);sent.forEach(function(k){S[k]=D.ch[k];if(k.indexOf('m:')!==0&&k!=='T'&&k!=='P')S['e|'+k]=id;});
  if(tH){(pl.tc||Object.keys(tH)).forEach(function(q){S['e|t|'+q]=id;});Object.keys(tH).forEach(function(q){S['t|'+q]=tH[q];});S.tb=1;}
  if(pl.p){var pids={};Object.keys(pS).forEach(function(x){pids[x]=1;if(S['rp|'+x]!==pS[x])S['e|p|'+x]=id;S['rp|'+x]=pS[x];});""")
# terima
R("function syApply(t,pl,dev){","function syApply(t,pl,dev,eid){eid=+eid||0;var old=function(k){return !!eid&&eid<(S['e|'+k]||0);};")
R("hh=syApply(t,r.payload,r.dev)","hh=syApply(t,r.payload,r.dev,r.id)")
R(" if(pl.mi){var keep={}"," if(pl.mi&&!old('MI')){var keep={}")
R("Object.keys(v).forEach(function(q){if(q!=='rounds'&&q!=='third')L[q]=v[q];});","if(!old(k))Object.keys(v).forEach(function(q){if(q!=='rounds'&&q!=='third')L[q]=v[q];});")
R("  if(L&&v&&un(k)&&kMax(L)>kMax(v))return;","  if(old(k)||(L&&v&&un(k)&&kMax(L)>kMax(v)))return;")
R("var pc=pApply(t,pl,S);","var pc=pApply(t,pl,S,eid);")
R("if(pl.w&&!un('W')){","if(pl.w&&!old('W')&&!un('W')){")
i=s.index(" if(pl.t){var VM=vmMerge(t,pl.t);");j=s.index("\n",i)
s=s[:i]+""" if(pl.t){var VM=vmMerge(t,pl.t),M0=syMeta(t),based=!!S.tb,uT=un('T'),tn=0;
  (pl.tc||tKeys(pl.t,M0)).forEach(function(k){if(k==='viol'||k==='violDel'||k==='sync'||k==='id'||['matches','ko','kop','kos','parts','wait'].indexOf(k)>=0)return;
   if(old('t|'+k))return;                                   /* kiriman HP ini lebih baru di server */
   var l=tHash(t[k]),r=tHash(pl.t[k]),loc=based?l!==(S['t|'+k]||''):uT;S['t|'+k]=r;S['e|t|'+k]=eid;
   if(loc||l===r)return;                                    /* belum terkirim: nanti dikirim dan menang */
   if(pl.t[k]===undefined)delete t[k];else t[k]=pl.t[k];tn++;});
  S.tb=1;if(vmSet(t,VM))tn++;if(tn)hit++;var M1=syMeta(t);S['T']=VM.sameR&&!tChanged(S,M1).length?h32(JSON.stringify(M1)):'';}"""+s[j:]
R("function pApply(t,pl,S){","function pApply(t,pl,S,eid){")
R("  out.push(pMerge(L,R));S['rp|'+R.id]=hr;chg++;});","""  /* diubah di dua HP: yang terakhir masuk server dipakai; kehadiran, bayar, DQ, pemain pengganti tetap digabung */
  var mine=hl!==S['rp|'+R.id]||(!!eid&&eid<(S['e|p|'+R.id]||0));out.push(mine?pMerge(L,R):pMerge(R,L));S['rp|'+R.id]=hr;chg++;});""")
open(dst,'w',encoding='utf-8').write(s)
