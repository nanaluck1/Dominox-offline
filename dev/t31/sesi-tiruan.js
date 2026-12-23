// Untuk uji lama yang memakai server tiruan: `node -r ./dev/t31/sesi-tiruan.js dev/…/uji.js` → semua HP dianggap sudah masuk Google
// (sejak T31 membuat ruang sinkron wajib login). Sinkron otomatis akun dimatikan agar tidak mengubah alur uji.
const pw=require('/opt/npm-tools/node_modules/playwright'),L=pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch=async o=>{const b=await L(o),N=b.newContext.bind(b);b.newContext=async c=>{const x=await N(c);await x.addInitScript(()=>{try{localStorage.setItem('dxo_gs',JSON.stringify({token:'0'.repeat(48),email:'uji@gmail.com',name:'Uji'}));localStorage.setItem('dxo_acoff','1');}catch(e){}});return x;};return b;};
