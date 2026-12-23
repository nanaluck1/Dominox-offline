# T40: format KO "2 set" bisa dipakai bersama Aturan ORADO (di atas T39)
# pakai: python3 apply_t40.py <index-t39> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# Pengaturan: pilihan 2 set tidak lagi diubah menjadi Best of 3
R("if(orx&&t.format!=='league')t.koSets='bo3';","if(orx&&t.format!=='league'&&t.koSets!=='2')t.koSets='bo3';")
R("'<option value=\"'+k+'\"'+(koMode(t)===k?' selected':'')+'>'+KOS[k]","'<option value=\"'+k+'\"'+(koMode(t)===k?' selected':'')+(k==='1'&&orOn(t)?' disabled':'')+'>'+KOS[k]")
R("<input id=\"sOr\" type=\"checkbox\"","<input id=\"sOr\" type=\"checkbox\" onchange=\"DX.orTog(this.checked)\"")
R("Babak gugur: Best of 3. Penalti","Babak gugur: Best of 3 (sesuai peraturan) atau 2 set, pilih di atas. Penalti")
# mode partai
R("&&orFinal(t,x.m.id)?'bo5':'bo3';}","&&orFinal(t,x.m.id)?'bo5':koMode(t)==='2'?'2':'bo3';}\nfunction orMt(mode){return mode==='one'?'1 set':mode==='bo5'?'Best of 5':mode==='2'?'2 set':'Best of 3';}")
R("return mode==='bo5'?3:mode==='bo3'?2:1;}","return mode==='bo5'?3:mode==='bo3'||mode==='2'?2:1;}")
# selesai: cukup set menang; mode 2 set juga selesai setelah 2 set bila jumlah poin berbeda
R("S=0,maxS=0,err='';","S=0,maxS=0,err='',agg=null;\n function fin(){if(wins.a>=need||wins.b>=need)return true;if(mode!=='2'||sets.length!==2||wins.a!==1||wins.b!==1)return false;\n  var ta=sets[0].A+sets[1].A,tb=sets[0].B+sets[1].B;agg={a:ta,b:tb,w:ta>tb?'a':tb>ta?'b':null};return !!agg.w;}")
R("if(o.w&&(wins.a>=need||wins.b>=need)&&S<maxS&&!err)","if(o.w&&fin()&&S<maxS&&!err)")
R("var done=wins.a>=need||wins.b>=need,last=","var done=fin(),byAgg=done&&wins.a<need&&wins.b<need,last=")
R("winner:done?(wins.a>=need?'a':'b'):null,","winner:done?(byAgg?agg.w:wins.a>=need?'a':'b'):null,agg:agg,byAgg:byAgg,")
# tampilan
R("var mt=C.mode==='one'?'1 set':C.mode==='bo5'?'Best of 5':'Best of 3';","var mt=orMt(C.mode);")
R("(C.mode!=='one'?' '+C.wins.a+'–'+C.wins.b:'')+' · ketuk SELESAI","(C.byAgg?' · set 1–1, jumlah poin '+C.agg.a+'–'+C.agg.b:C.mode!=='one'?' '+C.wins.a+'–'+C.wins.b:'')+' · ketuk SELESAI")
R("ketuk SELESAI · RINGKASAN</div>':'')+orHist(d,C);","ketuk SELESAI · RINGKASAN</div>':'')+(C.mode==='2'&&C.agg&&!C.agg.w&&!C.done?'<div class=\"or-pn\">ⓘ Set 1–1 dan jumlah poin sama ('+C.agg.a+'–'+C.agg.b+'): mainkan set penentu.</div>':'')+orHist(d,C);")
R("'Partai '+(SKX.or==='bo5'?'Best of 5':'Best of 3')+' belum selesai","'Partai '+orMt(SKX.or)+' belum selesai")
R("(SKX.or==='one'?'1 set':SKX.or==='bo5'?'Best of 5':'Best of 3')+'</p>'","orMt(SKX.or)+'</p>'")
R("res='Set '+A+' – '+B;}","res='Set '+A+' – '+B;if(C.byAgg)warn='Set 1–1. Pemenang ditentukan jumlah poin: Merah '+C.agg.a+' – Biru '+C.agg.b+'.';}")
R("ta:undefined,agg:false,w:C.winner};}","ta:undefined,agg:!!C.byAgg,w:C.winner};}")
R("v.bo=C.need*2-1;","v.bo=C.mode==='2'?2:C.need*2-1;")
# kartu input skor: set 3 disembunyikan sampai benar-benar diperlukan
R("h+='<div class=\"sgr'+(i>=2?' s3':'')+'\"><span>Set '","h+='<div class=\"sgr'+(i>=2?' s3':'')+'\"'+(mode==='2'&&i===2&&x[0]==null?' style=\"display:none\"':'')+'><span>Set '")
R("var i3=card.querySelector('[data-s2a]');if(i3)i3.focus();","var i3=card.querySelector('[data-s2a]');if(i3){i3.closest('.sgr').style.display='';i3.focus();}")
R("if(koMode(cur())==='bo3'&&r.wa+r.wb===2&&sets[2]){sets[2]=null;}","if(((sg.dataset.mode==='bo3'&&r.wa+r.wb===2)||(sg.dataset.mode==='2'&&!r.decider))&&sets[2]){sets[2]=null;}")
R("DX.syNow=function(){","DX.orTog=function(on){var k=$('sKoSets');if(!k)return;[].forEach.call(k.options,function(o){if(o.value==='1')o.disabled=on;});if(on&&k.value==='1')k.value='bo3';};\nDX.syNow=function(){")
# baca skor dari foto: jangan mengisi set 3 yang tersembunyi
R("if(ia&&ia.value===''){","if(ia&&ia.value===''&&ia.closest('.sgr').style.display!=='none'){",2)
open(dst,'w',encoding='utf-8').write(s)
