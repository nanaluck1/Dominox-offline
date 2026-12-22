# T26: server pindah dari Supabase ke Cloudflare Worker + D1 (server/cloudflare/worker.js)
# pakai: python3 apply_t26.py <index.html> <k.html> <out-index> <out-k> <API_URL>
import sys
src,ksrc,dst,kdst,API=sys.argv[1:6]
API=API.rstrip('/')
s=open(src,encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,('tidak unik/tidak ada',a[:80]);s=s.replace(a,b)
# alamat server baru (fungsi & bentuk permintaan sama dengan sebelumnya)
R("var SB_URL='https://zocclokxegjkkxfarkfl.supabase.co',","var API_URL='"+API+"',SB_URL='https://zocclokxegjkkxfarkfl.supabase.co',")
R("SB_URL+'/rest/v1/rpc/'+fn","API_URL+'/rest/v1/rpc/'+fn")
R("fetch(SB_URL+'/functions/v1/dx-theme-ai'","fetch(API_URL+'/functions/v1/dx-theme-ai'")
# server baru tidak punya Realtime: "bel" websocket dimatikan, sinkron tetap jalan tiap 6 detik
R("function wsEnsure(){if(SY.tvwin)return;","function wsEnsure(){if(SY.tvwin||API_URL.indexOf('supabase.co')<0)return;")
# nomor kejadian di server baru mulai dari awal -> penanda terakhir disimpan dengan nama baru
s=s.replace("'dxo_last_'+room","'dxo_lastcf_'+room")
assert s.count("'dxo_lastcf_'+room")==2
# HP admin langsung mengirim salinan turnamen ke server baru pada kiriman pertama
R("var cnt=(+localStorage.getItem('dxo_snapc_'+room)||0)+1;","var c0=localStorage.getItem('dxo_snapcf_'+room),cnt=c0==null?40:(+c0||0)+1;")
R("localStorage.setItem('dxo_snapc_'+room,String(cnt))","localStorage.setItem('dxo_snapcf_'+room,String(cnt))")
open(dst,'w',encoding='utf-8').write(s)
k=open(ksrc,encoding='utf-8').read()
a="fetch(SB_URL+'/rest/v1/rpc/dxo_pub_get'"
assert k.count(a)==1
k=k.replace(a,"fetch('"+API+"/rest/v1/rpc/dxo_pub_get'")
open(kdst,'w',encoding='utf-8').write(k)
print('ok',dst,kdst)
