# T9: RESET timer langsung berjalan lagi + suara peringatan 10 detik (bunyi pemanggilan meja).
# python3 dev/t9/apply_t9.py index.html index-t9-timer.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
# tombol RESET: kembali ke durasi penuh lalu langsung berjalan
R("else if(a==='reset')sktReset();","else if(a==='reset'){sktReset();sktStart();}")
# mulai: penanda peringatan 10 detik dikosongkan
R("function sktStart(){if(SKT.run||SKT.over)return;SKT.left=SKT.dur*1000;","function sktStart(){if(SKT.run||SKT.over)return;SKT.w=false;SKT.left=SKT.dur*1000;")
# peringatan sekali saat sisa 10 detik: bunyi pembuka pemanggilan meja (pengaturan Suara pemanggil)
R(" if(skxPref().snd){try{beep();navigator.vibrate&&navigator.vibrate([250,120,250]);}catch(e){}}}\n sktDraw();}",
  " if(skxPref().snd){try{beep();navigator.vibrate&&navigator.vibrate([250,120,250]);}catch(e){}}}\n else if(SKT.run&&!SKT.w&&SKT.end-sktNow()<=10000){SKT.w=true;if(skxPref().snd)sktWarn();}\n sktDraw();}\n"
  "/* T9: suara peringatan 10 detik = bunyi pembuka pemanggilan meja (Lainnya → Suara pemanggil); bila diatur 'Tanpa', pakai Ding-dong */\n"
  "function sktWarn(){try{var k=vCfg().chime;chime(k==='tanpa'?'dingdong':k);navigator.vibrate&&navigator.vibrate(200);}catch(e){}}")
R("SKT.run?'':'Tekan RESET untuk mengulang'","SKT.run?'':'Tekan RESET untuk mulai lagi'")
# ---- input skor cukup satu tim (yang kosong = 0) ----
R("""if(!/^\\d+$/.test(a)||!/^\\d+$/.test(b)){toast(a===''||b===''?'Isi skor putaran Merah dan Biru (boleh 0).':'Skor harus angka bulat, tanpa minus atau koma.',3500);return null;}""",
  """if(a===''&&b===''){toast('Isi skor putaran minimal satu tim.',3500);return null;}if(a==='')a='0';if(b==='')b='0';
 if(!/^\\d+$/.test(a)||!/^\\d+$/.test(b)){toast('Skor harus angka bulat, tanpa minus atau koma.',3500);return null;}""")
R("return {a:+a,b:+b,k:SKX.d.bk?(+k||0):null};}","return {a:+a,b:+b,k:SKX.d.bk?(SKX.d.bka?1:(+k||0)):null};}")
R('placeholder="skor" aria-label="Skor putaran Tim Merah"','placeholder="0" aria-label="Skor putaran Tim Merah"')
R('placeholder="skor" aria-label="Skor putaran Tim Biru"','placeholder="0" aria-label="Skor putaran Tim Biru"')
R("Isi skor Merah & Biru lalu ketuk Tambah putaran.","Isi skor Merah dan/atau Biru (yang kosong = 0) lalu ketuk Tambah putaran.")
# ---- Balak berjalan: pilihan OTOMATIS (+1 balak tiap input skor; input denda/pelanggaran tidak dihitung) ----
R("p.bk=!!p.bk;return p;}","p.bk=!!p.bk;p.bka=!!p.bka;return p;}")
R("bk:skxPref().bk,r:[],at:Date.now()};","bk:skxPref().bk,bka:skxPref().bka,r:[],at:Date.now()};")
R("d.bk=!!x.m.rd.bk;","d.bk=!!x.m.rd.bk;d.bka=!!x.m.rd.ba;")
R("bk:!!d.bk,r:d.r.map(","bk:!!d.bk,ba:d.bk&&d.bka?1:undefined,r:d.r.map(")
R('<span>BALAK BERJALAN: <b id="skxBkT">OFF</b></span></label>','<span>BALAK BERJALAN: <b id="skxBkT">OFF</b></span></label><label class="skx-sw skx-bka" id="skxBaL"><input type="checkbox" id="skxBa"><span>OTOMATIS <small>(+1 balak tiap input skor)</small></span></label>')
R("$('skxBk').checked=!!d.bk;","$('skxBa').onchange=function(){SKX.d.bka=this.checked;skxPrefSet('bka',this.checked);skxPersist();skxDraw();};$('skxBk').checked=!!d.bk;")
R("$('skxBkT').textContent=d.bk?'ON':'OFF';$('skxBkIn').style.display=d.bk?'':'none';",
  "$('skxBkT').textContent=d.bk?(d.bka?'ON · OTOMATIS':'ON'):'OFF';$('skxBkIn').style.display=d.bk&&!d.bka?'':'none';$('skxBaL').style.display=d.bk?'':'none';$('skxBa').checked=!!d.bka;")
# koreksi putaran di mode otomatis: jumlah balak putaran itu tidak berubah
R("if(!SKX.d.bk)v.k=o.k;r[SKX.ed]=v;","if(!SKX.d.bk||SKX.d.bka)v.k=o.k;r[SKX.ed]=v;")
R(".skx-sw{display:flex;",".skx-bka{font-size:13px;min-height:34px;padding-left:4px}.skx-bka small{font-weight:600;opacity:.75}\n.skx-sw{display:flex;")
open(dst,'w',encoding='utf-8').write(s);print('ok')
