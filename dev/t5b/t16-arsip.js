const { chromium } = require('/opt/npm-tools/node_modules/playwright');const crypto=require('crypto');
const FILE=process.env.F||'index-t5b-arsip.html',BASE='http://127.0.0.1:8765/';const R=[];
function ok(n,c,i){R.push({n,ok:!!c});console.log((c?'PASS ':'FAIL ')+n+(i!==undefined?' — '+JSON.stringify(i).slice(0,300):''));}
const act=(p,s)=>p.evaluate(s=>{const D=window.__dxo,db=D.db,t=db.tours.find(x=>x.id===db.cur);(new Function('D','db','t',s))(D,db,t);D.save();},s);
const raw=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('dominox_offline_v1')));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:780},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+FILE);await p.waitForTimeout(400);
 await act(p,"db.tours.unshift({id:'T1',name:'Cup Januari',format:'gko',cycle:'1',pts:'3-1-0',groups:8,qual:2,third:true,koSets:'1',tables:12,timeLimit:25,crit:['pts','diff'],org:'PCC',feeAmt:50000,parts:[{id:'P1',name:'A'},{id:'P2',name:'B'}],matches:[],ko:null,sponsors:[{id:'s1',name:'Toko'}],venue:'GOR A'},{id:'T2',name:'Cup Februari',format:'league',parts:[],matches:[]});db.cur='T1';");
 const goList=async()=>{await p.evaluate(()=>window.DX.go('home'));await p.waitForTimeout(400);};
 await goList();let v=await p.textContent('#view');ok('Daftar turnamen tampil dengan tombol Arsipkan',/Cup Januari/.test(v)&&!!(await p.$('[data-arch]')));
 // simpan template
 await p.evaluate(()=>window.DX.tplSave());await p.waitForTimeout(200);await p.fill('#tpN','Format Bulanan');await p.click('.dlg [data-s]');await p.waitForTimeout(400);
 let d=await raw(p);const tp=d.orgs[0].templates&&d.orgs[0].templates[0];
 ok('Template tersimpan di komunitas aktif tanpa peserta/sponsor',tp&&tp.name==='Format Bulanan'&&tp.cfg.groups===8&&tp.cfg.tables===12&&tp.cfg.timeLimit===25&&!tp.cfg.parts&&!tp.cfg.sponsors&&!tp.cfg.venue&&!tp.cfg.id,tp&&Object.keys(tp.cfg));
 // buat dari template
 await goList();await p.evaluate(()=>window.DX.tplNew());await p.waitForTimeout(200);await p.fill('#tpT','Cup Maret');await p.fill('#tpV','GOR B');await p.click('.dlg [data-s]');await p.waitForTimeout(400);
 d=await raw(p);const t3=d.tours.find(x=>x.name==='Cup Maret');ok('Turnamen baru dari template: pengaturan ikut, data kosong',t3&&t3.groups===8&&t3.tables===12&&JSON.stringify(t3.crit)==='["pts","diff"]'&&t3.parts.length===0&&t3.matches.length===0&&t3.venue==='GOR B'&&d.cur===t3.id&&d.tourOrg[t3.id]===d.orgCur,t3&&{g:t3.groups,tb:t3.tables});
 // arsipkan turnamen aktif
 await goList();await p.click('[data-arch="'+t3.id+'"]');await p.waitForTimeout(200);await p.click('.dlg [data-y]');await p.waitForTimeout(400);
 d=await raw(p);ok('Arsipkan turnamen aktif: pindah ke turnamen lain',d.tourArch[t3.id]&&d.cur!==t3.id,{cur:d.cur});
 await goList();v=await p.textContent('#view');ok('Bagian Arsip muncul',/Arsip \(1\)/.test(v));
 const drawerNames=await p.evaluate(()=>{const html=document.body.innerHTML;return html;});
 await p.click('#menuBtn').catch(()=>{});await p.waitForTimeout(300);const dw=await p.evaluate(()=>{const e=document.querySelector('.dw');return e?e.textContent:'';});
 ok('Turnamen terarsip disembunyikan dari menu samping',dw===''||!/Cup Maret/.test(dw),dw.slice(0,120));
 await p.keyboard.press('Escape').catch(()=>{});await p.evaluate(()=>{const x=document.querySelector('.dw-x');x&&x.click();});
 // rekap tetap memuat turnamen terarsip
 await act(p,"db.seasons=[{id:'S1',name:'Musim',tours:['T1','"+t3.id+"'],pts:{}}];");d=await raw(p);ok('Rekap musim tetap menyimpan turnamen terarsip',d.seasons[0].tours.includes(t3.id));
 // keluarkan dari arsip
 await goList();await p.evaluate(()=>{const s=document.querySelector('details');if(s)s.open=true;});await p.click('[data-unarch="'+t3.id+'"]');await p.waitForTimeout(400);
 d=await raw(p);ok('Keluarkan dari arsip',!d.tourArch[t3.id]);
 // undo tidak mengembalikan pengarsipan / template (dicatat di Riwayat)
 const L=await p.evaluate(()=>window.__dxo.audit.all());ok('Arsip & template tercatat di Riwayat',L.some(e=>e.type==='arsip')&&L.some(e=>e.type==='template'));
 // mode terkunci: ditolak
 await p.evaluate(h=>localStorage.setItem('dxo_pin',h),crypto.createHash('sha256').update('dxo|1234').digest('hex'));await p.reload();await p.waitForTimeout(400);
 const n0=(await raw(p)).orgs[0].templates.length;await p.evaluate(()=>window.DX.tplSave());await p.waitForTimeout(200);ok('Mode terkunci: simpan template ditolak',!(await p.$('#tpN')));
 await p.screenshot({path:'/home/claude/patch/test/t5b.png'});
 ok('Tidak ada error JS',errs.length===0,errs);
 console.log(R.filter(x=>x.ok).length+'/'+R.length+' lulus');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
