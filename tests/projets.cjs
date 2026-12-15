// Lancer le serveur local sur le port 3000 avant ce test.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function run(){
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  const errors = [];
  try {
    for(const mobile of [false,true]){
      const page = await browser.newPage({
        viewport:mobile ? {width:375,height:812} : {width:1366,height:800},
        isMobile:mobile,hasTouch:mobile
      });
      page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(5000);
      await page.route('https://**/*',route=>route.abort());
      await page.goto('http://127.0.0.1:3000/?classique');
      const nav=page.locator('.navlinks a[href="#projets"]');
      const open=async()=>{
        if(mobile) await page.tap('.nav-toggle');
        await nav.click();
      };
      await page.evaluate(()=>{
        window.reveals = [];
        document.addEventListener('animationstart',e=>{
          if(e.target.closest('#projets')) window.reveals.push(e.animationName);
        });
      });
      await open();
      await page.waitForFunction(()=>window.reveals.includes('classicRise'));
      await page.waitForFunction(()=>Math.abs(document.querySelector('#projets').getBoundingClientRect().top-78)<2);
      assert.equal(new URL(page.url()).hash,'#projets');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),page.viewportSize().width);
      assert.equal(await page.locator('#projets .proj-card').count(),4);
      await page.locator('.proj-open').first().click();
      await page.waitForSelector('.win');
      await page.keyboard.press('Escape');
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.locator('#competences').evaluate(el=>el.scrollIntoView());
      assert.equal(await page.locator('#competences .section-head').evaluate(el=>getComputedStyle(el).animationName),'none');
      assert.equal(await page.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto');
      await page.close();
      console.log(mobile?'Mobile OK':'Ordinateur OK');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}

run().catch(error=>{console.error(error);process.exitCode=1;});
