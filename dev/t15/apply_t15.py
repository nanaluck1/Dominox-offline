# T15: ORADO "Pelanggaran lainnya (isi sendiri)": nama + poin untuk lawan + opsi dihitung pelanggaran berat.
# python3 dev/t15/apply_t15.py index.html index-t15-lainnya.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R(""" {id:'o14',name:'Pass palsu — sisa batu 3 atau kurang (kalah set)',ok:'pp3',cat:'Penalti permainan (Psl 10)',scope:'ind'}];""",
  """ {id:'o14',name:'Pass palsu — sisa batu 3 atau kurang (kalah set)',ok:'pp3',cat:'Penalti permainan (Psl 10)',scope:'ind'},
 {id:'o15',name:'Pelanggaran lainnya (isi nama & poin sendiri)',ok:'lain',cat:'Lainnya (aturan tambahan)',scope:'ind'}];""")
# hitung: berat hanya bila dicentang
R("""  else{e.give=+v.pts||y.pts||0;e.berat=true;e.txt='+'+e.give+' untuk lawan'+(y.end?' · ronde berakhir':'');}""",
  """  else if(v.ok==='lain'){e.give=+v.pts||0;e.berat=!!v.brt;e.txt=(e.give?'+'+e.give+' untuk lawan':'dicatat (tanpa poin)')+(e.berat?'':' · tidak dihitung berat');}
  else{e.give=+v.pts||y.pts||0;e.berat=true;e.txt='+'+e.give+' untuk lawan'+(y.end?' · ronde berakhir':'');}""")
# form
R("""  '<div id="dnPlW" hidden><select id="dnPl"></select></div>'+
  '<div class="dn-v">Akibat <b id="dnV"></b></div>'+""","""  '<div id="dnPlW" hidden><select id="dnPl"></select></div>'+
  '<div id="orLn" class="or-ln" style="display:none"><label>Nama pelanggaran</label><input id="orLnN" maxlength="80" placeholder="mis. Terlambat hadir di meja" value="'+esc(E&&E.ok==='lain'?E.kind||'':'')+'">'+
  '<label>Poin untuk lawan</label><input id="orLnP" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="mis. 11" value="'+(E&&E.ok==='lain'?(+E.pts||0):'')+'">'+
  '<label class="or-lnb"><input type="checkbox" id="orLnB"'+(!E||E.ok!=='lain'||E.brt?' checked':'')+'><span>Hitung sebagai pelanggaran berat<small>3 pelanggaran berat dalam 1 set = kalah set</small></span></label></div>'+
  '<div class="dn-v">Akibat <b id="dnV"></b></div>'+""")
R("""   var y=ty()||{},lw=st.side==='r'?'Biru':'Merah';$('dnV').textContent=y.ok==='ringan'?""",
  """   var y=ty()||{},lw=st.side==='r'?'Biru':'Merah';$('orLn').style.display=y.ok==='lain'?'':'none';
   if(y.ok==='lain'){var lp=parseInt($('orLnP').value,10)||0;$('dnV').textContent=(lp?'+'+lp+' poin untuk '+lw:'dicatat saja (0 poin)')+($('orLnB').checked?' · dihitung berat':'');return;}
   $('dnV').textContent=y.ok==='ringan'?""")
R("""  T.onchange=function(){pl();draw();vpLbl(T);};vpEnhance(T);pl();draw();b.querySelector('[data-c]').onclick=close;var sv=b.querySelector('[data-s]');""",
  """  T.onchange=function(){pl();draw();vpLbl(T);};vpEnhance(T);$('orLnP').oninput=draw;$('orLnB').onchange=draw;pl();draw();b.querySelector('[data-c]').onclick=close;var sv=b.querySelector('[data-s]');""")
R("""  sv.onclick=function(){if(sv.disabled)return;var y=ty();if(!y){toast('Pilih jenis pelanggaran.');return;}if(guard())return;sv.disabled=true;""",
  """  sv.onclick=function(){if(sv.disabled)return;var y=ty();if(!y){toast('Pilih jenis pelanggaran.');return;}
   var lN='',lP=0;if(y.ok==='lain'){lN=$('orLnN').value.trim();var lv=$('orLnP').value.trim();if(!lN){toast('Isi nama pelanggaran.',3000);$('orLnN').focus();return;}
    if(!/^\\d{1,3}$/.test(lv)){toast('Isi poin untuk lawan: angka 0 sampai 999.',3500);$('orLnP').focus();return;}lP=+lv;}
   if(guard())return;sv.disabled=true;""")
R("""tot:y.pts||0,pl:pk||'',plN:pk?String(p[pk]||''):'',note:$('dnNote').value.trim()};
   var V0=E?(t2.viol||[]).find(function(v){return v.id===E.id;}):null,id;""","""tot:y.pts||0,pl:pk||'',plN:pk?String(p[pk]||''):'',note:$('dnNote').value.trim()};
   if(y.ok==='lain'){o.kind=lN;o.pts=lP;o.tot=lP;o.brt=$('orLnB').checked?1:0;}else delete o.brt;
   var V0=E?(t2.viol||[]).find(function(v){return v.id===E.id;}):null,id;
   if(V0&&y.ok!=='lain')delete V0.brt;""")
# daftar aturan
R("""(y.ok==='ringan'?'peringatan; ke-2 dalam 1 set = +11 lawan & dihitung 1 berat':y.ok==='pp3'?""","""(y.ok==='ringan'?'peringatan; ke-2 dalam 1 set = +11 lawan & dihitung 1 berat':y.ok==='lain'?'nama & poin untuk lawan diisi sendiri (antisipasi perubahan aturan); bisa dihitung berat':y.ok==='pp3'?""")
R("\n</style>\n</head>","""
/* ---- Pelanggaran lainnya ORADO (patch T15) ---- */
.or-ln{background:var(--panel);border:1px dashed var(--ln2);border-radius:12px;padding:4px 12px 10px;margin-top:8px}
.or-lnb{display:flex;align-items:flex-start;gap:8px;margin-top:10px;font-weight:700;color:var(--ink)}.or-lnb input{width:20px;height:20px;min-height:0;margin-top:1px;flex:0 0 20px}.or-lnb span{flex:1}.or-lnb small{display:block;font-weight:500;font-size:12.5px;color:var(--mut)}
</style>
</head>""")
open(dst,'w',encoding='utf-8').write(s);print('ok')
