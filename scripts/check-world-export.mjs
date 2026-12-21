import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const { textures } = JSON.parse(await readFile('data/world-atlas.json', 'utf8'));
const panorama = JSON.parse(await readFile('data/panorama.json', 'utf8'));
for (const { path } of [...Object.values(textures), ...Object.values(panorama)]) {
  const original = await readFile('public' + path);
  const exported = await readFile('out' + path);
  assert.ok(original.equals(exported), 'Texture changed during export: ' + path);
}
console.log('Verified exported world textures.');
