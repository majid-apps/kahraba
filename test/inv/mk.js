const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:1});
for(const n of ['inv1','inv2']){await p.goto('file://'+__dirname+'/'+n+'.html');await p.waitForTimeout(300);await p.evaluate(()=>document.fonts.ready);
  const el=await p.$('body');await el.screenshot({path:__dirname+'/'+n+'.png'})}await b.close()})();
