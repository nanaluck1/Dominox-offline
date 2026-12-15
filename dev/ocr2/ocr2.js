/* ---------------- Baca skor: perbaikan OCR + kamera langsung (patch OCR2) ----------------
   - Foto: dua cara pembersihan gambar (kontras global & kontras lokal untuk cahaya tidak rata),
     hasil digabung; gambar kecil diperbesar.
   - Screenshot HGI: rentang rasio layar diperluas dan posisi skor dicari sedikit ke atas/bawah.
   - Kamera langsung: arahkan kamera ke layar/kertas skor; angka di kotak kiri dan kanan dibaca
     berulang, skor dipakai setelah terbaca sama dua kali berturut-turut. */
function ocrGray(c){var x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),p=d.data,g=new Uint8Array(c.width*c.height);for(var i=0,j=0;i<p.length;i+=4,j++)g[j]=(p[i]*.299+p[i+1]*.587+p[i+2]*.114)|0;return {g:g,d:d,x:x};}
function ocrOtsu(g){var h=new Array(256).fill(0);for(var j=0;j<g.length;j++)h[g[j]]++;var tot=g.length,sum=0,t;for(t=0;t<256;t++)sum+=t*h[t];var sB=0,wB=0,best=0,th=128;for(t=0;t<256;t++){wB+=h[t];if(!wB)continue;var wF=tot-wB;if(!wF)break;sB+=t*h[t];var mB=sB/wB,mF=(sum-sB)/wF,bw=wB*wF*(mB-mF)*(mB-mF);if(bw>best){best=bw;th=t;}}return th;}
/* kontras lokal (rata-rata jendela) — tahan bayangan & pantulan pada foto kamera */
function ocrPrepA(im){var k=Math.min(2.5,1600/Math.max(im.naturalWidth||im.width,im.naturalHeight||im.height)),w=Math.round((im.naturalWidth||im.width)*k),h=Math.round((im.naturalHeight||im.height)*k),c=document.createElement('canvas');c.width=w;c.height=h;
 c.getContext('2d').drawImage(im,0,0,w,h);var G=ocrGray(c),g=G.g,p=G.d.data,I=new Float64Array((w+1)*(h+1)),r=Math.max(12,Math.round(Math.min(w,h)/14));
 for(var y=0;y<h;y++){var s=0;for(var x=0;x<w;x++){s+=g[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+s;}}
 var on=new Uint8Array(w*h),cnt=0;for(y=0;y<h;y++){var y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(x=0;x<w;x++){var x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),a=(x1-x0)*(y1-y0),m=(I[y1*(w+1)+x1]-I[y0*(w+1)+x1]-I[y1*(w+1)+x0]+I[y0*(w+1)+x0])/a,v=g[y*w+x];
  if(v<m*.85){on[y*w+x]=1;cnt++;}}}
 /* bila mayoritas "gelap", berarti tulisan terang di latar gelap → balik dengan aturan kebalikannya */
 if(cnt>w*h*.5){cnt=0;for(y=0;y<h;y++){var yy0=Math.max(0,y-r),yy1=Math.min(h,y+r+1);for(x=0;x<w;x++){var xx0=Math.max(0,x-r),xx1=Math.min(w,x+r+1),aa=(xx1-xx0)*(yy1-yy0),mm=(I[yy1*(w+1)+xx1]-I[yy0*(w+1)+xx1]-I[yy1*(w+1)+xx0]+I[yy0*(w+1)+xx0])/aa;on[y*w+x]=g[y*w+x]>mm*1.15?1:0;}}}
 for(var i=0,j=0;i<p.length;i+=4,j++){p[i]=p[i+1]=p[i+2]=on[j]?0:255;}G.x.putImageData(G.d,0,0);return c;}
/* gambar diperkecil/diperbesar ke panjang sisi "target", hitam-putih (Otsu), latar gelap dibalik */
function ocrPrepS(im,target){var W0=im.naturalWidth||im.width,H0=im.naturalHeight||im.height,k=Math.min(2.5,target/Math.max(W0,H0)),w=Math.max(1,Math.round(W0*k)),h=Math.max(1,Math.round(H0*k)),c=document.createElement('canvas');c.width=w;c.height=h;
 c.getContext('2d').drawImage(im,0,0,w,h);var G=ocrGray(c),g=G.g,p=G.d.data,th=ocrOtsu(g),dark=0;for(var j=0;j<g.length;j++)if(g[j]<=th)dark++;var inv=dark>g.length/2;
 for(var i=0;i<p.length;i+=4){var q=i/4,on=inv?g[q]>th:g[q]<=th;p[i]=p[i+1]=p[i+2]=on?0:255;}G.x.putImageData(G.d,0,0);return c;}
