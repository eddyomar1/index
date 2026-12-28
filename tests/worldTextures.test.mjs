import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import sharp from 'sharp';

const { textures, catPoses, regions } = JSON.parse(await readFile('data/world-atlas.json', 'utf8'));

const panorama = JSON.parse(await readFile('data/panorama.json', 'utf8'));
const assets = { ...textures, ...panorama };
for (const name of ['forest', 'materials', 'cabin', 'studio', 'tabby', 'sky', 'lake', 'cover']) {
  test('World texture: ' + name, async () => {
    const { path, width, height } = assets[name];
    const image = sharp('public' + path);
    const info = await image.metadata();
    assert.equal(info.format, 'webp');
    assert.equal(info.width, width);
    assert.equal(info.height, height);
    const { channels } = await image.stats();
    if (['forest', 'cabin', 'tabby'].includes(name)) {
      assert.ok(info.hasAlpha);
      const alpha = channels.at(-1);
      assert.equal(alpha.min, 0);
      assert.ok(alpha.max > 255 * 0.52);
    }
  });
}

for (const [name, count] of Object.entries({ forest: 3, cabin: 7, studio: 2, sky: 2, tabby: 6 })) {
  test('Atlas regions: ' + name, async () => {
    const { path, width, height } = textures[name];
    const rects = name === 'tabby' ? catPoses : regions[name];
    assert.equal(rects.length, count);
    const silhouette = name === 'tabby' || name === 'forest';
    const alpha = silhouette
      ? await sharp('public' + path)
          .extractChannel('alpha')
          .raw()
          .toBuffer()
      : null;
    for (const rect of rects) {
      const [x, y, w, h] = rect;
      const label = name + ' ' + rect.join(',');
      assert.ok(rect.length === 4 && rect.every(Number.isInteger), label);
      assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height, label);
      if (!alpha) continue;
      let visible = 0;
      for (let row = y; row < y + h; row++) {
        for (let col = x; col < x + w; col++) {
          if (alpha[row * width + col] >= 255 * 0.52) visible++;
        }
      }
      assert.ok(visible > 0 && visible < w * h, 'Expected a silhouette at ' + label);
    }
  });
}

test('Cabin panels cover the facade exactly except for the door and windows', () => {
  const { width, height } = textures.cabin;
  const openings = [
    [794, 549, 188, 338],
    [369, 549, 311, 189],
    [1095, 549, 311, 189],
  ];
  // The facade plus the three openings must tile the whole source exactly once.
  const coverage = new Uint8Array(width * height);
  for (const [x, y, w, h] of [...regions.cabin, ...openings]) {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) coverage[row * width + col]++;
    }
  }
  const bad = coverage.findIndex((value) => value !== 1);
  assert.equal(bad, -1, 'Gap or overlap at ' + [bad % width, Math.floor(bad / width)]);
});

test('Lake glimmers match distinct luminous cores in the panorama', async () => {
  const stars = JSON.parse(await readFile('data/lake-stars.json', 'utf8'));
  const { width, height, path } = panorama.lake;
  const pixels = await sharp('public' + path)
    .removeAlpha()
    .raw()
    .toBuffer();
  assert.ok(stars.length > 0);
  const seen = new Set();
  for (const { x, y, peak } of stars) {
    const key = [x, y].join(',');
    assert.ok(!seen.has(key), 'Duplicate star ' + key);
    seen.add(key);
    assert.ok(x >= 1 && x < width - 1 && y >= 1 && y < height - 1);
    let brightest = 0;
    for (let row = Math.floor(y) - 1; row <= Math.floor(y) + 1; row++) {
      for (let col = Math.floor(x) - 1; col <= Math.floor(x) + 1; col++) {
        const i = (row * width + col) * 3;
        const luma = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
        brightest = Math.max(brightest, Math.round(luma));
      }
    }
    assert.ok(peak > 50 && Math.abs(peak - brightest) <= 2, 'Check star at ' + key);
  }
});

test('Shooting star crops contain a bright head and a fading diagonal trail', async () => {
  const meteors = JSON.parse(await readFile('data/lake-meteors.json', 'utf8'));
  assert.equal(meteors.length, 2);
  for (const { x, y, width, height } of meteors) {
    assert.equal(width, 2 * height);
    const [cover, lake] = await Promise.all(
      [panorama.cover, panorama.lake].map((image) =>
        sharp('public' + image.path)
          .extract({ left: x, top: y, width, height })
          .removeAlpha()
          .raw()
          .toBuffer(),
      ),
    );
    const peaks = [0, 0, 0];
    for (let column = 0; column < width; column++) {
      const segment = Math.floor((3 * column) / width);
      for (let row = 0; row < height; row++) {
        if (Math.abs(row + column / 2 - height) > 10) continue;
        const i = 3 * (row * width + column);
        peaks[segment] = Math.max(peaks[segment], cover[i] - lake[i]);
      }
    }
    const [head, middle, tail] = peaks;
    assert.ok(
      head > 220 && head > middle && middle > tail && tail > 15,
      'Check trail at ' + x + ',' + y,
    );
  }
});

test('Cabin light masks cover separate warm sources within the facade', async () => {
  const regions = JSON.parse(await readFile('data/cabin-lights.json', 'utf8'));
  const pixels = await sharp('public' + panorama.lake.path)
    .removeAlpha()
    .raw()
    .toBuffer();
  const used = new Set();
  assert.deepEqual(regions.map((r) => r.id).sort(), ['attic', 'door', 'transom', 'window']);
  for (const { id, x, y, width, height } of regions) {
    assert.ok(x >= 1590 && x + width <= 1870 && y >= 390 && y + height <= 535);
    let lit = 0;
    for (let row = y; row < y + height; row++)
      for (let col = x; col < x + width; col++) {
        const offset = 3 * (row * panorama.lake.width + col);
        assert.ok(!used.has(offset), id);
        used.add(offset);
        if (pixels[offset] > 190 && pixels[offset] - pixels[offset + 2] > 45) lit++;
      }
    assert.ok(lit > width * height * 0.1, id);
  }
});

test('Lake ripples sample water only, including both extremes of horizontal drift', async () => {
  const water = JSON.parse(await readFile('data/lake-water.json', 'utf8'));
  const { path, width, height } = panorama.lake;
  const pixels = await sharp('public' + path)
    .removeAlpha()
    .raw()
    .toBuffer();
  assert.ok(
    water.x >= 0 &&
      water.x + water.width <= width &&
      water.y >= 0 &&
      water.y + water.height <= height,
  );
  let end = water.y;
  let area = 0;
  for (const { top, bottom, spans } of water.bands) {
    assert.ok(top >= end && bottom > top && bottom <= water.y + water.height);
    assert.equal((bottom - top) % 2, 0);
    end = bottom;
    let edge = water.x;
    for (const [left, right] of spans) {
      assert.ok(left >= edge && right > left && right <= water.x + water.width);
      edge = right;
      area += (right - left) * (bottom - top);
      for (let y = top; y < bottom; y++) {
        for (let x = left - water.maxShift; x < right + water.maxShift; x++) {
          // The sunset reflection is warmer than the dark shore and silhouetted trees.
          assert.ok(pixels[(y * width + x) * 3] > 105, 'Check shoreline at ' + x + ',' + y);
        }
      }
    }
  }
  assert.ok(area > water.width * water.height * 0.4);
});
