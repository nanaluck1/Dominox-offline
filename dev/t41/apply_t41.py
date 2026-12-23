# T41: babak gugur 1 set dengan Aturan ORADO (di atas T40)
# pakai: python3 apply_t41.py <index-t40> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R("if(orx&&t.format!=='league'&&t.koSets!=='2')t.koSets='bo3';","")
R("+(k==='1'&&orOn(t)?' disabled':'')+","+")
R("{'1':'1 partai (skor langsung)'","{'1':'1 set / 1 partai (skor langsung)'")
R("[].forEach.call(k.options,function(o){if(o.value==='1')o.disabled=on;});if(on&&k.value==='1')k.value='bo3';","if(on&&k.value==='1'){k.value='bo3';toast('Babak gugur diatur ke Best of 3 sesuai peraturan ORADO. Bisa diganti ke 1 set atau 2 set.',5000);}")
R("Best of 3 (sesuai peraturan) atau 2 set, pilih di atas.","Best of 3 (sesuai peraturan), 2 set, atau 1 set, pilih di atas.")
R("koMode(t)==='2'?'2':'bo3';}","koMode(t)==='2'?'2':koMode(t)==='1'?'one':'bo3';}\n/* kartu KO memakai kolom per set? (final Best of 5 tetap per set walau babak lain 1 set) */\nfunction koGrid(t,m){return koMode(t)!=='1'||!!(orOn(t)&&t.orado.f5&&orFinal(t,m.id));}")
R("(ko&&koMode(t)!=='1'?setGrid(","(ko&&koGrid(t,m)?setGrid(")
# KO 1 set: harus ada pemenang set (101 / penalti / 7 balak)
R("var s1=C.sets[0]||{A:0,B:0};if(SKX.or==='one'&&!s1.w)","var s1=C.sets[0]||{A:0,B:0};if(SKX.or==='one'&&x.ko&&!C.done&&!block)block='Belum ada tim yang mencapai 101. Babak gugur harus ada pemenangnya.';if(SKX.or==='one'&&!s1.w&&!x.ko)")
R("var win=SKX.or==='one'?","var win=SKX.or==='one'&&!C.winner?")
R("patch={st:'done',sa:o.A,sb:o.B,sets:null,w:null,agg:false};}\n else{var n=mode","patch={st:'done',sa:o.A+(ko&&o.w==='a'&&o.A===o.B?1:0),sb:o.B+(ko&&o.w==='b'&&o.A===o.B?1:0),sets:null,w:ko?C.winner:null,agg:false};}\n else{var n=mode")
R("(o.apo?' · APOLLO (2 set)':'')","(o.apo&&C.mode!=='one'?' · APOLLO (2 set)':'')")
R("s:C.cur+1,wa:C.wins.a,wb:C.wins.b,","s:C.cur+1,wa:SKX.or==='one'?0:C.wins.a,wb:SKX.or==='one'?0:C.wins.b,")
open(dst,'w',encoding='utf-8').write(s)
