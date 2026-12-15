/* Tesseract tiruan untuk uji: memakai tesseract asli (CLI) di workspace lewat exposeFunction */
const {execFileSync}=require('child_process');const fs=require('fs');let n=0;
module.exports.install=async function(ctx){
 await ctx.exposeFunction('nativeOCR',async(url,params)=>{const f='/tmp/ocr_'+(n++)+'.png';fs.writeFileSync(f,Buffer.from(url.split(',')[1],'base64'));
  const args=[f,'stdout','--psm',String(params.tessedit_pageseg_mode||'3')];if(params.tessedit_char_whitelist)args.push('-c','tessedit_char_whitelist='+params.tessedit_char_whitelist);args.push('tsv');
  let out='';try{out=execFileSync('tesseract',args,{stdio:['ignore','pipe','ignore']}).toString();}catch(e){out='';}
  const words=[],lines={};out.split('\n').slice(1).forEach(l=>{const c=l.split('\t');if(c.length<12)return;const t=c[11];if(+c[0]!==5||!t.trim())return;const k=c[2]+'.'+c[3]+'.'+c[4];(lines[k]=lines[k]||[]).push(t);words.push({text:t,confidence:+c[10],bbox:{x0:+c[6],y0:+c[7],x1:+c[6]+ +c[8],y1:+c[7]+ +c[9]}});});
  if(process.env.KEEP&&String(params.tessedit_pageseg_mode)==='7')fs.copyFileSync(f,'/tmp/keep_'+n+'.png');try{fs.unlinkSync(f);}catch(e){}return {text:Object.values(lines).map(a=>a.join(' ')).join('\n'),words};});
 await ctx.addInitScript(()=>{window.Tesseract={createWorker:async function(){const P={};return {setParameters:async p=>{Object.assign(P,p);},recognize:async c=>({data:await window.nativeOCR(c.toDataURL('image/png'),Object.assign({},P))}),terminate:async()=>{}};}};});};
