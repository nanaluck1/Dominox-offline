// Untuk menjalankan uji lama (yang mengisi #skxA/#skxB lalu klik #skxAdd) pada versi T12:
// NODE_OPTIONS="--require /abs/dev/t12/shim-input.js" node tXX.js
// Menampilkan lagi kotak input & tombol TAMBAH RONDE (disembunyikan sejak T12) — hanya di peramban uji.
const pw=require('/opt/npm-tools/node_modules/playwright');const css='#skx .skx-p input,#skx .skx-add{display:flex!important}#skx .skx-p input{display:block!important}';
const init=()=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=window.__SHIM_CSS;document.head.appendChild(s);});};
const o=pw.chromium.launch.bind(pw.chromium);pw.chromium.launch=async(...a)=>{const b=await o(...a);const nc=b.newContext.bind(b);b.newContext=async(...c)=>{const x=await nc(...c);await x.addInitScript('window.__SHIM_CSS='+JSON.stringify(css)+';('+init+')()');return x;};const np=b.newPage.bind(b);b.newPage=async(...c)=>{const x=await b.newContext(...c);return x.newPage();};return b;};
