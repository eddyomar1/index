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
  await button('Vivir la experiencia').tap();
  await button('Porche').tap();
  await button('Luz interior').tap();
  await button('Ver lago').tap();
  const view = page.locator('.horizon-view');
  const checkReturn = async (manual) => {
    await page.waitForFunction(
      (manual) => {
        const node = document.querySelector('.horizon-view');
        const range = node.scrollWidth - node.clientWidth;
        const expected = manual
          ? range * 0.35
          : (node.scrollWidth * 1190) / 1983 - node.clientWidth / 2;
        return Math.abs(node.scrollLeft - Math.min(range, expected)) <= 1;
      },
      manual,
      { timeout: 5000 },
    );
  };
  await checkReturn(false);
  await button('Ver taller').tap();
  const surface = page.locator('canvas.trail');
  const visitSoftware = async (mobile) => {
    const software = page.getByRole('link', { name: 'Proyectos de software', exact: true });
    const capture = process.env.SOFTWARE_CAPTURE;
    if (capture)
      await page.screenshot({ path: capture + (mobile ? 'mobile' : 'desktop') + '.png' });
    if (mobile) await software.tap();
    else await software.press('Enter');
    await page.locator('#proyectos:focus').waitFor({ timeout: 5000 });
    assert.ok((await page.locator('#proyectos .featured-card-link').count()) > 0);
    const back = button('Volver al taller');
    await back.waitFor();
    if (capture)
      await page.screenshot({
        path: capture + (mobile ? 'projects-mobile' : 'projects-desktop') + '.png',
      });
    if (mobile) {
      await back.tap();
      await page.locator('.trail-actions a[href="#proyectos"]:focus').waitFor();
      await software.tap();
      await back.waitFor();
    }
    const card = page.locator('.featured-card-link').nth(mobile ? 0 : 1);
    if (mobile) await card.tap();
    else await card.press('Enter');
    const resume = page.getByRole('link', { name: 'Volver al taller', exact: true });
    await resume.waitFor({ timeout: 8000 });
    if (!mobile) {
      const next = page.locator('main a.text-link[href*="/proyectos/"]');
      const href = await next.getAttribute('href');
      await next.press('Enter');
      await page.waitForURL(new URL(href, url).href, { timeout: 8000 });
    }
    if (process.env.CASE_CAPTURE)
      await page.screenshot({
        path: process.env.CASE_CAPTURE + (mobile ? 'mobile' : 'desktop') + '.png',
      });
    if (mobile) await resume.tap();
    else await resume.press('Enter');
    await page.locator('.trail-actions a[href="#proyectos"]:focus').waitFor({ timeout: 5000 });
    await page.locator('.monitor-link:visible').first().waitFor();
  };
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
    if (id === 'catalogo') {
      await visitSoftware(true);
      const restored = await link.boundingBox();
      assert.ok(Math.abs(after.x - restored.x) <= 1, 'Software return must preserve desk position');
    }
    await link.tap();
    await page.locator('#' + id + ':focus').waitFor();
    await page.setViewportSize({ width: 844, height: 390 });
    await button('Volver al taller').tap();
    await page.locator('.monitor-link[href="#' + id + '"]:focus').waitFor();
    await button('Volver al lago').tap();
    for (const light of ['Porche', 'Luz interior']) {
      assert.equal(await button(light).getAttribute('aria-pressed'), 'false');
    }
    const manual = id === 'monitoreo-control';
    await checkReturn(manual);
    const width = manual ? 1280 : 390;
    await page.setViewportSize({ width, height: manual ? 720 : 844 });
    await checkReturn(manual);
    if (process.env.RESUME_CAPTURE)
      await page.screenshot({ path: process.env.RESUME_CAPTURE + width + '.png' });
    if (!manual) {
      await view.evaluate((node) => {
        node.scrollLeft = (node.scrollWidth - node.clientWidth) * 0.35;
      });
      await checkReturn(true);
    }
    await button('Ver taller').tap();
    await link.waitFor();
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
  await visitSoftware(false);
  if (process.env.WORKSHOP_CAPTURE) await page.screenshot({ path: process.env.WORKSHOP_CAPTURE });
  await button('Salir de la experiencia').tap();
  await button('Abrir taller interactivo').tap();
  await button('Volver al lago').tap();
  assert.ok(
    await view.evaluate(
      (node) => Math.abs(node.scrollWidth - node.clientWidth - node.scrollLeft) <= 1,
    ),
  );
  await page.goto(url + 'proyectos/p3w/', { waitUntil: 'networkidle' });
  assert.ok(await page.getByRole('link', { name: 'Volver al taller' }).isHidden());
  assert.ok(await page.getByRole('link', { name: 'Todos los proyectos' }).isVisible());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
