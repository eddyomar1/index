import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import sharp from 'sharp';

const { textures, catPoses, regions } = JSON.parse(await readFile('data/world-atlas.json', 'utf8'));

const panorama = JSON.parse(await readFile('data/panorama.json', 'utf8'));
const assets = { ...textures, ...panorama };
for (const name of ['forest', 'materials', 'cabin', 'studio', 'tabby', 'sky', 'lake', 'meteor']) {
  test('World texture: ' + name, async () => {
    const { path, width, height } = assets[name];
    const image = sharp('public' + path);
    const info = await image.metadata();
    assert.equal(info.format, name === 'meteor' ? 'svg' : 'webp');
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
