# T24: layar publik — (1) teks berjalan di bawah: skor LIVE, hasil terbaru, pengumuman;
# (4) pop-up "HASIL BARU" 6 detik saat ada partai selesai; (5) layar perayaan juara 15 detik + konfeti saat final selesai.
# python3 dev/t24/apply_t24.py index.html index-t24-animasi.html
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)

JS=r'''
/* T24: teks berjalan + pop-up hasil baru + perayaan juara (layar TV) */
function tvScoreTxt(m){if(m.st==='wo2')return 'WO ganda';if(m.st!=='done')return 'WO';
 if(m.sets){var s=m.sets.filter(function(z){return z&&z[0]!=null;}).map(function(z){return z[0]+'–'+z[1];});if(s.length)return s.join(' · ')+(m.agg?' · MENANG POIN '+aggTxt(m):'');}
 return m.sa+'–'+m.sb;}
function tvRes(t,x){var m=x.m,w=setWinner(m),W=w==='a'?x.a:w==='b'?x.b:null,L=W?(W===x.a?x.b:x.a):null;
 return {W:W,L:L,sc:tvScoreTxt(m),wo:m.st!=='done'};}
function tvItems(t){try{return lcItems(t);}catch(e){return [];}}
function tvTickHTML(t){if(!t||(t.ld&&t.ld.on))return '';var L=tvItems(t),P=[];
 L.forEach(function(x){if(x.done||!isLiveM(x.m))return;var v=lvOf(x.m);
  P.push('<i>● LIVE</i> '+(x.m.tb?'Meja '+x.m.tb+' · ':'')+esc(pname(t,x.a))+' <b>'+(v?v.a+'–'+v.b:'vs')+'</b> '+esc(pname(t,x.b))+(v&&v.s?' <small>(Set '+v.s+' · '+v.wa+'–'+v.wb+')</small>':''));});
 L.filter(function(x){return x.done&&x.m.at;}).sort(function(a,b){return b.m.at-a.m.at;}).slice(0,6).forEach(function(x){var r=tvRes(t,x);
  P.push('<em>HASIL</em> '+esc(x.label)+': '+(r.W?'<b>'+esc(pname(t,r.W))+'</b> menang '+(r.wo?'WO ':'')+'atas '+esc(pname(t,r.L))+(r.wo?'':' <b>'+esc(r.sc)+'</b>'):esc(pname(t,x.a))+' vs '+esc(pname(t,x.b))+' <b>'+esc(r.sc)+'</b>'));});
 if(t.ann&&t.ann.on&&t.ann.text)P.push('<em>INFO</em> '+esc(t.ann.text.replace(/\s*\n\s*/g,'  •  ')));
 if(!P.length)return '';
 return '<div class="tv-tick2"><div class="tg">● INFO</div><div class="tkv"><span id="tvTk">'+P.join('<s>|</s>')+'</span></div></div>';}
/* teks berjalan digerakkan JS agar posisinya tidak melompat saat layar berganti / skor berubah */
function tvTkLoop(){if(!TV.on){TV.tkRaf=null;return;}var sp=$('tvTk'),now=performance.now(),dt=TV.tkLast?Math.min(100,now-TV.tkLast):0;TV.tkLast=now;
 if(sp){var vw=sp.parentNode.clientWidth,sw=sp.scrollWidth;if(TV.tkX==null||TV.tkX<-sw)TV.tkX=vw;TV.tkX-=dt*vw/14000;sp.style.transform='translateX('+TV.tkX+'px)';}
 TV.tkRaf=requestAnimationFrame(tvTkLoop);}
/* pop-up HASIL BARU & perayaan juara: hanya untuk hasil yang masuk saat layar TV terbuka */
function tvWatch(t){if(!t)return;var L=tvItems(t),seen=TV.seen,fresh=[];
 if(!seen||TV.seenT!==t.id){TV.seen={};TV.seenT=t.id;L.forEach(function(x){if(x.done)TV.seen[x.m.id]=x.m.at||1;});TV.champ=tvChamp(t);return;}
 L.forEach(function(x){if(!x.done){delete seen[x.m.id];return;}var k=x.m.at||1;if(seen[x.m.id]!==k){seen[x.m.id]=k;fresh.push(x);}});
 if(!(t.ld&&t.ld.on))fresh.forEach(function(x){TV.pq.push(x);});tvPopNext();
 var c=tvChamp(t);if(c&&c!==TV.champ)tvCeleb(t);TV.champ=c;}
function tvChamp(t){try{if(t.format==='league'||!t.ko)return null;var R=resolveKO(t);return R&&R.champ||null;}catch(e){return null;}}
function tvPopNext(){if(TV.popT||!TV.pq.length||!TV.on)return;var x=TV.pq.shift(),t=cur();if(!t)return;var r=tvRes(t,x),el=$('tvPop');
 if(!el){el=document.createElement('div');el.id='tvPop';document.body.appendChild(el);}
 el.innerHTML='<div class="k">✔ HASIL BARU</div><div class="lb">'+esc(x.label)+'</div><div class="v">'+(r.W?esc(pname(t,r.W))+' menang':esc(pname(t,x.a))+' vs '+esc(pname(t,x.b)))+'</div><div class="s">'+(r.W?'atas '+esc(pname(t,r.L))+' · ':'')+esc(r.sc)+'</div>';
 el.className='on';TV.popT=setTimeout(function(){el.className='';TV.popT=setTimeout(function(){TV.popT=null;tvPopNext();},600);},6000);}
function tvCeleb(t){var R=resolveKO(t),c=R.champ,fin=R.rounds[R.rounds.length-1][0],ru=fin?(fin.a===c?fin.b:fin.a):null,el=$('tvCeleb');
 if(!el){el=document.createElement('div');el.id='tvCeleb';document.body.appendChild(el);}
 var col=['#f5b800','#e63946','#16a34a','#2563eb','#ffffff','#f97316'],h='';
 for(var i=0;i<90;i++)h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+col[i%col.length]+';animation-delay:'+(Math.random()*4).toFixed(2)+'s;animation-duration:'+(3+Math.random()*3).toFixed(2)+'s"></i>';
 var cl=clubOf(t,c);
 el.innerHTML=h+'<div class="cb"><div class="tr">🏆</div><div class="c1">JUARA 1</div><div class="c2">'+esc(pname(t,c))+'</div>'+(cl?'<div class="c4">'+esc(cl)+'</div>':'')+
  '<div class="c3">'+(ru?'🥈 Juara 2: '+esc(pname(t,ru)):'')+(R.thirdW?'   ·   🥉 Juara 3: '+esc(pname(t,R.thirdW)):'')+'</div><div class="c5">'+esc(t.name)+'</div></div>';
 el.className='on';clearTimeout(TV.celT);TV.celT=setTimeout(function(){el.className='';setTimeout(function(){if(!el.className)el.innerHTML='';},800);},15000);}
function tvFxClear(){clearTimeout(TV.popT);clearTimeout(TV.celT);TV.popT=null;TV.pq=[];TV.seen=null;['tvPop','tvCeleb'].forEach(function(k){var e=$(k);if(e)e.remove();});}
'''
R("function tvClock(){",JS.lstrip('\n')+"function tvClock(){")
# state TV
R("paused:false,lock:null,hideT:null};","paused:false,lock:null,hideT:null,pq:[],popT:null,seen:null,champ:null,tkX:null,tkRaf:null};")
# pita pengumuman lama diganti teks berjalan gabungan (pengumuman tetap ikut di dalamnya)
R("(t&&t.ann&&t.ann.on&&t.ann.text?'<div class=\"tv-tick\"><span>'+esc(t.ann.text.replace(/\\s*\\n\\s*/g,'  •  '))+'</span></div>':'')+'<div class=\"tv-foot\">",
  "'<div class=\"tv-foot\">")
