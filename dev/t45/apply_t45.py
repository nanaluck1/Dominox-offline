# T45: tombol Umumkan di meja = bolak-balik (ketuk: bersuara, ketuk lagi: berhenti) (di atas T44)
# pakai: python3 apply_t45.py <index-t44> <out-index>
import sys
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
R("#vStop{position:fixed;","button.spk,button.sm.spk{background:#b3202e!important;color:#fff!important;border-color:#b3202e!important;font-weight:800;white-space:nowrap}\n#vStop{position:fixed;")
R("var SPK=0,SPT=null;\nfunction spkBar(on){clearInterval(SPT);SPT=null;","""var SPK=0,SPT=null,SPM=[];   /* SPM = nomor meja yang sedang diumumkan */
function spkMark(){[].forEach.call(document.querySelectorAll('[data-tsp]'),function(b){var on=SPM.indexOf(+b.dataset.tsp)>=0;if(on===b.classList.contains('spk'))return;
 if(on){b._h=b.innerHTML;b.textContent='■ Stop';b.title='Hentikan suara';}else{b.innerHTML=b._h;b.title='Umumkan';}b.classList.toggle('spk',on);});}
function spkBar(on){clearInterval(SPT);SPT=null;if(!on)SPM=[];spkMark();""")
R("function speak(s,force){","function speak(s,meja){")
R("vStopFn();var id=SPK,C=vCfg()","vStopFn();SPM=(meja||[]).map(Number);var id=SPK,C=vCfg()")
R("if(vAuto(t))speak(callText(t,x));","if(vAuto(t))speak(callText(t,x),[k]);")
R("x=occupied(t)[+b.dataset.tsp];if(x)speak(callText(t,x));};});","k=+b.dataset.tsp,x=occupied(t)[k];if(SPM.indexOf(k)>=0){vStopFn();return;}if(x)speak(callText(t,x),[k]);};});spkMark();")
R("speak(called.map(function(x){return callText(t,x);}).join(' '))","speak(called.map(function(x){return callText(t,x);}).join(' '),called.map(function(x){return x.m.tb;}))",2)
open(dst,'w',encoding='utf-8').write(s)
