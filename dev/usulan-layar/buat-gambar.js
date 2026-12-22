const { chromium } = require('/opt/npm-tools/node_modules/playwright');const D='/tmp/claude-0/s/219260795495/scratchpad/mock/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});
for(const v of ['a','b','c','d','e']){await p.goto('file://'+D+'m.html#'+v);await p.reload();await p.waitForTimeout(300);await p.screenshot({path:D+'usul-'+v+'.png'});}await b.close();})();
