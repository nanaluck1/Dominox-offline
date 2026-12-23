# T44: tombol "Hentikan suara" dan saklar pengumuman otomatis (di atas T43)
# pakai: python3 apply_t44.py <index-t43> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R(".upd-bar{position:fixed;","#vStop{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(142px + env(safe-area-inset-bottom));z-index:85;min-height:48px;padding:10px 22px;border-radius:24px;background:#b3202e;color:#fff;border:2px solid #fff;font-weight:800;font-size:15px;white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.35)}\n.upd-bar{position:fixed;")
R("rep:o.rep?1:0,","rep:o.rep?1:0,off:o.off?1:0,")
# nada pembuka bisa dihentikan
R("function chime(kind,cb){","var CHN=[];\nfunction chime(kind,cb){")
R("o.start(a);o.stop(a+dur+.05);});});","o.start(a);o.stop(a+dur+.05);CHN.push(o);});});CHN=CHN.slice(-12);")
i=s.index("function speak(s,force){");j=s.index("function voiceCard(){")
s=s[:i]+"""/* SPK = nomor panggilan yang sedang berbunyi; berhenti / panggilan baru menaikkannya sehingga sisa panggilan lama batal */
var SPK=0,SPT=null;
function spkBar(on){clearInterval(SPT);SPT=null;var b=document.getElementById('vStop');if(!on){if(b)b.remove();return;}if(b)return;
 b=document.createElement('button');b.id='vStop';b.type='button';b.textContent='■ Hentikan suara';b.onclick=vStopFn;document.body.appendChild(b);}
function vStopFn(){SPK++;try{speechSynthesis.cancel();}catch(e){}CHN.forEach(function(o){try{o.stop();}catch(e){}});CHN=[];spkBar(false);}
function speak(s,force){try{if(!('speechSynthesis' in window)){toast('Suara tidak didukung di HP ini.');return;}vStopFn();var id=SPK,C=vCfg(),left=C.rep?2:1,sepi=0;
 var say=function(){if(id!==SPK)return;var u=new SpeechSynthesisUtterance(s);u.lang='id-ID';u.volume=1;u.rate=C.r;u.pitch=C.p;var L=vList(),v=(C.voice&&L.find(function(x){return x.voiceURI===C.voice;}))||L.find(function(x){return /^id/i.test(x.lang);});if(v){u.voice=v;u.lang=v.lang;}
  var end=function(){if(id!==SPK||u._e)return;u._e=1;left--;if(left>0)setTimeout(say,700);else spkBar(false);};u.onend=end;u.onerror=function(){left=1;end();};speechSynthesis.speak(u);
  /* sebagian HP tidak mengirim tanda selesai: tutup tombol bila sudah sepi 3 detik */
  if(!SPT)SPT=setInterval(function(){sepi=speechSynthesis.speaking||speechSynthesis.pending?0:sepi+1;if(sepi>=3&&id===SPK)spkBar(false);},1000);};
 spkBar(true);chime(C.chime,say);}catch(e){spkBar(false);toast('Suara gagal: '+e.message);}}
/* pengumuman otomatis (saat memanggil / waktu habis) bisa dimatikan per perangkat; tombol Umumkan tetap berbunyi */
function vAuto(t){return t.speakCall!==false&&!vCfg().off;}
"""+s[j:]
R("if(t.speakCall!==false)","if(vAuto(t))",4)
R("""'<label>Gaya</label><div class="chips">'+VPRE""","""'<label style="display:flex;gap:8px;align-items:center;color:var(--ink);margin-bottom:10px"><input id="vcOn" type="checkbox" style="width:22px;min-height:22px" '+(C.off?'':'checked')+'> Umumkan otomatis saat memanggil meja</label>'+
  '<label>Gaya</label><div class="chips">'+VPRE""")
R("function voiceBind(){var C=vCfg(),up=function(){vSave(C);};","function voiceBind(){var C=vCfg(),up=function(){vSave(C);},on0=$('vcOn');if(on0)on0.onchange=function(){C.off=on0.checked?0:1;up();if(C.off)vStopFn();toast(C.off?'Pengumuman otomatis dimatikan di HP ini.':'Pengumuman otomatis dinyalakan.');};")
open(dst,'w',encoding='utf-8').write(s)
