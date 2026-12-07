const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:800}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await p.waitForTimeout(1500);
console.log('sw',await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active}));
const man=await p.evaluate(async()=>(await fetch('manifest.webmanifest')).json());console.log('manifest',man.name,man.icons.length);
await p.reload();await p.waitForTimeout(800);await c.setOffline(true);await p.reload();await p.waitForTimeout(800);console.log('offline title',await p.title(),'| main',(await p.textContent('main')).slice(0,40));
await p.screenshot({path:'test/pwa.png'});console.log('errs',errs);await b.close()})();
