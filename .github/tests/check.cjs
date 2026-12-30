const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const {chromium}=require(process.env.PW_LIB||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true});
 const url=file=>process.env.SITE_URL?new URL(file,process.env.SITE_URL).href:pathToFileURL(path.resolve(file)).href;
 for(const [width,ru] of [[390,true],[1440,false],[320,true]]){
 const p=await browser.newPage({viewport:{width,height:844},locale:ru?'ru-RU':'en-US',reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
 await p.route('**/*',r=>r.request().method()==='GET'&&['file:','https:'].includes(new URL(r.request().url()).protocol)&&['','0mrcraft0.github.io'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 const l=s=>p.locator(s).first(),click=s=>l(s).click(),text=s=>l(s).innerText();
 await p.goto(url('index.html'),{timeout:30000});
 assert.equal(await l('html').getAttribute('lang'),ru?'ru':'en');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal scroll '+width);
 await click('[data-language=en]');
 await click('[data-language=ru]');if(!ru)await click('[data-language=en]');
 await click('[data-appearance]');
await click('.hero-buttons [data-dashboard]');
 await click('[data-menu="AI Chat"]');
 await click('[data-rename]');
 await l('dialog input').fill('Work');
 await click('dialog form button');
 await click('[data-archive]');
 await click('[data-archives]');
 await click('dialog .upgrade-list button');assert.ok((await text('#thread-tools select')).includes('Work'));
 await click('[data-menu="Billing"]');
 await click('.dash-panel button');
 await click('dialog .upgrade-row button');assert.ok((await text('.dash-title')).toLowerCase().includes('free'));
 await click('[data-menu="Settings"]');
 await l('.settings-panel input').fill('Sam');
 await click('[data-action=save]');assert.equal(await l('.user-chip span').textContent(),'Sam');
 await p.keyboard.press('Escape');
 await p.evaluate(()=>localStorage.setItem('other-demo','ok'));
 await click('.reset-demo');
 await Promise.all([p.waitForNavigation(),click('[data-confirm-reset]')]);assert.equal(await p.evaluate(()=>localStorage.getItem('other-demo')),'ok')
 assert.deepEqual(errors,[]);console.log(width,'OK');
 await p.close();
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
