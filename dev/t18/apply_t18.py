# T18: kolom "Catatan (opsional)" di form pelanggaran/denda dihapus; catatan otomatis = ronde yang sedang berjalan
#      ("Ronde n"; ORADO: ronde di set berjalan), ditampilkan di judul form. Koreksi mempertahankan catatan lama.
# python3 dev/t18/apply_t18.py index.html index-t18-ronde.html
import sys
src,dst=sys.argv[1],sys.argv[2];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
R("""'<label>Catatan (opsional)</label><input id="dnNote" maxlength="140" value="'+esc(E&&E.note||'')+'" placeholder="mis. ronde 3">'""",
  """'<input id="dnNote" type="hidden" value="'+esc(E?E.note||'':skxRondeNow())+'">'""",2)
R("(E?'Koreksi denda':'Catat denda')+'</h3>'","(E?'Koreksi denda':'Catat denda')+(E?(E.note?' · '+esc(E.note):''):' · '+skxRondeNow())+'</h3>'")
R("(E?'Koreksi pelanggaran':'Catat pelanggaran')+' · Set '+((E?+E.os||0:C.cur)+1)+'</h3>'",
  "(E?'Koreksi pelanggaran':'Catat pelanggaran')+' · Set '+((E?+E.os||0:C.cur)+1)+(E?(E.note?' · '+esc(E.note):''):' · '+skxRondeNow())+'</h3>'")
R("function skxClearIn(){","""/* T18: ronde yang sedang berjalan (untuk catatan pelanggaran/denda otomatis) */
function skxRondeNow(){if(!SKX)return '';var d=SKX.d,n;if(SKX.or){var C=orNow();n=(C?d.r.filter(function(y){return (+y.s||0)===C.cur;}).length:d.r.length)+1;}else n=d.r.length+1;return 'Ronde '+n;}
function skxClearIn(){""")
open(dst,'w',encoding='utf-8').write(s);print('ok')