async function ocrWords(w,c){await w.setParameters({tessedit_pageseg_mode:'11',tessedit_char_whitelist:'0123456789'});var r=await w.recognize(c),words=(r&&r.data&&r.data.words)||[],out=[];
 words.forEach(function(wd){var t=String(wd.text||'').replace(/\D/g,''),b=wd.bbox||{},bw=(b.x1-b.x0),bh=(b.y1-b.y0)||1;if(!t)return;var parts=[t];
  /* dua skor yang menempel jadi satu kata: dipisah bila panjangnya genap dan kotaknya lebar */
  if(t.length>=4&&t.length<=8&&t.length%2===0&&(t.length>4||bw/bh>t.length*.75))parts=[t.slice(0,t.length/2),t.slice(t.length/2)];else if(t.length>3)return;
  parts.forEach(function(q,k){var w0=bw/parts.length,x0=b.x0+w0*k;out.push({n:+q,x:(x0+w0/2)/c.width,y:(b.y0+b.y1)/2/c.height,h:bh/c.height,ar:w0/bh/q.length,conf:wd.confidence||0});});});
 /* buang coretan: tinggi sangat kecil, bentuk tidak wajar, atau keyakinan rendah */
 return out.filter(function(o){return o.ar>.25&&o.ar<1.3&&(o.conf>=55||(o.conf>=35&&o.h>.05));});}
/* gabungkan hasil beberapa cara: angka di posisi yang sama → ambil yang paling yakin */
function ocrMerge(lists){var all=[];lists.forEach(function(L){L.forEach(function(o){var hit=all.find(function(a){return Math.abs(a.x-o.x)<.04&&Math.abs(a.y-o.y)<.04;});if(!hit)all.push(o);else if(o.conf>hit.conf||(o.conf>=hit.conf-10&&String(o.n).length>String(hit.n).length)){Object.assign(hit,o);}});});return all;}
/* potong separuh kiri/kanan gambar → skor kiri & kanan tidak tergabung jadi satu angka, dan cahaya tiap sisi dinilai sendiri */
function ocrHalf(im,side){var W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,c=document.createElement('canvas');c.width=Math.round(W/2);c.height=H;c.getContext('2d').drawImage(im,side?W-c.width:0,0,c.width,H,0,0,c.width,H);return c;}
async function ocrNumbers(file,prog){var im=await ocrImg(file),w=await ocrWorker(),c1=ocrPrepS(im,1600),L=[];
 var passes=[[function(){return c1;},null],[function(){return ocrPrepS(ocrHalf(im,0),800);},0],[function(){return ocrPrepS(ocrHalf(im,1),800);},1],[function(){return ocrPrepA(im);},null]];
 for(var i=0;i<passes.length;i++){if(prog)prog(i+1,passes.length);try{var r=await ocrWords(w,passes[i][0]()),sd=passes[i][1];if(sd!=null)r.forEach(function(o){o.x=sd*.5+o.x*.5;});L.push(r);}catch(e){}}
 return {nums:ocrMerge(L),thumb:c1.toDataURL('image/jpeg',.6)};}
/* sasaran isian skor di kartu partai */
function ocrTargets(card){var nA=nmText(card.querySelector('.n.r'))||'Kiri',nB=nmText(card.querySelectorAll('.sc .n')[1])||'Kanan',sa=card.querySelector('[data-sa]'),sb=card.querySelector('[data-sb]');
 if(!sa){for(var si=0;si<3;si++){var ia=card.querySelector('[data-s'+si+'a]');if(ia&&ia.value===''){sa=ia;sb=card.querySelector('[data-s'+si+'b]');break;}}if(!sa){sa=card.querySelector('[data-s0a]');sb=card.querySelector('[data-s0b]');}}
 if(card.querySelector('.sgh b')){nA=nmText(card.querySelectorAll('.sgh b')[0]);nB=nmText(card.querySelectorAll('.sgh b')[1]);}return {nA:nA,nB:nB,sa:sa,sb:sb};}
function ocrPick(card){var cam=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.isSecureContext);
 dialog('<h3 style="margin:0 0 8px">Baca skor</h3><div style="display:grid;gap:8px">'+(cam?'<button data-k="cam">📷 Kamera langsung<br><small style="font-weight:600;opacity:.8">Arahkan ke layar HP/kertas skor</small></button>':'')+'<button class="sec" data-k="file">🖼️ Pilih foto / screenshot HGI</button><button class="ghost" data-k="">Batal</button></div>'+(cam?'':'<p class="leg">Kamera langsung butuh alamat https dan izin kamera.</p>'),
  function(b,close){[].forEach.call(b.querySelectorAll('[data-k]'),function(x){x.onclick=function(){close();if(x.dataset.k==='cam')ocrCam(card);else if(x.dataset.k==='file'){var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=function(){var f=inp.files&&inp.files[0];if(f)ocrRun(f,card);};inp.click();}};});});}