R("<button data-tv=\"exit\">✕ Keluar</button></div>';",
  "<button data-tv=\"exit\">✕ Keluar</button></div>'+tvTickHTML(t);\n el.classList.toggle('tk',!!el.querySelector('.tv-tick2'));if(el.querySelector('.tv-tick2')&&!TV.tkRaf){TV.tkLast=0;TV.tkRaf=requestAnimationFrame(tvTkLoop);}\n tvWatch(t);")
# keluar dari layar TV: bersihkan pop-up & perayaan
R("function tvExit(){TV.on=false;clearTimeout(TV.timer);","function tvExit(){TV.on=false;clearTimeout(TV.timer);tvFxClear();")
CSS=r'''#tv.tk{padding-bottom:0}
#tv .tv-tick2{display:flex;align-items:stretch;height:6vmin;margin-top:.8vmin;background:#111;color:#fff;font-size:2.9vmin;font-weight:600;overflow:hidden;flex:none}
#tv .tv-tick2 .tg{flex:none;display:flex;align-items:center;padding:0 2vmin;background:var(--t-line,#d62b37);color:#fff;font-weight:900;letter-spacing:.2vmin;z-index:1}
#tv .tv-tick2 .tkv{flex:1;position:relative;overflow:hidden}
#tv .tv-tick2 .tkv span{position:absolute;left:0;top:50%;margin-top:-1.8vmin;line-height:3.6vmin;white-space:nowrap;will-change:transform}
#tv .tv-tick2 i{font-style:normal;color:#ff5a64;font-weight:900}#tv .tv-tick2 em{font-style:normal;font-weight:900;color:#4ade80;margin-right:.6vmin}
#tv .tv-tick2 b{color:#f5b800;font-weight:800}#tv .tv-tick2 small{font-size:2.3vmin;color:#bbb}#tv .tv-tick2 s{text-decoration:none;color:#666;margin:0 2.4vmin}
#tvPop{position:fixed;z-index:260;right:3vmin;top:13vmin;width:min(46vw,72vmin);background:#111;color:#fff;border-radius:1.6vmin;padding:1.8vmin 2.4vmin;border-left:1.1vmin solid #16a34a;box-shadow:0 1.4vmin 4vmin rgba(0,0,0,.45);transform:translateX(120%);opacity:0;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .55s;pointer-events:none;font-family:Inter,system-ui,sans-serif}
#tvPop.on{transform:none;opacity:1}
#tvPop .k{font-size:2.2vmin;font-weight:900;color:#4ade80;letter-spacing:.35vmin}#tvPop .lb{font-size:2vmin;color:#aaa;margin-top:.3vmin}
#tvPop .v{font-size:3.8vmin;font-weight:900;margin-top:.4vmin;line-height:1.15}#tvPop .s{font-size:2.4vmin;color:#ddd;margin-top:.5vmin}
#tvCeleb{position:fixed;inset:0;z-index:270;background:radial-gradient(circle at 50% 45%,#4a3400,#0b0b0b 70%);color:#fff;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .8s;overflow:hidden;font-family:Inter,system-ui,sans-serif}
#tvCeleb.on{opacity:1}
#tvCeleb i{position:absolute;top:-4vmin;width:1.1vmin;height:2vmin;animation:cfall linear infinite}
@keyframes cfall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(110vh) rotate(720deg)}}
#tvCeleb .cb{position:relative;text-align:center;padding:0 4vmin}#tvCeleb.on .cb{animation:cpop 1s cubic-bezier(.2,1.4,.4,1) both}
@keyframes cpop{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}
#tvCeleb .tr{font-size:16vmin;line-height:1}#tvCeleb .c1{font-size:4.4vmin;font-weight:900;letter-spacing:1.6vmin;color:#f5b800;margin-top:1vmin}
#tvCeleb .c2{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-size:14vmin;font-weight:900;line-height:1.05;text-transform:uppercase}
#tvCeleb .c4{font-size:3.2vmin;font-weight:800;color:#f5b800;letter-spacing:.3vmin;text-transform:uppercase}
#tvCeleb .c3{font-size:3.4vmin;font-weight:700;color:#ddd;margin-top:2.4vmin;white-space:pre}#tvCeleb .c5{font-size:2.4vmin;color:#999;margin-top:1.6vmin;letter-spacing:.3vmin;text-transform:uppercase}
'''
R("\n</style>\n","\n"+CSS+"</style>\n")
open(dst,'w',encoding='utf-8').write(s);print('ok',dst)
