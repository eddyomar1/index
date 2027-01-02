import assert from 'node:assert/strict';
import sharp from 'sharp';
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
  const lake = button('Ver lago');
  const cabin = button('Ver cabaña');
  const centered = async (x) => {
    await page.waitForFunction(
      (point) => {
        const node = document.querySelector('.horizon-view');
        const wanted = (node.scrollWidth * point) / 1983 - node.clientWidth / 2;
        return (
          Math.abs(
            node.scrollLeft - Math.min(node.scrollWidth - node.clientWidth, Math.max(0, wanted)),
          ) <= 1
        );
      },
      x,
      { timeout: 5000 },
    );
    assert.equal(await porch.getAttribute('aria-pressed'), 'false');
  };
  await lake.tap();
  await centered(1190);
  await page.setViewportSize({ width: 1280, height: 720 });
  await centered(1190);
  if (process.env.LANDMARK_CAPTURE)
    await page.screenshot({ path: process.env.LANDMARK_CAPTURE + 'desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await centered(1190);
  if (process.env.LANDMARK_CAPTURE)
    await page.screenshot({ path: process.env.LANDMARK_CAPTURE + 'mobile.png' });
  // A manual pan must survive clamping, even when the full scene fits.
  for (const x of [1780, 1190]) {
    await page.locator('.horizon-view').evaluate(async (node, point) => {
      node.scrollLeft = (node.scrollWidth * point) / 1983 - node.clientWidth / 2;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, x);
    await centered(x);
    for (const [width, height] of [
      [844, 390],
      [1024, 360],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await centered(x);
      if (process.env.ROTATION_CAPTURE && width === 390)
        await page.screenshot({ path: process.env.ROTATION_CAPTURE + x + '.png' });
    }
  }
  await cabin.press('Enter');
  await centered(1730);
  const inspect = button('Inspeccionar balizas de la torre');
  const door = button('Entrar al taller por la puerta');
  const back = button('Volver al lago');
  for (const [width, height] of [
    [390, 844],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await centered(1730);
    if (width === 390) await inspect.tap();
    else await inspect.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Balizas de la torre' });
    await panel.waitFor({ timeout: 4000 });
    for (const name of ['Cima', 'Medio', 'Inferior']) {
      if (width === 390) await button(name).tap();
      else await button(name).press('Enter');
      assert.equal(await button(name).getAttribute('aria-pressed'), 'true');
      assert.equal(await panel.locator('svg circle').count(), name === 'Cima' ? 1 : 3);
      if (name === 'Cima') {
        const preview = panel.locator('svg');
        const initial = await preview.screenshot();
        for (const state of ['Apagada', 'Encendida']) {
          if (width === 390) await button(state).tap();
          else await button(state).press('Space');
          assert.equal(await button(state).getAttribute('aria-pressed'), 'true');
          const shot = await preview.screenshot();
          if (state === 'Apagada') {
            const red = async (png) => {
              const { data, info } = await sharp(png)
                .extractChannel('red')
                .raw()
                .toBuffer({ resolveWithObject: true });
              return data[
                Math.floor(info.height / 2) * info.width + Math.round((info.width * 98.5) / 196)
              ];
            };
            assert.ok(
              (await red(initial)) - (await red(shot)) > 100,
              'The mast light should darken',
            );
          } else assert.ok(shot.equals(initial), 'The original mast should be restored');
          if (process.env.BEACON_CAPTURE)
            await page.screenshot({ path: process.env.BEACON_CAPTURE + width + state + '.png' });
        }
      } else {
        assert.ok(await button('Apagada').isHidden());
        const preview = panel.locator('svg');
        const initial = await preview.screenshot();
        const centers = await preview.locator('circle').evaluateAll((nodes) =>
          nodes.map((node) => {
            const box = node.ownerSVGElement.viewBox.baseVal;
            return [
              (node.cx.baseVal.value - box.x) / box.width,
              (node.cy.baseVal.value - box.y) / box.height,
            ];
          }),
        );
        const samples = async (png) => {
          const { data, info } = await sharp(png)
            .extractChannel('red')
            .raw()
            .toBuffer({ resolveWithObject: true });
          return centers.map(
            ([x, y]) => data[Math.floor(info.height * y) * info.width + Math.floor(info.width * x)],
          );
        };
        const baseline = await samples(initial);
        for (const [i, position] of ['Izquierda', 'Centro', 'Derecha'].entries()) {
          const control = button(position);
          const toggle = () => (width === 390 ? control.tap() : control.press('Space'));
          await toggle();
          assert.equal(await control.getAttribute('aria-pressed'), 'false');
          const changed = await samples(await preview.screenshot());
          baseline.forEach((red, j) =>
            assert.ok(
              i === j ? red - changed[j] > 100 : red === changed[j],
              position + ' must only darken its own beacon',
            ),
          );
          if (process.env.SIDE_CAPTURE && i === 1)
            await page.screenshot({ path: process.env.SIDE_CAPTURE + width + name + '.png' });
          await toggle();
          assert.ok((await preview.screenshot()).equals(initial), 'Restore the original level');
        }
      }
      if (process.env.TOWER_CAPTURE && name === (width === 390 ? 'Medio' : 'Inferior'))
        await page.screenshot({ path: process.env.TOWER_CAPTURE + width + '.png' });
    }
    const monitoring = panel.getByRole('link', { name: 'Ver monitoreo y control' });
    const resume = button('Volver a la torre');
    await button('Centro').tap();
    for (let attempt = 0; attempt < 2; attempt++) {
      if (width === 390) await monitoring.tap();
      else await monitoring.press('Enter');
      await page.locator('#monitoreo-control:focus').waitFor({ timeout: 5000 });
      await resume.waitFor({ timeout: 5000 });
      assert.ok(await button('Volver al taller').isHidden());
      if (process.env.CONTROL_CAPTURE && attempt === 0)
        await page.screenshot({ path: process.env.CONTROL_CAPTURE + width + '-project.png' });
      if (width === 390) await resume.tap();
      else await resume.press('Enter');
      await panel.waitFor({ timeout: 5000 });
      await centered(1730);
      assert.equal(await button('Inferior').getAttribute('aria-pressed'), 'true');
      assert.equal(await button('Centro').getAttribute('aria-pressed'), 'false');
      if (process.env.CONTROL_CAPTURE && attempt === 0)
        await page.screenshot({ path: process.env.CONTROL_CAPTURE + width + '-tower.png' });
    }
    const sizes =
      width === 390
        ? [
            [480, 320],
            [568, 320],
            [844, 390],
            [390, 844],
          ]
        : [[1280, 720]];
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      assert.equal(await button('Centro').getAttribute('aria-pressed'), 'false');
      const fits = await panel.evaluate((el) => {
        const box = el.getBoundingClientRect();
        if (
          box.left < 0 ||
          box.right > innerWidth ||
          box.top < 0 ||
          box.bottom > innerHeight ||
          el.scrollWidth > el.clientWidth ||
          el.scrollHeight > el.clientHeight
        )
          return false;
        return Array.from(el.querySelectorAll('button, a, svg')).every((control) => {
          const rect = control.getBoundingClientRect();
          return (
            rect.width >= 44 &&
            rect.height >= 44 &&
            rect.left >= box.left &&
            rect.right <= box.right &&
            rect.top >= box.top &&
            rect.bottom <= box.bottom
          );
        });
      });
      assert.ok(fits, 'Tower panel must fit and retain touch targets at ' + w + 'x' + h);
      if (process.env.LANDSCAPE_CAPTURE)
        await page.screenshot({ path: process.env.LANDSCAPE_CAPTURE + w + '.png' });
      if (w > h && h <= 390) {
        await button('Centro').tap();
        assert.equal(await button('Centro').getAttribute('aria-pressed'), 'true');
        await button('Centro').tap();
      }
    }
    if (width === 390) await button('Cerrar inspección').tap();
    else await page.keyboard.press('Escape');
    await page.locator('.tower-inspect:focus').waitFor({ timeout: 4000 });
    await centered(1730);
    const activate = (control) => (width === 390 ? control.tap() : control.press('Enter'));
    await activate(hide);
    assert.equal(await page.locator('.tower-inspect, .tower-panel').count(), 0);
    await activate(show);
    assert.ok(await panel.isHidden());
    await activate(inspect);
    assert.equal(await button('Inferior').getAttribute('aria-pressed'), 'true');
    assert.equal(await button('Centro').getAttribute('aria-pressed'), 'false');
    await activate(button('Medio'));
    await activate(button('Izquierda'));
    await activate(button('Cima'));
    await activate(button('Apagada'));
    await page.keyboard.press('Escape');
    if (process.env.DOOR_CAPTURE)
      await page.screenshot({ path: process.env.DOOR_CAPTURE + width + '.png' });
    if (width === 390) await door.tap();
    else await door.press('Enter');
    await back.waitFor();
    await page.waitForFunction(
      () => document.activeElement?.textContent === 'Volver al lago',
      null,
      { timeout: 4000 },
    );
    await back.press('Enter');
    await page.locator('.cabin-door:focus').waitFor({ timeout: 4000 });
    await centered(1730);
    await activate(inspect);
    assert.equal(await button('Apagada').getAttribute('aria-pressed'), 'true');
    await activate(button('Medio'));
    assert.equal(await button('Izquierda').getAttribute('aria-pressed'), 'false');
    if (process.env.RETAIN_CAPTURE)
      await page.screenshot({ path: process.env.RETAIN_CAPTURE + width + '.png' });
    await activate(button('Inferior'));
    assert.equal(await button('Centro').getAttribute('aria-pressed'), 'false');
    if (width === 390) {
      await activate(button('Centro'));
      await activate(button('Medio'));
      await activate(button('Izquierda'));
      await activate(button('Cima'));
      await activate(button('Encendida'));
    }
    await page.keyboard.press('Escape');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await lake.press('Space');
  await centered(1190);
  await hide.press('Enter');
  assert.equal(await show.getAttribute('aria-expanded'), 'false');
  assert.ok(await show.evaluate((el) => el === document.activeElement));
  assert.ok(await page.locator('#panorama-actions').isHidden());
  assert.ok(await inspect.isHidden());
  assert.ok(await door.isHidden());
  assert.ok(await exit.isVisible());
  await page.keyboard.press('End');
  await page.keyboard.press('Space');
  await centered(1730);
  await page.keyboard.press('Home');
  await centered(1190);
  await page.keyboard.press('End');
  await centered(1730);
  assert.equal(await hide.getAttribute('aria-expanded'), 'true');
  assert.equal(await porch.getAttribute('aria-pressed'), 'false');
  await porch.tap();
  await hide.tap();
  const tower = page.locator('.panorama .tower-lights svg');
  assert.ok(await tower.isHidden(), 'Reduced motion keeps the static artwork');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await button('Pausar animaciones').tap();
  const tiers = tower.locator('.tower-tier');
  assert.equal(await tiers.count(), 2);
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.keyboard.press('End');
    await page.waitForFunction(
      () => document.querySelector('.panorama').clientHeight === innerHeight,
    );
    const centers = await tower.locator('g.tower-glow circle').evaluateAll((nodes) =>
      nodes.map((n) => {
        const box = n.getBoundingClientRect();
        return [Math.floor(box.x + box.width / 2), Math.floor(box.y + box.height / 2)];
      }),
    );
    assert.equal(centers.length, 6);
    for (const [time, lit] of [
      [950, 0],
      [400, 1],
    ]) {
      await tower.evaluate((svg, time) => {
        for (const animation of svg.getAnimations({ subtree: true })) {
          if (animation.playState !== 'paused') throw new Error('Beacon still running');
          animation.currentTime = time;
        }
      }, time);
      const png = await page.screenshot();
      const { data, info } = await sharp(png)
        .extractChannel('red')
        .raw()
        .toBuffer({ resolveWithObject: true });
      centers.forEach(([x, y], i) => {
        const red = data[y * info.width + x];
        assert.ok(
          Math.floor(i / 3) === lit ? red > 170 : red < 120,
          'Beacon ' + i + ' red=' + red + ' at ' + time + 'ms, width ' + width,
        );
      });
      if (process.env.CYCLE_CAPTURE)
        await page.screenshot({ path: process.env.CYCLE_CAPTURE + width + '-' + lit + '.png' });
    }
  }
  const view = page.locator('.horizon-view');
  const position = () => view.evaluate((el) => el.scrollLeft);
  const initial = await position();
  await page.keyboard.press('ArrowLeft');
  assert.ok((await position()) < initial);
  await button('Reanudar animaciones').tap();
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.panorama .tower-tier')].every(
      (n) => n.getAnimations()[0]?.playState === 'running',
    ),
  );
  for (const [width, height] of [
    [320, 844],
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
    const bounds = await exit.boundingBox();
    const offsetBeforeSweep = await position();
    const clearance = await view.evaluate((node) => {
      const glow = node.querySelector('circle.tower-glow');
      const controls = [
        ...node
          .closest('dialog')
          .querySelectorAll('.leave-horizon,.motion-control,.panorama-toggle'),
      ];
      const initialBounds = controls.map((control) => control.getBoundingClientRect());
      const start = node.scrollLeft;
      const max = node.scrollWidth - node.clientWidth;
      let gap = Infinity;
      for (const x of [start, 0, max / 2, max]) {
        node.scrollLeft = x;
        const light = glow.getBoundingClientRect();
        for (const [index, control] of controls.entries()) {
          const box = control.getBoundingClientRect();
          if (!box.width) continue;
          const initial = initialBounds[index];
          if (box.left !== initial.left || box.top !== initial.top)
            throw new Error('Control moved during pan');
          for (const other of initialBounds.slice(0, index)) {
            if (
              other.width &&
              box.left < other.right &&
              box.right > other.left &&
              box.top < other.bottom &&
              box.bottom > other.top
            )
              throw new Error('Panorama controls overlap');
          }
          gap = Math.min(gap, light.left - box.right);
        }
      }
      node.scrollLeft = start;
      return gap;
    });
    assert.ok(clearance >= 0, 'Upper beacon overlaps controls at ' + width + 'px: ' + clearance);
    assert.deepEqual(await exit.boundingBox(), bounds);
    assert.equal(await position(), offsetBeforeSweep);
    if (process.env.PANORAMA_CAPTURE) {
      if (width < height)
        await view.evaluate((node) => {
          node.scrollLeft = node.scrollWidth;
        });
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('.panorama circle.tower-glow')).opacity === '1',
      );
      await page.screenshot({ path: process.env.PANORAMA_CAPTURE + width + '.png' });
    }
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
  await inspect.tap();
  assert.equal(await button('Cima').getAttribute('aria-pressed'), 'true');
  assert.equal(await button('Encendida').getAttribute('aria-pressed'), 'true');
  await button('Cerrar inspección').tap();
  await hide.tap();
  await exit.tap();
  await page.locator('dialog.horizon').waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
  console.log('Panorama controls, focus, framing and exit OK');
} finally {
  await browser.close();
}
