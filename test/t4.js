const {chromium}=require('playwright');const D='/tmp/claude-0/s/456348499498/scratchpad/kahraba/';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route('**/fonts.g*/**',r=>r.abort());
await p.goto('file://'+D+'send/daftar-kahraba.html');await p.waitForTimeout(500);
await p.evaluate(()=>{location.hash='more'});await p.waitForTimeout(200);
console.log('title:',await p.title(),'| badge:',await p.textContent('#sync'),'| errors:',e);await b.close()})();
