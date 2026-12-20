import * as T from 'three';
import { withBasePath } from './basePath';
import { arrival, opening, ease } from './cabin';

const curve = (d: number) => 2.25 * Math.sin((d - 2) * 0.29) * ease((23 - d) / 8);
const hill = (d: number) => 0.55 * Math.cos(d * 0.33) * ease((24 - d) / 8);
const random = (n: number) => Math.abs(Math.sin(72.43 * n + 77) * 12539.27) % 1;
type Region = [number, number, number, number];
type Surface = T.MeshBasicMaterial;

export async function createWorld(canvas: HTMLCanvasElement) {
  const loader = new T.TextureLoader();
  const textures = await Promise.all(
    ['forest', 'materials', 'cabin', 'studio', 'tabby', 'sky'].map(async (name) => {
      const map = await loader.loadAsync(
        withBasePath(name === 'sky' ? '/img/horizonte.webp' : '/world/' + name + '.webp'),
      );
      map.colorSpace = T.SRGBColorSpace;
      map.magFilter = T.NearestFilter;
      return map;
    }),
  );
  const [forest, materials, house, studio, tabby, sky] = textures;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: false });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.03, 160);
  scene.background = new T.Color(0x160e34);
  scene.fog = new T.FogExp2(0x352255, 0.037);
  const resources = new Set<{ dispose: () => void }>(textures);
  function keep<A extends { dispose: () => void }>(a: A) {
    resources.add(a);
    return a;
  }
  function paint(map: T.Texture | null, color = 0xffffff) {
    return keep(new T.MeshBasicMaterial({ map, color, alphaTest: 0.52, side: T.DoubleSide }));
  }
  // Atlas bounds in source pixels. Geometry carries UVs so repeated plants share textures.
  function tile(map: T.Texture, [x, y, w, h]: Region) {
    const g = keep(new T.PlaneGeometry(1, 1));
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (x + w * uv.getX(i)) / (map.image as HTMLImageElement).width,
        1 - (y + h * (1 - uv.getY(i))) / (map.image as HTMLImageElement).height,
      );
    return g;
  }
  function put(
    g: T.BufferGeometry,
    m: Surface,
    x: number,
    y: number,
    d: number,
    w: number,
    h: number,
    parent: T.Object3D = scene,
  ) {
    const mesh = new T.Mesh(g, m);
    mesh.scale.set(w, h, 1);
    mesh.position.set(x, y, -d);
    parent.add(mesh);
    return mesh;
  }
  const square = keep(new T.PlaneGeometry()),
    cube = keep(new T.BoxGeometry());
  function box(
    m: Surface,
    x: number,
    y: number,
    d: number,
    w: number,
    h: number,
    depth: number,
    parent: T.Object3D = scene,
  ) {
    const mesh = put(cube, m, x, y, d, w, h, parent);
    mesh.scale.z = depth;
    return mesh;
  }
  const skyPaint = paint(sky);
  skyPaint.fog = false;
  put(tile(sky, [538, 5, 826, 750]), skyPaint, -14, 27, 72, 173, 108);
  put(tile(sky, [4, 5, 1358, 750]), skyPaint, 207.5, 27, 72, -270, 108);
  const floor = paint(null, 0x110d29);
  box(floor, 0, -1.25, 23, 160, 0.1, 60);
  // Continuous terrain strips share the same centreline as the camera.
  const trailPaint = paint(materials),
    soil = paint(materials, 0x48405e);
  trailPaint.vertexColors = true;
  for (const lane of [-1, 0, 1]) {
    const colors = [],
      coords = [],
      uv = [],
      indices = [];
    for (let i = 0; i <= 320; i++) {
      const d = i / 10 - 6,
        r = 1.29 + 0.09 * Math.sin(d * 2);
      for (const edge of [0, 1]) {
        const offset = lane === 0 ? (edge * 2 - 1) * r : lane * (r + edge * 16);
        const pool = Math.max(0, Math.cos(((d - 1) * Math.PI) / 2.85) * (edge ? -1 : 1)) ** 4;
        const shade = 0.33 + 0.18 * Math.cos(d * 2.3) + 0.08 * random(i);
        colors.push(shade + pool, shade + 0.42 * pool, shade + 0.27);
        coords.push(curve(d) + offset, hill(d) - (lane ? edge * 0.5 : 0), -d);
        uv.push(0.004 + edge * 0.492, Math.abs((i % 100) / 50 - 1));
      }
      const j = i * 2;
      if (i) indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
    const g = keep(new T.BufferGeometry());
    g.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    put(g, lane ? soil : trailPaint, 0, 0, 0, 1, 1);
  }
  const trees = [tile(forest, [12, 4, 639, 1240]), tile(forest, [728, 9, 449, 476])];
  const rock = tile(forest, [670, 502, 579, 364]),
    fern = tile(forest, [670, 920, 558, 300]);
  const leaves = [0x443964, 0x76629d, 0xba98c9, 0xffffff].map((color) => paint(forest, color));
  for (let i = 0; i < 122; i++) {
    const d = -5 + i * 0.24;
    for (const s of [-1, 1]) {
      const k = i + s * 199;
      const y = hill(d),
        x = curve(d);
      if (i % 4 === 0 && d < 22) {
        const h = 5 + random(k) * 8,
          kind = i % 12 ? 0 : 1;
        const gap = 2.35 + random(k + 3) * 3 + Math.max(0, d - 16) * 0.45;
        put(trees[kind], leaves[i % 3], x + s * gap, y + h * 0.47, d, h * (kind ? 0.8 : 0.53), h);
        put(trees[0], leaves[0], x + s * (6 + random(k) * 6), y + h * 0.43, d, h * 0.7, h);
      }
      if (i % 5 === 0) {
        const w = 1.3 + random(k) * 2.4;
        put(rock, leaves[2], x + s * (1.58 + w * 0.46), y + w * 0.25, d, w, w * 0.62);
      }
      const w = 0.36 + random(k + 1) * 0.95;
      put(
        fern,
        leaves[2 + (i % 2)],
        x + s * (1.36 + w * 0.22 + random(k) * 0.48),
        y + w * 0.18,
        d,
        w,
        w * 0.54,
      );
    }
  }
  // Batch repeated foliage by texture region to keep draw calls low.
  for (const geometry of [...trees, rock, fern]) {
    const plants = scene.children.filter(
      (child): child is T.Mesh<T.BufferGeometry, Surface> =>
        child instanceof T.Mesh && child.geometry === geometry,
    );
    const batch = keep(new T.InstancedMesh(geometry, leaves[3], plants.length));
    plants.forEach((plant, i) => {
      plant.updateMatrix();
      batch.setMatrixAt(i, plant.matrix);
      batch.setColorAt(i, plant.material.color);
      scene.remove(plant);
    });
    scene.add(batch);
  }
  // Additive light around the trail markers and cabin windows.
  const halo = document.createElement('canvas');
  halo.width = halo.height = 96;
  const ctx = halo.getContext('2d')!;
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, '#ffd091');
  gradient.addColorStop(0.23, '#ff602d66');
  gradient.addColorStop(1, '#ed401900');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  const glow = keep(
    new T.SpriteMaterial({
      map: keep(new T.CanvasTexture(halo)),
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  function lamp(x: number, y: number, d: number, size: number) {
    const light = new T.Sprite(glow);
    light.position.set(x, y, -d);
    light.scale.setScalar(size);
    scene.add(light);
  }
  const iron = paint(null, 0x23132b),
    light = paint(null, 0xffde87);
  for (let i = 0; i < 9; i++) {
    const d = 1 + i * 2.85,
      x = curve(d) + (i % 2 ? 1 : -1) * 1.24,
      y = hill(d);
    box(iron, x, y + 0.31, d, 0.085, 0.68, 0.085);
    box(light, x, y + 0.71, d, 0.13, 0.18, 0.13);
    box(iron, x, y + 0.83, d, 0.21, 0.06, 0.21);
    lamp(x, y + 0.72, d - 0.1, 1.3);
  }
  // Power lines sag between the poles leading to the radio station.
  const wire = keep(new T.LineBasicMaterial({ color: 0x150b23 }));
  let previous: T.Vector3 | undefined;
  for (const d of [8, 14, 20, 25.8]) {
    const x = curve(d) - 2.6,
      y = hill(d);
    box(iron, x, y + 2, d, 0.13, 4.5, 0.13);
    box(iron, x, y + 4, d, 1.2, 0.09, 0.11);
    const pole = new T.Vector3(x, y + 4.13, -d);
    for (const offset of [-0.45, 0.45]) {
      box(iron, x + offset, y + 4.1, d, 0.08, 0.22, 0.08);
      if (previous) {
        const shift = new T.Vector3(offset, 0, 0);
        const mid = previous.clone().lerp(pole, 0.5).add(shift);
        mid.y -= 1.15;
        const line = new T.QuadraticBezierCurve3(
          previous.clone().add(shift),
          mid,
          pole.clone().add(shift),
        );
        scene.add(new T.Line(keep(new T.BufferGeometry().setFromPoints(line.getPoints(24))), wire));
      }
    }
    previous = pole;
  }
  const beacon = paint(null, 0xff2440);
  for (let i = 0; i < 10; i++) {
    const y = 3 + i * 0.8;
    for (const sign of [-1, 1]) {
      box(iron, 4.2 + sign * 0.38, y, 28, 0.08, 0.82, 0.08);
      box(iron, 4.2, y, 28, 0.045, 1.1, 0.05).rotation.z = sign * 0.76;
      if (i % 3 === 0) box(beacon, 4.2 + sign * 0.38, y + 0.37, 27.95, 0.12, 0.13, 0.12);
    }
  }
  lamp(4.2, 10.58, 27.82, 0.83);
  // Preserve the illustrated silhouette while leaving the doorway physically open.
  const exterior = paint(house),
    unit = 2.32 / 338;
  for (const region of [
    [0, 0, 1774, 549],
    [0, 549, 794, 338],
    [982, 549, 792, 338],
  ] as Region[]) {
    const [x, y, w, h] = region;
    put(
      tile(house, region),
      exterior,
      (x + w / 2 - 888) * unit,
      (887 - y - h / 2) * unit,
      26,
      w * unit,
      h * unit,
    );
  }
  lamp(0, 2.72, 25.9, 1.65);
  for (const s of [-1, 1]) lamp(s * 2.5, 1.6, 25.88, 3.4);
  const wood = keep(materials.clone());
  wood.offset.x = 0.51;
  wood.repeat.x = 0.48;
  const timber = paint(wood),
    brass = paint(null, 0xe69b52);
  const hinge = new T.Group();
  hinge.position.set(-0.65, 0, -25.96);
  scene.add(hinge);
  function plank(x: number, y: number, w: number, h: number) {
    box(timber, x, y, 0, w, h, 0.085, hinge);
    box(brass, x, y + h / 2 - 0.008, -0.046, w, 0.009, 0.008, hinge);
  }
  plank(0.65, 0.32, 1.3, 0.64);
  plank(0.65, 2.23, 1.3, 0.2);
  for (const x of [0.065, 1.235]) plank(x, 1.38, 0.13, 1.5);
  plank(0.65, 1.76, 1.08, 0.052);
  plank(0.65, 1.96, 0.05, 0.36);
  box(iron, 1.22, 1.08, -0.055, 0.105, 0.31, 0.035, hinge);
  const handle = put(
    keep(new T.SphereGeometry(0.061, 12, 8)),
    brass,
    1.22,
    1.11,
    -0.115,
    1,
    1,
    hinge,
  );
  handle.scale.z = 1.2;
  const metal = keep(
    new T.MeshPhongMaterial({ color: 0xb95c2b, specular: 0xffdf99, shininess: 28 }),
  );
  (handle as T.Mesh).material = metal;
  const porch = new T.PointLight(0xffcd8a, 7, 5);
  porch.position.set(0, 2.7, -25.3);
  scene.add(porch, new T.AmbientLight(0xad84ff, 0.8));
  box(timber, 0.65, 0.33, -0.052, 1.09, 0.48, 0.035, hinge);
  for (const edge of [0.128, 1.17]) box(iron, edge, 0.33, -0.075, 0.024, 0.47, 0.013, hinge);
  for (const edge of [0.1, 0.56]) box(iron, 0.65, edge, -0.075, 1.06, 0.025, 0.013, hinge);

  const glass = paint(null, 0xffae82);
  glass.transparent = true;
  glass.opacity = 0.09;
  glass.alphaTest = 0;
  glass.depthWrite = false;
  put(square, glass, 0.65, 1.38, 0, 1.04, 1.48, hinge);
  // The cat rests on the inner sill, which swings away with the door.
  box(timber, 0.65, 0.67, 0.115, 1.25, 0.09, 0.28, hinge);
  put(square, paint(studio), 0, 1.35, 28.3, 4.65, 4.65);
  lamp(-0.99, 1.73, 28.2, 0.68);
  lamp(0, 3.0, 28.21, 0.82);
  box(timber, 0, -0.075, 26.3, 12, 0.14, 2);
  const poses = (
    [
      [66, 157, 411, 236],
      [535, 128, 470, 265],
      [88, 540, 348, 407],
      [532, 602, 469, 321],
      [12, 1150, 495, 245],
      [526, 1150, 475, 245],
    ] as Region[]
  ).map((region) => tile(tabby, region));
  const cat = put(poses[0], paint(tabby), 0, 0.93, 26.16, 0.67, 0.39);
  const motes = Array.from({ length: 90 }, (_, i) =>
    put(square, light, curve(i * 0.27) + (random(i) - 0.5) * 6, 0, i * 0.27, 0.014, 0.014),
  );
  function draw(t: number) {
    const p = T.MathUtils.clamp((t - 4) / (arrival - 4), 0, 1);
    const walk = p < 0.8 ? p / 0.9 : 1 - (1 - p) ** 2 / 0.36;
    const drop = ease((t - 1) / 3),
      enter = ease((t - opening - 0.02) / 1.98);
    const d = -4 + 3 * drop + 25.25 * walk + 2.1 * enter;
    const step = Math.sin(walk * 94) * Math.sin(p * Math.PI);
    const x = curve(d) + step * 0.043;
    const y = hill(d) + 1.37 + step * 0.042 + 6 * (1 - drop);
    camera.position.set(x, y, -d);
    camera.lookAt(
      curve(d + 3),
      hill(d + 3) + 1.32 + 2 * (1 - drop) - 0.55 * Math.sin(p * Math.PI),
      -d - 3,
    );
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.fov = T.MathUtils.clamp(68 / camera.aspect, 60, 81);
    camera.updateProjectionMatrix();
    const fog = scene.fog as T.FogExp2;
    fog.density = 0.028 + 0.13 * (1 - ease((t - 4) / 5));
    fog.color.set(0x080a23).lerp(new T.Color(0x543369), ease((t - 4) / 5));
    canvas.style.opacity = String(ease((t - 1.35) / 1.65));
    canvas.style.filter = 'brightness(' + (1 - 0.72 * Math.sin(Math.PI * ease((t - 1) / 7))) + ')';
    hinge.rotation.y = 2.15 * ease((t - opening) / 1.6);
    const age = t - arrival,
      run = Math.max(0, age - 2);
    cat.visible = age < 3;
    const pose =
      age < 0.55
        ? 0
        : age < 0.93
          ? 1
          : age < 1.78
            ? 2
            : age < 2
              ? 3
              : 4 + (Math.floor(run * 9) % 2);
    cat.geometry = poses[pose];
    const h = [0.37, 0.4, 0.6, 0.46, 0.36, 0.36][pose];
    cat.scale.set([0.65, 0.71, 0.51, 0.67, 0.75, 0.72][pose], h + 0.007 * Math.sin(t * 4), 1);
    cat.position.set(
      -0.03 + 0.99 * run ** 1.4,
      0.71 + h / 2 + 0.08 * Math.abs(Math.sin(run * 14)),
      -26.16,
    );
    motes.forEach((m, i) => {
      m.position.y = hill(i * 0.27) + 0.7 + random(i + 14) * 2 + 0.24 * Math.sin(t + i);
      m.scale.setScalar(0.016 * (1 + Math.sin(t * 2 + i)));
    });
    renderer.render(scene, camera);
  }
  return {
    draw,
    resize() {
      renderer.setSize(canvas.width, canvas.height, false);
    },
    dispose() {
      resources.forEach((r) => r.dispose());
      renderer.dispose();
    },
  };
}
