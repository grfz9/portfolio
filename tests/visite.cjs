// Lancer le serveur HTTP du portfolio avant ce test (voir README).
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const url = 'http://127.0.0.1:3000/?monde';
const chapters = {
  accueil: ['maison', 'cv', 'langues', 'poste'],
  competences: ['serveurs', 'cisco'],
  projets: ['netscan', 'atelier', 'iut', 'arcade'],
  experiences: ['lycee', 'iut', 'dhl', 'chantier', 'bureau']
};

async function testJournal(page) {
  const panel = page.locator('#wd-panel');
  const pages = new Set();
  await page.goto(url);
  await page.waitForSelector('[data-intro="1"]');
  assert.match(await panel.innerText(), /clavier/);
  await page.keyboard.press('Enter');
  assert.match(await panel.innerText(), /Lina/);
  await panel.locator('[data-intro="0"]').click();
  for(let i=1;i<=3;i++)await panel.locator('[data-intro="'+i+'"]').click();
  assert.ok(await panel.isHidden());
  await page.click('#wd-help');
  await panel.locator('[data-intro="0"]').click();
  await page.keyboard.press('Escape');
  assert.ok(await panel.isHidden());
  await page.reload();
  await page.waitForSelector('#wd-book');
  assert.ok(await panel.isHidden());
  await page.keyboard.press('j');
  for (const [chapter, ids] of Object.entries(chapters)) {
    await panel.locator('[data-chapter="' + chapter + '"]').click();
    for (const id of ids) {
      await panel.locator('[data-exhibit="' + id + '"]').click();
      assert.equal(await panel.getAttribute('data-place'), id);
      assert.equal(await panel.locator('#wd-p-title').isVisible(), true);
      await panel.locator('[data-note="1"]').click();
      assert.ok(await panel.locator('.journal-note').innerText());
      await panel.locator('[data-book]').click();
      pages.add(id);
      assert.equal(await page.locator('#wd-pages').textContent(), pages.size + ' / 14');
    }
  }
  assert.equal(pages.size, 14);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#wd-location').textContent(), 'Place de la Fontaine');
  assert.match(await page.locator('#wd-count').textContent(), /^0 lieu/);
  await page.reload();
  await page.waitForSelector('#wd-book');
  assert.equal(await page.locator('#wd-pages').textContent(), '14 / 14');

  await page.keyboard.press('m');
  await panel.locator('[data-walk="accueil"]').click();
  await page.waitForSelector('.in-museum');
  await page.keyboard.down('ArrowLeft');
  await page.waitForSelector('#wd-enter:visible');
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.press('e');
  assert.equal(await panel.getAttribute('data-place'), 'langues');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await panel.getAttribute('data-place'), 'cv');
  await panel.locator('[data-act="0"]').click();
  await page.waitForSelector('.win iframe');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.win', {state:'detached'});
  assert.equal(await panel.isVisible(), true);
  await page.keyboard.press('e');
  assert.equal(await panel.isVisible(), false);
  await page.keyboard.press('Escape');
  await page.click('#wd-classic');
  await page.waitForSelector('#world', {state:'detached'});
}

async function testTouch(page) {
  await page.goto(url);
  await page.waitForSelector('[data-intro="1"]');
  assert.match(await page.locator('#wd-panel').innerText(),/Touche le sol/);
  await page.tap('[data-gallery]');
  await page.reload();
  await page.tap('#wd-book');
  await page.tap('[data-chapter="projets"]');
  await page.tap('[data-exhibit="netscan"]');
  await page.tap('[data-zoom]:first-child');
  assert.equal(await page.locator('[data-zoom][aria-expanded=true]').count(), 1);
  await page.keyboard.press('Escape');

  // Deux balayages suivis d'un appui immédiat sur le bouton de retour.
  const cdp = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints});
  for (const direction of [-1, 1]) {
    const body = page.locator('#wd-panel .wd-p-body');
    await body.evaluate(el => {el.scrollTop = 0;});
    const rect = await body.boundingBox();
    const x = rect.x + (direction < 0 ? rect.width - 36 : 36);
    const y = rect.y + 40;
    await send('touchStart', [{x,y}]);
    for (let i=1; i<=8; i++) await send('touchMove', [{x:x+direction*i*22,y:y+i}]);
    await send('touchEnd', []);
    assert.equal(await page.locator('#wd-panel').getAttribute('data-place'),
      direction < 0 ? 'atelier' : 'netscan');
  }
  await page.tap('[data-gallery]');
  await page.tap('#wd-places');
  for (const [width,height] of [[320,568],[390,844],[820,390]]) {
    await page.setViewportSize({width,height});
    const fits = await page.locator('#wd-panel .wd-p-body').evaluate(el => el.scrollWidth <= el.clientWidth + 1);
    assert.ok(fits, 'Débordement sur le plan à ' + width + ' px');
  }
}

async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  const errors = [];
  try {
    for (const [test,options] of [
      [testJournal,{viewport:{width:1366,height:820}}],
      [testTouch,{viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'}]
    ]) {
      const page = await browser.newPage(options);
      page.on('pageerror', err => errors.push(err.message));
      await page.route('https://**/*', route => route.abort());
      await test(page);
      await page.close();
      console.log(test.name + ' OK');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
