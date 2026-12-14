import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();mod=open('dev/p1b/auditview.js',encoding='utf-8').read()
def R(a,b):
    global s
    n=s.count(a);assert n==1,(n,a[:80]);s=s.replace(a,b)
R("audOpen();\n","audOpen();\n"+mod+"\n")
R("lain:'Perubahan lain'};","lain:'Perubahan lain',verifikasi_riwayat:'Periksa riwayat',ekspor_riwayat:'Ekspor riwayat'};")
R("var TITLES={rekap:'Rekap Musim',","var TITLES={audit:'Riwayat Aktivitas',rekap:'Rekap Musim',")
R("else if(V==='rekap')h=vRekap();else if(!t)h=needTour();","else if(V==='rekap')h=vRekap();else if(V==='audit')h=vAudit();else if(!t)h=needTour();")
R("$('view').innerHTML=h;bind();}","$('view').innerHTML=h;bind();try{audBind();}catch(e){}}")
R(" h+=gdCard();\n"," h+=gdCard();\n h+='<div class=\"card\"><h2><svg class=\"ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>Riwayat aktivitas</h2><p class=\"mut\" style=\"margin-top:0\">Siapa mengubah apa dan kapan: skor, meja, peserta, jadwal, backup, dan sinkron. Hanya untuk admin.</p><button class=\"sec\" style=\"width:100%\" onclick=\"DX.go(\\'audit\\')\">Buka riwayat</button></div>';\n")
R("'Google Drive','Suara pemanggil'","'Google Drive','Riwayat','Suara pemanggil'")
R("/Backup|Kirim|Terima|Google Drive|Sinkron/.test(tt)","/Backup|Kirim|Terima|Google Drive|Sinkron|Riwayat/.test(tt)")
R("audit:{withLog:audWithLog,verify:audVerify,all:function(){return audAll('log');},imported:function(){return audAll('imp');},exportLog:audExport,",
  "audit:{withLog:function(o,l){return isLocked()?Promise.reject(new Error('terkunci')):audWithLog(o,l);},verify:function(){return isLocked()?Promise.reject(new Error('terkunci')):audVerify();},all:function(){return isLocked()?Promise.reject(new Error('terkunci')):audAll('log');},imported:function(){return isLocked()?Promise.reject(new Error('terkunci')):audAll('imp');},exportLog:function(){return isLocked()?Promise.reject(new Error('terkunci')):audExport();},")
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
