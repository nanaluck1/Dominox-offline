# T7: hapus fitur Preset Aturan. python3 dev/t7/apply_t7.py index.html index-t7-tanpapreset.html
# Bisa juga dipakai pada hasil T6/T6b (teks yang diganti sama).
import sys,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
# 1. tombol "Preset aturan" di Pengaturan → Format, grup & poin
m=re.findall(r"  '<button class=\"ghost\" type=\"button\" style=\"width:100%;margin-top:10px\" onclick=\"DX\.presets\(\)\">.*?Preset aturan'\+\(t\.preset\?' — '\+esc\(\(presets\(\)\[t\.preset\]\|\|\{\}\)\.name\|\|''\):''\)\+'</button>'\+\n",s)
assert len(m)==1,len(m);R(m[0],"")
# 2. blok fungsi preset (I. PRESET ATURAN): PRESET_KEYS, PRESET_DEF, presets(), DX.presets, presetSummary
a=s.index("/* ================= I. PRESET ATURAN ================= */\n");b=s.index("function presetSummary(");b=s.index("\n",b)+1
blk=s[a:b];assert blk.count("DX.presets=function")==1 and len(blk)<6000,len(blk);s=s[:a]+s[b:]
# 3. nama aksi yang sudah tidak ada
R("sponsors:1,presets:1,makeKOD:1","sponsors:1,makeKOD:1")
R("'sponsors','presets','seasonEdit'","'sponsors','seasonEdit'")
# DIPERTAHANKAN: kolom t.preset pada turnamen lama dan penggabungannya saat sinkron/terima file,
# serta localStorage dxo_presets (tidak dibaca lagi, tidak dihapus).
assert 'presets(' not in s and 'DX.presets' not in s and 'PRESET_' not in s and 'presetSummary' not in s
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
