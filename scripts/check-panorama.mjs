import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('http://127.0.0.1:8795/index/', { waitUntil: 'networkidle' });
  const button = (name) => page.getByRole('button', { name, exact: true });
  const open = button('Vivir la experiencia');
  const hide = button('Ocultar controles del lago');
  const show = button('Mostrar controles del lago');
  const exit = button('Salir de la experiencia');
  const porch = button('Porche');
  await open.tap();
  await porch.tap();
  await hide.press('Enter');
  assert.equal(await show.getAttribute('aria-expanded'), 'false');
  assert.ok(await show.evaluate((el) => el === document.activeElement));
  assert.ok(await page.locator('#panorama-actions').isHidden());
  assert.ok(await exit.isVisible());
  await page.keyboard.press('Space');
  assert.equal(await hide.getAttribute('aria-expanded'), 'true');
  assert.equal(await porch.getAttribute('aria-pressed'), 'false');
  await porch.tap();
  await hide.tap();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await button('Pausar animaciones').tap();
  const view = page.locator('.horizon-view');
  const position = () => view.evaluate((el) => el.scrollLeft);
  const initial = await position();
  await page.keyboard.press('ArrowLeft');
  assert.ok((await position()) < initial);
  await button('Reanudar animaciones').tap();
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await page
      .locator('canvas.lake')
      .evaluate((el) =>
        el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }),
      );
    assert.ok((await show.isVisible()) && (await exit.isVisible()));
    assert.ok(await porch.isHidden());
    if (process.env.PANORAMA_CAPTURE)
      await page.screenshot({ path: process.env.PANORAMA_CAPTURE + width + '.png' });
    const offset = await position();
    await show.tap();
    assert.equal(await position(), offset);
    await hide.tap();
  }
  await page.keyboard.press('Escape');
  await page.locator('dialog.horizon').waitFor({ state: 'hidden' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open.tap();
  await porch.waitFor();
  await hide.tap();
  await exit.tap();
  await page.locator('dialog.horizon').waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
  console.log('Panorama controls, focus, framing and exit OK');
} finally {
  await browser.close();
}
