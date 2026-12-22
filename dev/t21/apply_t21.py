# T21: layar publik — bagan > 32 tim digambar sebagai pohon (bracket), dipecah per bagian 16 tim + bagan 16 besar s.d. final.
# python3 dev/t21/apply_t21.py index.html index-t21-bagan128.html
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
# drawBracket: parameter SL = {sec:k} (bagian ke-k, 8 partai babak pertama) atau {top:1} (16 besar s.d. final)
R("function drawBracket(t,K0,sub){var K=K0||t.ko,R=resolveKO(t,K),OFF=0;while(OFF<R.rounds.length-1&&R.rounds[OFF].length>32)OFF++;if(OFF)R=Object.assign({},R,{rounds:R.rounds.slice(OFF)});",
  "function drawBracket(t,K0,sub,SL){var K=K0||t.ko,R=resolveKO(t,K),OFF=0,SEC=!!(SL&&SL.sec!=null);\n"
  " if(SEC){var i0=SL.sec*8,rr=[];for(var q=0;q<R.rounds.length;q++){var aq=R.rounds[q].slice(i0>>q,(i0+8)>>q);if(!aq.length)break;rr.push(aq);if(aq.length===1)break;}var fw=rr[rr.length-1][0];R={rounds:rr,third:null,champ:fw.res&&!fw.res.bye?fw.res.w:(fw.res&&fw.res.bye?fw.res.w:null),runner:null};}\n"
  " else{var LIM=SL&&SL.top?8:32;while(OFF<R.rounds.length-1&&R.rounds[OFF].length>LIM)OFF++;if(OFF)R=Object.assign({},R,{rounds:R.rounds.slice(OFF)});}")
R("  rtitle('FINAL',cxm);","  rtitle(SEC?roundName(K.size,NR+OFF).toUpperCase():'FINAL',cxm);")
R("x.font='800 22px Inter,sans-serif';x.fillText('🏆 JUARA',ccx,champY+42);",
  "x.font='800 22px Inter,sans-serif';x.fillText(SEC?'▶ KE '+roundName(K.size,NR+1+OFF).toUpperCase():'🏆 JUARA',ccx,champY+42);")
# TV: bagan besar → gambar per bagian + bagan akhir; daftar per babak tidak dipakai lagi
R("koList(t).forEach(function(o){if(o.K.size<=32)S.push({title:'Bagan'+(o.label?' '+o.label:''),html:'<div class=\"tv-br\"><img src=\"'+tvBr(t,o.K,o.label)+'\" alt=\"\"></div>'});});",
  "koList(t).forEach(function(o){var nm='Bagan'+(o.label?' '+o.label:'');if(o.K.size<=32){S.push({title:nm,html:'<div class=\"tv-br\"><img src=\"'+tvBr(t,o.K,o.label)+'\" alt=\"\"></div>'});return;}\n"
  "  var ns=o.K.size/16,lb=o.label?o.label+' · ':'';for(var k=0;k<ns;k++)S.push({title:nm+' · Bagian '+(k+1)+'/'+ns,html:'<div class=\"tv-br\"><img src=\"'+tvBr(t,o.K,'Bagan · '+lb+'Bagian '+(k+1)+' dari '+ns,{sec:k})+'\" alt=\"\"></div>'});\n"
  "  S.push({title:nm+' · 16 Besar – Final',html:'<div class=\"tv-br\"><img src=\"'+tvBr(t,o.K,'Bagan · '+lb+'16 Besar – Final',{top:1})+'\" alt=\"\"></div>'});});")
R("if(t.ko){var R=resolveKO(t),big=t.ko.size>32;if(big)R.rounds.forEach(","if(t.ko){var R=resolveKO(t),big=false;if(big)R.rounds.forEach(")
R("function tvBr(t,K,l){BRLV=true;try{return drawBracket(t,K,l).toDataURL('image/jpeg',.85);}finally{BRLV=false;}}",
  "function tvBr(t,K,l,SL){BRLV=true;try{return drawBracket(t,K,l,SL).toDataURL('image/jpeg',.85);}finally{BRLV=false;}}")
open(dst,'w',encoding='utf-8').write(s);print('ok',dst)
