import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
});
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('http://127.0.0.1:8795/index/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Vivir la experiencia' }).click();
  assert.equal(await page.locator('.panorama-label:visible').count(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const tower = page.locator('.tower-inspect');
  const door = page.locator('.cabin-door');
  for (const [width, height] of [
    [1280, 720],
    [844, 390],
    [390, 844],
    [320, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.keyboard.press('End');
    await page.locator('.horizon-view').evaluate((el) => {
      el.scrollLeft = el.scrollWidth;
    });
    for (const control of [tower, door]) {
      const label = control.locator('.panorama-label');
      await control.hover();
      await label.waitFor({ timeout: 3000 });
      const box = await label.boundingBox();
      assert.ok(
        box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= height,
        JSON.stringify({ width, box }),
      );
      const lights = await page
        .locator('.panorama .tower-glow circle, .panorama circle.tower-glow')
        .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().toJSON()));
      assert.equal(lights.length, 7);
      for (const light of lights)
        assert.ok(
          !light.width ||
            box.y >= light.bottom ||
            box.y + box.height <= light.top ||
            box.x + box.width <= light.left ||
            box.x >= light.right,
        );
      if (process.env.LABEL_CAPTURE && control === tower)
        await page.screenshot({ path: process.env.LABEL_CAPTURE + width + '.png' });
      await label.hover();
      assert.ok(await label.isVisible());
      await page.mouse.move(5, 5);
      assert.ok(await label.isHidden());
    }
  }
  await tower.focus();
  await page.keyboard.press('Tab');
  assert.ok(await door.locator('.panorama-label').isVisible());
  if (process.env.LABEL_CAPTURE)
    await page.screenshot({ path: process.env.LABEL_CAPTURE + 'keyboard.png' });
  await page.keyboard.press('Shift+Tab');
  assert.ok(await tower.locator('.panorama-label').isVisible());
  await page.keyboard.press('Enter');
  await page.locator('.tower-panel[open]').waitFor();
  assert.equal(await page.locator('.panorama-label:visible').count(), 0);
  const touch = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce' });
  touch.on('pageerror', (e) => errors.push(e.message));
  touch.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await touch.goto('http://127.0.0.1:8795/index/', { waitUntil: 'networkidle' });
  const button = (name) => touch.getByRole('button', { name, exact: true });
  const labels = touch.locator('.panorama-label:visible');
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [320, 844],
    [568, 320],
  ]) {
    await touch.setViewportSize({ width, height });
    await button('Vivir la experiencia').tap();
    await labels.first().waitFor({ timeout: 3000 });
    assert.equal(await labels.count(), 2);
    assert.ok(
      await labels.evaluateAll((nodes) =>
        nodes.every((n) => {
          const r = n.getBoundingClientRect();
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            r.top >= 0 &&
            r.bottom < document.querySelector('.trail-actions').getBoundingClientRect().top &&
            !document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button')
          );
        }),
      ),
      'Hints must fit and allow gestures at ' + width,
    );
    if (process.env.TOUCH_CAPTURE)
      await touch.screenshot({ path: process.env.TOUCH_CAPTURE + width + '.png' });
    if (width === 390) {
      await touch.locator('.tower-inspect').tap();
      await button('Cerrar inspección').tap();
    } else if (width === 844) {
      await touch.locator('.cabin-door').tap();
      await button('Volver al lago').tap();
    } else if (width === 320) {
      await touch.locator('.horizon-view').evaluate((node) => {
        node.scrollLeft -= 100;
      });
    }
    await labels.first().waitFor({ state: 'hidden', timeout: width === 568 ? 6500 : 1500 });
    await button('Salir de la experiencia').tap();
    await touch.locator('.horizon').waitFor({ state: 'hidden' });
  }
  assert.deepEqual(errors, []);
  console.log('Panorama labels OK');
} finally {
  await browser.close();
}
