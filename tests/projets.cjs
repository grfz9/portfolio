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
      const wave=page.locator('.project-tide');
      const nav=page.locator('.navlinks a[href="#projets"]');
      const open=async()=>{
        if(mobile) await page.tap('.nav-toggle');
        await nav.click();
      };
      // Le défilement libre garde le texte et les liens accessibles.
      await page.locator('.feat-visual').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForSelector('.feat-visual .project-tide');
      await page.keyboard.press('Escape');
      assert.equal(await wave.count(),0);
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await open();
      await page.waitForSelector('.tide-screen');
      assert.equal(await wave.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
      assert.equal(new URL(page.url()).hash,'#projets');
      await wave.waitFor({state:'detached'});
      const bounds=await page.locator('#projets').boundingBox();
      assert.ok(bounds.y>=0 && bounds.y<100);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),page.viewportSize().width);

      // La transition peut être rejouée ou désactivée en cours de route.
      await open();
      await page.waitForSelector('.tide-screen');
      await page.emulateMedia({reducedMotion:'reduce'});
      await wave.waitFor({state:'detached'});
      await open();
      assert.equal(await wave.count(),0);
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.evaluate(()=>document.body.classList.add('no-fx'));
      await open();
      assert.equal(await wave.count(),0);
      await page.close();
      console.log(mobile?'Mobile OK':'Ordinateur OK');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}

run().catch(error=>{console.error(error);process.exitCode=1;});