/* potong satu kotak dari bingkai video, perbesar, hitam-putih */
function ocrCamCrop(v,rx,ry,rw,rh){var vw=v.videoWidth,vh=v.videoHeight,sw=vw*rw,sh=vh*rh,k=Math.max(1,Math.min(4,180/sh)),pad=16,c=document.createElement('canvas');c.width=Math.round(sw*k);c.height=Math.round(sh*k);
 c.getContext('2d').drawImage(v,vw*rx,vh*ry,sw,sh,0,0,c.width,c.height);
 var G=ocrGray(c),g=G.g,p=G.d.data,th=ocrOtsu(g),dark=0;for(var j=0;j<g.length;j++)if(g[j]<=th)dark++;var inv=dark>g.length/2;
 for(var i=0;i<p.length;i+=4){var q=i/4,on=inv?g[q]>th:g[q]<=th;p[i]=p[i+1]=p[i+2]=on?0:255;}G.x.putImageData(G.d,0,0);
 /* tepi putih ditambahkan SETELAH hitam-putih, supaya tidak ikut terbalik */
 var o=document.createElement('canvas');o.width=c.width+pad*2;o.height=c.height+pad*2;var ox=o.getContext('2d');ox.fillStyle='#fff';ox.fillRect(0,0,o.width,o.height);ox.drawImage(c,pad,pad);return o;}
