# T39: aturan ORADO disesuaikan dengan THE LAW OF DOMINO 101 Revisi II (19 September 2026) (di atas T38)
# pakai: python3 apply_t39.py <index-t38> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R("(ORADO) 2026, Revisi I.","(ORADO) 2026, Revisi II (19 September 2026).")
R("ORADO 2026 (Revisi I)","ORADO 2026 (Revisi II)")
# Psl 12d: Apollo tidak berlaku di ronde pertama, juga bila 101/kemenangan ronde pertama itu datang dari penalti
R("function orCalc(t,x,d,mode){","/* nomor ronde saat pelanggaran dicatat (dari catatan otomatis); 0 = tidak diketahui */\nfunction orVr(v){var m=/Ronde (\\d+)/.exec(String(v&&v.note||''));return m?+m[1]:0;}\nfunction orCalc(t,x,d,mode){")
R("pa=0,pb=0,f=null;","pa=0,pb=0,f=null,lr={a:0,b:0},un={a:0,b:0};")
R("if(e.side==='a')pb+=e.give;else pa+=e.give;","if(e.side==='a')pb+=e.give;else pa+=e.give;if(e.give){var ben=e.side==='a'?'b':'a';lr[ben]=Math.max(lr[ben],orVr(v));if(!orVr(v))un[ben]=1;}")
R("f={why:e.pp3?'pp3':'berat3',w:e.side==='a'?'b':'a'};","f={why:e.pp3?'pp3':'berat3',w:e.side==='a'?'b':'a',vr:orVr(v)};")
R("o.apo=f.why!=='balak7'&&o[ls]===0&&R.length>=1;}","o.apo=f.why!=='balak7'&&o[ls]===0&&(f.vr?f.vr>=2:R.length>=1);if(!o.apo&&o[ls]===0)o.nap=f.why==='balak7'?'b7':'r1';}")
R("o.apo=lo===0&&(R.length>=2||(R.length>=1&&pw>0));}","o.apo=lo===0&&(R.length>=2||(R.length>=1&&pw>0&&(lr[o.w]>=2||!!un[o.w])));if(lo===0&&!o.apo)o.nap='r1';}")
# penjelasan di layar, ringkasan, dan pemberitahuan
R("/* tampilan penghitung */","function orNap(o){return o.nap==='b7'?'Lawan 0, tetapi Apollo tidak berlaku untuk 7 balak / seri lengkap (Psl 8e): dihitung 1 set.':o.nap==='r1'?'Lawan 0, tetapi menang di ronde pertama: Apollo tidak berlaku (Psl 12d), dihitung 1 set.':'';}\n/* tampilan penghitung */")
R("(o.i===C.cur&&!C.done?'berjalan':''))+'</em></div>';","(o.i===C.cur&&!C.done?'berjalan':''))+'</em></div>'+(o.nap&&C.mode!=='one'?'<div class=\"or-pn\">ⓘ '+orNap(o)+'</div>':'');")
R("' · <b>APOLLO</b>'+(SKX.or!=='one'?' (2 set)':''):'')","' · <b>APOLLO</b>'+(SKX.or!=='one'?' (2 set)':''):o.nap&&SKX.or!=='one'?'<br><small>'+orNap(o)+'</small>':'')")
R("function orDraw(){if(!SKX||!SKX.or)return;var C=orNow();if(!C)return;","""function orDraw(){if(!SKX||!SKX.or)return;var C=orNow();if(!C)return;
 var nw=C.sets.filter(function(o){return o.w;}),lw=nw[nw.length-1];if(SKX.nw!=null&&nw.length>SKX.nw&&C.mode!=='one'&&!C.err){if(lw.apo)toast('🏆 APOLLO! Tim '+(lw.w==='a'?'Merah':'Biru')+' menang 2 set sekaligus.',5000,true);else if(lw.nap)toast('Set '+(lw.i+1)+' untuk Tim '+(lw.w==='a'?'Merah':'Biru')+'. '+orNap(lw),7000,true);}SKX.nw=nw.length;""")
R("×2 Habis dua ujung</button>","×2 Dua ujung / kalah beradu</button>",2)
R("Apollo: menang set saat lawan 0 = 2 set (tidak berlaku bila 101 di ronde pertama atau menang 7 balak).</p>","Set dan pelanggaran dihitung ulang dari nol di setiap set.</p>'+\n  '<p class=\"leg\"><b>Apollo (Psl 12d).</b> Menang set saat lawan masih 0 = langsung 2 set, juga bila menang karena penalti lawan. Tidak berlaku bila menang di ronde pertama atau karena 7 balak / 1 seri lengkap. Catat skor ronde demi ronde: 101 yang diisi sekaligus dibaca sebagai ronde pertama.</p>'+\n  '<p class=\"leg\"><b>Poin ronde (Psl 12).</b> Habis batu: jumlah titik sisa tim yang kalah. Habis dua ujung cocok: ×2. Habis balak sempurna: +50. Balak kosong mati dihitung 13 titik (Psl 8f).</p>'+\n  '<p class=\"leg\"><b>Beradu / macet (Psl 12b).</b> Titik penutup lebih kecil dari setiap lawan: penutup mendapat titik semua pemain. Sama dengan lawan terendah: lawan mendapat titik tim penutup. Lebih besar dari salah satu lawan: lawan mendapat 2× titik semua pemain.</p>")
R(".or-hp{margin:0 0 10px}",".or-hp{margin:0 0 10px}#skx .or-pn{background:#fff6e0;border:1px solid #f0d58a;color:#6b4b1f;border-radius:10px;padding:6px 10px}.kp-x button{line-height:1.15;padding:6px 8px;font-size:14px}")
open(dst,'w',encoding='utf-8').write(s)
