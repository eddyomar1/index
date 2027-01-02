import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
});
try {
  const page = await browser.newPage({
    viewport: { width: 1983, height: 793 },
    reducedMotion: 'reduce',
    hasTouch: true,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('http://127.0.0.1:8795/index/', { waitUntil: 'networkidle' });
  const button = (name) => page.getByRole('button', { name, exact: true });
  await button('Vivir la experiencia').click();
  const porch = button('Porche');
  const indoor = button('Luz interior');
  const snap = async () =>
    sharp(await page.screenshot())
      .extract({ left: 0, top: 0, width: 1983, height: 600 })
      .removeAlpha()
      .raw()
      .toBuffer();
  await porch.waitFor();
  await page.locator('.panorama[data-hint=false]').waitFor();
  const before = await snap();
  await porch.tap();
  await page.locator('.cabin-shade image').waitFor({ state: 'attached' });
  await page.evaluate(async () => {
    const source = new Image();
    source.src = '/index/world/lake.webp';
    await source.decode();
  });
  const after = await snap();
  let bulb = 0,
    wood = 0;
  for (let k = 0; k < before.length; k += 3) {
    const x = (k / 3) % 1983,
      y = Math.floor(k / 3 / 1983);
    if (before[k] === after[k] && before[k + 1] === after[k + 1] && before[k + 2] === after[k + 2])
      continue;
    assert.ok(x >= 1536 && x < 1609 && y >= 446 && y < 529, 'Unexpected change at ' + x + ',' + y);
    if (before[k] - after[k] > 120 && x >= 1567 && x < 1579 && y >= 473 && y <= 481) bulb++;
    if (before[k] - after[k] > 30 && y >= 506) wood++;
  }
  assert.ok(bulb > 40 && wood > 40, JSON.stringify({ bulb, wood }));
  await indoor.press('Space');
  await porch.press('Enter');
  assert.equal(await indoor.getAttribute('aria-pressed'), 'false');
  assert.equal(await porch.getAttribute('aria-pressed'), 'true');
  await indoor.tap();
  assert.ok(before.equals(await snap()));
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('.horizon-view').evaluate((node) => {
      node.scrollLeft = 0;
    });
    await porch.tap();
    const view = page.locator('.horizon-view');
    const position = () => view.evaluate((node) => node.scrollLeft);
    const x = await view.evaluate((node) => (node.scrollWidth * 1573) / 1983 - node.scrollLeft);
    assert.ok(x > 0 && x < width);
    const offset = await position();
    if (process.env.PORCH_CAPTURE)
      await page.screenshot({ path: process.env.PORCH_CAPTURE + width + '.png' });
    await porch.tap();
    assert.equal(await position(), offset);
  }
  await page.keyboard.press('Escape');
  assert.deepEqual(errors, []);
  console.log('Porch light, independent switches and framing OK');
} finally {
  await browser.close();
}