function ocrCamNum(t){var m=String(t||'').replace(/[^\d\s]/g,' ').trim().split(/\s+/).filter(function(s){return s.length>=1&&s.length<=3;});if(!m.length)return null;m.sort(function(a,b){return b.length-a.length;});return +m[0];}
async function ocrCam(card){var T=ocrTargets(card),stream=null,alive=true,busy=false,hist=[],last=null,tmr=null;
 var d=dialog('<h3 style="margin:0 0 6px">📷 Baca skor dari kamera</h3><div style="position:relative;border-radius:12px;overflow:hidden;background:#000;aspect-ratio:4/3"><video id="ocV" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover;display:block"></video>'+
  '<div style="position:absolute;left:4%;top:30%;width:43%;height:40%;border:3px solid #f1c24b;border-radius:10px"><span style="position:absolute;top:-24px;left:0;color:#fff;font-weight:800;font-size:12px;text-shadow:0 1px 2px #000">'+esc(T.nA)+'</span></div>'+
  '<div style="position:absolute;right:4%;top:30%;width:43%;height:40%;border:3px solid #f1c24b;border-radius:10px"><span style="position:absolute;top:-24px;right:0;color:#fff;font-weight:800;font-size:12px;text-shadow:0 1px 2px #000">'+esc(T.nB)+'</span></div></div>'+
  '<p class="mut" style="margin:8px 0 4px;font-size:12.5px">Letakkan skor <b>'+esc(T.nA)+'</b> di kotak kiri dan <b>'+esc(T.nB)+'</b> di kotak kanan. Tahan HP tetap diam.</p>'+
  '<div id="ocS" style="text-align:center;font:900 34px/1.2 var(--cond);margin:4px 0">… – …</div><div id="ocM" class="mut" style="text-align:center;font-size:12.5px">Menyiapkan kamera…</div>'+
  '<div style="display:grid;gap:8px;margin-top:10px"><button id="ocUse" disabled>Pakai skor ini</button><div class="row"><button class="sec grow" id="ocSnap">Foto & baca penuh</button><button class="ghost grow" id="ocTorch" style="display:none">💡 Lampu</button></div><button class="ghost" id="ocX">Tutup</button></div>');
 var v=d.querySelector('#ocV'),S=d.querySelector('#ocS'),M=d.querySelector('#ocM'),U=d.querySelector('#ocUse');
 function stop(){alive=false;clearTimeout(tmr);if(stream)stream.getTracks().forEach(function(tr){tr.stop();});}
 function close(){stop();d.remove();}
 d.querySelector('#ocX').onclick=close;
 U.onclick=function(){if(!last)return;T.sa.value=last[0];T.sb.value=last[1];close();card.style.outline='3px solid var(--gd)';setTimeout(function(){card.style.outline='';},1500);toast('Skor terisi (kamera): '+last[0]+' – '+last[1]+'. Periksa lalu tekan Simpan.',4200);};
 d.querySelector('#ocSnap').onclick=function(){if(!v.videoWidth)return;var c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);c.toBlob(function(b){close();if(b)ocrRun(b,card);},'image/jpeg',.92);};
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false});}
 catch(e){M.innerHTML='<span style="color:#a11b24">Kamera tidak bisa dibuka'+(e&&e.name==='NotAllowedError'?' (izin kamera ditolak — izinkan di pengaturan browser)':'')+'. Pakai "Pilih foto" sebagai gantinya.</span>';return;}
 if(!alive){stop();return;}v.srcObject=stream;try{await v.play();}catch(e){}
 try{var tr=stream.getVideoTracks()[0],cap=tr.getCapabilities?tr.getCapabilities():{};if(cap.torch){var tb=d.querySelector('#ocTorch'),on=false;tb.style.display='';tb.onclick=function(){on=!on;tr.applyConstraints({advanced:[{torch:on}]}).catch(function(){});};}}catch(e){}
 M.textContent=localStorage.getItem('dxo_ocr_ready')?'Membaca…':'Menyiapkan pembaca skor (pertama kali butuh internet ±4 MB)…';
 var w;try{w=await ocrWorker();}catch(e){M.innerHTML='<span style="color:#a11b24">'+esc(e.message||e)+'</span>';return;}
 async function tick(){if(!alive)return;if(busy||!v.videoWidth){tmr=setTimeout(tick,300);return;}busy=true;
  try{/* kotak tampilan memakai object-fit:cover; hitung bagian video yang terlihat */
   var vw=v.videoWidth,vh=v.videoHeight,bw=v.clientWidth||4,bh=v.clientHeight||3,sc=Math.max(bw/vw,bh/vh),ox=(vw*sc-bw)/2/(vw*sc),oy=(vh*sc-bh)/2/(vh*sc),fx=bw/(vw*sc),fy=bh/(vh*sc),
    box=function(l,tp,ww,hh){return [ox+l*fx,oy+tp*fy,ww*fx,hh*fy];},A=box(.04,.30,.43,.40),B=box(.53,.30,.43,.40);
   await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:'0123456789'});
   var ra=await w.recognize(ocrCamCrop(v,A[0],A[1],A[2],A[3])),rb=await w.recognize(ocrCamCrop(v,B[0],B[1],B[2],B[3]));if(!alive)return;
   var cf=function(r){var W=(r&&r.data&&r.data.words)||[];return W.length?Math.min.apply(null,W.map(function(x){return x.confidence||0;})):0;},a=ocrCamNum(ra&&ra.data&&ra.data.text),b=ocrCamNum(rb&&rb.data&&rb.data.text);if(cf(ra)<60)a=null;if(cf(rb)<60)b=null;
   S.textContent=(a!=null?a:'…')+' – '+(b!=null?b:'…');
   if(a!=null&&b!=null){hist.push(a+'-'+b);if(hist.length>3)hist.shift();var n=hist.length,st=n>=3&&hist[n-1]===hist[n-2]&&hist[n-2]===hist[n-3];
    if(st){last=[a,b];U.disabled=false;U.textContent='Pakai skor '+a+' – '+b;S.style.color='var(--mr)';M.textContent='✓ Terbaca stabil. Periksa angkanya, lalu ketuk Pakai.';}
    else{S.style.color='';M.textContent='Membaca… tahan HP tetap diam.';}}
   else{hist=[];M.textContent='Angka belum terbaca. Dekatkan, luruskan, atau nyalakan lampu.';}}
  catch(e){M.textContent='⚠ '+(e.message||e);}
  finally{busy=false;if(alive)tmr=setTimeout(tick,500);}}
 tick();}
/* screenshot HGI: rasio layar lebih longgar dan posisi skor dicari sedikit ke atas/bawah */
async function hgiRead(im,w){var ar=im.naturalWidth/im.naturalHeight;if(ar<1.3||ar>2.9)return null;
 var sc=null,dy=0,offs=[0,-.025,.025],tries=[[100,7],[90,7],[120,7],[100,8]];
 for(var o=0;o<offs.length&&!sc;o++)for(var i=0;i<tries.length&&!sc;i++){var t=await hgiRec(w,hgiCrop(im,.43,.40+offs[o],.57,.56+offs[o],'g',tries[i][0],2),tries[i][1],'0123456789:');var m=/(\d{1,2})\s*:\s*(\d{1,2})/.exec(t);if(m){sc=[+m[1],+m[2]];dy=offs[o];}}
 if(!sc)return null;
 var box={L1:[.205,.30],L2:[.355,.44],R1:[.625,.71],R2:[.77,.86]},nm={};
 for(var k in box){try{nm[k]=(await hgiRec(w,hgiCrop(im,box[k][0],.285+dy,box[k][1],.36+dy,'l',150,3),6,'')).split('\n')[0].replace(/\.{2,}.*$/,'').trim();}catch(e){nm[k]='';}}
 return {a:sc[0],b:sc[1],L:[nm.L1,nm.L2],R:[nm.R1,nm.R2]};}
