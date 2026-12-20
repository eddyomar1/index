import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import sharp from 'sharp';

const { textures, catPoses } = JSON.parse(await readFile('data/world-atlas.json', 'utf8'));

for (const name of ['forest', 'materials', 'cabin', 'studio', 'tabby', 'sky']) {
  test('World texture: ' + name, async () => {
    const { path, width, height } = textures[name];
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

test('All six cat poses fit the atlas and survive the material alpha test', async () => {
  const { path, width, height } = textures.tabby;
  const alpha = await sharp('public' + path)
    .extractChannel('alpha')
    .raw()
    .toBuffer();
  assert.equal(catPoses.length, 6);
  for (const [x, y, w, h] of catPoses) {
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height);
    let visible = 0;
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        if (alpha[row * width + col] >= 255 * 0.52) visible++;
      }
    }
    assert.ok(visible > 0 && visible < w * h, 'Expected a silhouette at ' + [x, y]);
  }
});
