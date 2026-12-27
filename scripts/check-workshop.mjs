import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = 'http://127.0.0.1:8795/index/';
const webgl = process.env.WORKSHOP_WEBGL === '1';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: webgl ? ['--enable-unsafe-swiftshader'] : ['--disable-webgl'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(url);
  const session = await page.context().newCDPSession(page);
  const touch = (type, ...touchPoints) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints });
  const button = (name) => page.getByRole('button', { name, exact: true });
  await button('Abrir taller interactivo').tap();
  const surface = page.locator('canvas.trail');
  for (const [id, direction] of [
    ['catalogo', 1],
    ['monitoreo-control', -1],
  ]) {
    const link = page.locator('.monitor-link[href="#' + id + '"]');
    await link.waitFor();
    assert.equal(await surface.getAttribute('data-renderer'), webgl ? 'webgl' : 'canvas');
    await page.setViewportSize({ width: 390, height: 844 });
    const rect = await surface.boundingBox();
    assert.ok(rect.height > rect.width, 'Start in portrait orientation');
    const before = await link.boundingBox();
    const point = (step) => ({
      x: rect.x + rect.width * (0.5 + (direction * step) / 64),
      y: rect.y + rect.height * 0.66,
    });
    await touch('touchStart', point(0));
    for (let step = 1; step <= 8; step++) await touch('touchMove', point(step));
    await touch('touchEnd');
    const after = await link.boundingBox();
    assert.ok((after.x - before.x) * direction > 1, 'The monitor must follow the gesture');
    await link.tap();
    await page.locator('#' + id + ':focus').waitFor();
    await page.setViewportSize({ width: 844, height: 390 });
    await button('Volver al taller').tap();
    await page.locator('.monitor-link[href="#' + id + '"]:focus').waitFor();
    console.log(id, await surface.getAttribute('data-renderer'), 'OK');
  }
  const center = button('Centrar monitores');
  assert.ok(await center.isHidden());
  await page.setViewportSize({ width: 320, height: 844 });
  for (const direction of [1, -1]) {
    await touch('touchStart', { x: 160 - direction * 120, y: 550 });
    for (let i = 1; i <= 8; i++) {
      await touch('touchMove', { x: 160 + direction * (i * 30 - 120), y: 550 });
    }
    await touch('touchEnd');
    await center.waitFor({ timeout: 5000 });
    assert.equal(await page.locator('.monitor-link:visible').count(), 0);
    if (process.env.WORKSHOP_EDGE_CAPTURE && direction === 1) {
      await page.screenshot({ path: process.env.WORKSHOP_EDGE_CAPTURE });
    }
    if (direction === 1) await center.tap();
    else await center.press('Enter');
    await center.waitFor({ state: 'hidden', timeout: 5000 });
    assert.equal(await page.locator('.monitor-link:visible').count(), 2);
    assert.equal(await page.locator('.monitor-link:focus').count(), 1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [key, id] of [
    ['ArrowLeft', 'monitoreo-control'],
    ['ArrowRight', 'catalogo'],
  ]) {
    await page.keyboard.press(key);
    await page.keyboard.press(key);
    await center.waitFor({ timeout: 5000 });
    assert.equal(await page.locator('.monitor-link:visible').count(), 1);
    await center.tap();
    assert.equal(await page.locator('.monitor-link:focus').getAttribute('href'), '#' + id);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  assert.ok(await center.isHidden());
  if (process.env.WORKSHOP_CAPTURE) await page.screenshot({ path: process.env.WORKSHOP_CAPTURE });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
