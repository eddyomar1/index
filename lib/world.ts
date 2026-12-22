import { workshopSurface } from './workshop';
import { greeting, duration, lookDuration, voiceEnvelope } from './meow';
import * as T from 'three';
import atlas from '../data/world-atlas.json';
import { withBasePath } from './basePath';
import { arrival, opening, ease, beaconLevel } from './cabin';

const curve = (d: number) => 2.25 * Math.sin((d - 2) * 0.29) * ease((23 - d) / 8);
const hill = (d: number) => 0.55 * Math.cos(d * 0.33) * ease((24 - d) / 8);
const random = (n: number) => Math.abs(Math.sin(72.43 * n + 77) * 12539.27) % 1;
type Region = [number, number, number, number];
type Surface = T.MeshBasicMaterial;

export async function createWorld(canvas: HTMLCanvasElement) {
  const loader = new T.TextureLoader();
  const textures = await Promise.all(
    Object.entries(atlas.textures).map(async ([name, { path }]) => {
      const map = await loader.loadAsync(withBasePath(path));
      map.colorSpace = T.SRGBColorSpace;
      map.magFilter = T.NearestFilter;
      return [name, map] as const;
    }),
  );
  const { forest, materials, cabin: house, studio, tabby, sky } = Object.fromEntries(textures);
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: false });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.03, 160);
  scene.background = new T.Color(0x160e34);
  scene.fog = new T.FogExp2(0x352255, 0.037);
  const resources = new Set<{ dispose: () => void }>(textures.map(([, map]) => map));
  function keep<A extends { dispose: () => void }>(a: A) {
    resources.add(a);
    return a;
  }
  function paint(map: T.Texture | null, color = 0xffffff) {
    return keep(new T.MeshBasicMaterial({ map, color, alphaTest: 0.52, side: T.DoubleSide }));
  }
  // Atlas bounds in source pixels. Geometry carries UVs so repeated plants share textures.
  function tile(map: T.Texture, [x, y, w, h]: Region) {
    const g = keep(
      map === tabby && x === 88
        ? new T.PlaneGeometry(1, 1, 24, 32)
        : map === forest
          ? new T.PlaneGeometry(1, 1, 10, 16)
          : new T.PlaneGeometry(1, 1),
    );
    if (map === forest) {
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i);
        pos.setZ(i, (0.5 - Math.abs(x)) * (0.18 + 0.09 * Math.cos(y * 37)));
      }
    }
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
  put(tile(sky, atlas.regions.sky[0] as Region), skyPaint, -14, 27, 72, 173, 108);
  put(tile(sky, atlas.regions.sky[1] as Region), skyPaint, 207.5, 27, 72, -270, 108);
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
  const [pine, shrub, fern] = (atlas.regions.forest as Region[]).map((rect) => tile(forest, rect));
  const trees = [pine, shrub];
  // Closed, faceted stones sample the opaque centre of the rock atlas.
  const rock = keep(new T.DodecahedronGeometry(0.55, 0));
  const stoneUV = rock.attributes.uv;
  const pos = rock.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const normal = rock.attributes.normal;
    const top = Math.abs(normal.getY(i)) > 0.62;
    const u = Math.abs(normal.getX(i)) > 0.65 ? z : x;
    stoneUV.setXY(i, (953 + u * 264) / 1254, 1 - (737 - (top ? z : y) * 160) / 1254);
    pos.setY(i, y + 0.09 * x + 0.05 * z);
  }
  const trunk = keep(new T.CylinderGeometry(0.03, 0.16, 1, 7));
  const bark = paint(null, 0x21132e);
  const clock = { value: 0 };
  const needles = paint(forest);
  // Bend individual branch tips away from the eye, leaving the trunk anchored.
  needles.onBeforeCompile = (shader) => {
    shader.uniforms.walkTime = clock;
    shader.vertexShader =
      'uniform float walkTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 branch=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      float reach=1.-smoothstep(.25,2.1,distance(branch,cameraPosition));
      float phase=walkTime*6.+branch.y*4.+branch.z;
      float tip=smoothstep(.04,.34,abs(position.x));
      transformed.y+=tip*(.003*sin(phase*.26)+reach*(.022*sin(phase)-.036));
      transformed.z-=tip*reach*(.075+.03*cos(phase));
    `,
      );
  };
  function crown(
    g: T.BufferGeometry,
    m: Surface,
    x: number,
    y: number,
    d: number,
    w: number,
    h: number,
  ) {
    const count = g === fern ? 3 : 4;
    for (let j = 0; j < count; j++) {
      const plane = put(g, m, x, y, d, w, h);
      plane.scale.z = w;
      plane.rotation.y = (j * Math.PI) / count + random(d) * 0.53;
    }
  }
  const canopy = paint(forest, 0x514472);
  // Descend through the canopy before reaching the path.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const d = -2.7 + i * 0.85;
      const x = curve(d) + side * (1.9 + random(i) * 0.65);
      crown(trees[0], canopy, x, 5.9, d, 5.3, 8.5);
    }
  }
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
        const base = x + s * gap;
        put(trunk, bark, base, y + h * 0.45, d, 1, h);
        crown(
          trees[kind],
          leaves[i % 3],
          base,
          y + h * 0.47,
          d,
          Math.min((gap - 0.45) * 2, h * (kind ? 0.8 : 0.53)),
          h,
        );
        put(trees[0], leaves[0], x + s * (6 + random(k) * 6), y + h * 0.43, d, h * 0.7, h);
      }
      if (i % 5 === 0) {
        const w = 1.3 + random(k) * 2.4;
        const stone = put(rock, leaves[2], x + s * (1.46 + w * 0.51), y + w * 0.14, d, w, w * 0.62);
        stone.scale.z = w * 0.78;
        stone.rotation.y = random(k) * 3;
      }
      const w = 0.36 + random(k + 1) * 0.95;
      crown(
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
  for (const geometry of [...trees, rock, fern, trunk]) {
    const plants = scene.children.filter(
      (child): child is T.Mesh<T.BufferGeometry, Surface> =>
        child instanceof T.Mesh && child.geometry === geometry,
    );
    const batch = keep(
      new T.InstancedMesh(
        geometry,
        geometry === rock ? leaves[3] : geometry === trunk ? bark : needles,
        plants.length,
      ),
    );
    plants.forEach((plant, i) => {
      plant.updateMatrix();
      batch.setMatrixAt(i, plant.matrix);
      if (geometry !== trunk) batch.setColorAt(i, plant.material.color);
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
  function lamp(x: number, y: number, d: number, size: number, material = glow) {
    const light = new T.Sprite(material);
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
  const beacons = Array.from({ length: 4 }, () => {
    const core = paint(null, 0xff2440);
    const halo = keep(glow.clone());
    halo.color.set(0xff3050);
    return { core, halo };
  });
  const unlit = new T.Color(0x40132c),
    lit = new T.Color(0xff4354);
  for (let i = 0; i < 10; i++) {
    const y = 3 + i * 0.8;
    for (const sign of [-1, 1]) {
      box(iron, 4.2 + sign * 0.38, y, 28, 0.08, 0.82, 0.08);
      box(iron, 4.2, y, 28, 0.045, 1.1, 0.05).rotation.z = sign * 0.76;
      if (i % 3 === 0 && i !== 9) {
        const { core, halo } = beacons[3 - i / 3];
        box(core, 4.2 + sign * 0.38, y + 0.37, 27.95, 0.12, 0.13, 0.12);
        lamp(4.2 + sign * 0.38, y + 0.37, 27.86, 0.62, halo);
      }
    }
  }
  box(iron, 4.2, 10.65, 28, 0.07, 0.8, 0.07);
  box(beacons[0].core, 4.2, 11.08, 28, 0.18, 0.18, 0.18);
  lamp(4.2, 11.08, 27.86, 1.35, beacons[0].halo);
  // Preserve the illustrated silhouette while leaving the doorway physically open.
  const exterior = paint(house),
    unit = 2.32 / 338;
  for (const region of atlas.regions.cabin as Region[]) {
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
  for (const s of [-1, 1]) lamp(s * 2.5, 1.6, 25.88, 1.65);
  const wood = keep(materials.clone());
  wood.offset.x = 0.51;
  wood.repeat.x = 0.48;
  const timber = paint(wood),
    brass = paint(null, 0xe69b52);
  const pivot = new T.Group();
  pivot.position.set(0.65, 0, -25.96);
  const hinge = new T.Group();
  hinge.position.x = -1.3;
  pivot.add(hinge);
  scene.add(pivot);
  function plank(x: number, y: number, w: number, h: number) {
    box(timber, x, y, 0, w, h, 0.085, hinge);
    box(brass, x, y + h / 2 - 0.008, -0.046, w, 0.009, 0.008, hinge);
  }
  // Four small upper panes, solid twin recessed panels below.
  plank(0.65, 0.62, 1.3, 1.24);
  plank(0.65, 2.245, 1.3, 0.17);
  for (const x of [0.18, 1.12]) plank(x, 1.7, 0.36, 0.92);
  plank(0.65, 1.7, 0.59, 0.048);
  plank(0.65, 1.7, 0.046, 0.92);
  box(iron, 0.16, 1.08, -0.055, 0.105, 0.31, 0.035, hinge);
  const handle = put(
    keep(new T.SphereGeometry(0.061, 12, 8)),
    brass,
    0.16,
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
  for (const x of [0.405, 0.895]) {
    box(iron, x, 0.6, -0.053, 0.412, 0.95, 0.025, hinge);
    box(timber, x, 0.6, -0.07, 0.356, 0.88, 0.026, hinge);
  }
  const glass = paint(null, 0xffae82);
  glass.transparent = true;
  glass.opacity = 0.09;
  glass.alphaTest = 0;
  glass.depthWrite = false;
  put(square, glass, 0.65, 1.7, 0, 0.58, 0.92, hinge);
  // Separate panes and mullions look onto real shelving behind the facade.
  const amber = paint(null, 0xff8b36);
  const teal = paint(null, 0x62ffdd);
  box(timber, 0, 1.5, 29, 12, 4, 0.16);
  for (const side of [-1, 1]) {
    const cx = side * 2.49;
    put(square, glass, cx, 1.67, 26, 2.15, 1.32);
    for (let i = -1; i <= 1; i++) {
      box(timber, cx + i * 0.535, 1.67, 25.98, 0.055, 1.31, 0.09);
    }
    for (const y of [1.43, 1.9]) box(timber, cx, y, 25.98, 2.15, 0.055, 0.09);
    const shelf = side * 3.14;
    put(
      tile(studio, atlas.regions.studio[side === 1 ? 1 : 0] as Region),
      paint(studio),
      shelf,
      1.62,
      28.48,
      1.7,
      2.6,
    );
    for (let i = 0; i < 3; i++) {
      const y = 0.92 + i * 0.47;
      box(timber, shelf, y, 26.84, 2.55, 0.07, 0.66);
      box(iron, shelf - side * 0.38, y + 0.19, 26.73, 0.69, 0.3, 0.25);
      box(i === 0 ? teal : amber, shelf - side * 0.49, y + 0.23, 26.59, 0.31, 0.096, 0.023);
      for (let j = 0; j < 5; j++) {
        box(brass, shelf - side * 0.62 + j * side * 0.098, y + 0.12, 26.59, 0.044, 0.045, 0.03);
        const h = 0.19 + 0.21 * random(i * 9 + j);
        box(
          [brass, timber, iron][j % 3],
          shelf + side * (0.1 + 0.11 * j),
          y + h / 2 + 0.03,
          26.68,
          0.096,
          h,
          0.21,
        );
      }
    }
    lamp(shelf, 2.15, 26.44, 1.4);
  }
  // The interior sill swings clear of the camera with the door.
  box(timber, 0.65, 0.81, 0.32, 1.26, 0.095, 0.55, hinge);
  // A roller shade hides the distant window while the exterior sun is in view.
  const shade = box(timber, 0, 2.3, 28.27, 2.62, 1.6, 0.02);
  const surface = workshopSurface(studio.image);
  const interior = keep(new T.CanvasTexture(surface.canvas));
  interior.colorSpace = T.SRGBColorSpace;
  interior.magFilter = T.NearestFilter;
  interior.generateMipmaps = false;
  interior.minFilter = T.LinearFilter;
  const desk = put(square, paint(interior), 0, 1.35, 28.3, 4.65, 4.65);
  lamp(-0.99, 1.73, 28.2, 0.68);
  lamp(0, 3.0, 28.21, 0.82);
  box(timber, 0, -0.075, 26.3, 12, 0.14, 2);
  // Trace the backrest in workshop coordinates. Sample the same live texture
  // so the wood occludes the cat while gaps between the spindles stay open.
  const back = new T.Shape();
  const points = [
    [190, 400],
    [194, 389],
    [201, 387],
    [291, 387],
    [299, 393],
    [298, 414],
    [293, 419],
    [280, 421],
    [275, 480],
    [266, 480],
    [270, 422],
    [260, 423],
    [258, 474],
    [255, 474],
    [257, 423],
    [244, 423],
    [244, 473],
    [241, 473],
    [241, 423],
    [227, 422],
    [231, 473],
    [228, 473],
    [224, 422],
    [207, 420],
    [219, 469],
    [211, 469],
    [199, 418],
    [193, 415],
  ];
  for (const [i, [x, y]] of points.entries()) {
    const u = x / 630 - 0.5,
      v = 0.5 - y / 630;
    if (i === 0) back.moveTo(u, v);
    else back.lineTo(u, v);
  }
  const rail = keep(new T.ShapeGeometry(back));
  const uv = rail.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + 0.5, uv.getY(i) + 0.5);
  const backrest = put(rail, paint(interior), 0, 1.35, 28.294, 4.65, 4.65);
  // The head spans about 160 atlas pixels when seated and 123 in profile.
  // Scale each full pose by that landmark, independent of camera distance.
  const headWidth = 0.35;
  const catSizes = atlas.catPoses.map(([, , w, h], i) => {
    const unit = headWidth / (i >= 4 ? 123 : 160);
    return { w: w * unit, h: h * unit };
  });
  const poses = (atlas.catPoses as Region[]).map((region) => tile(tabby, region));
  const cat = put(poses[0], paint(tabby), 0, 0.93, 26.16, 0.67, 0.39);
  // Articulate the alert pose around the neck while keeping paws fixed.
  const head = poses[2].attributes.position;
  const rest = head.clone();
  const mouth = put(keep(new T.CircleGeometry(1, 14)), paint(null, 0x451427), 0, 0, 0, 1, 1);
  function animateCat(t: number) {
    const windowTime = t - arrival;
    const chairTime = t - greeting;
    const windowVisit = windowTime >= 0 && windowTime < 3;
    const chairVisit = chairTime >= -1.15 && chairTime < lookDuration + 1.8;
    backrest.visible = chairVisit && chairTime < lookDuration + 0.55;
    mouth.visible = false;
    cat.visible = windowVisit || chairVisit;
    if (!cat.visible) return;
    const up = windowVisit ? windowTime / 0.68 : (chairTime + 0.75) / 0.75;
    const down = windowVisit ? (windowTime - 2.32) / 0.68 : (chairTime - lookDuration) / 0.55;
    const run = Math.max(0, chairTime - lookDuration - 0.55);
    const watching = up >= 1 && down < 0;
    const speaking = watching && chairVisit && chairTime < duration;
    const tilt =
      watching && chairVisit ? -0.32 * Math.sin((Math.PI * chairTime) / lookDuration) : 0;
    const cos = Math.cos(tilt),
      sin = Math.sin(tilt);
    if (watching || windowVisit) {
      for (let i = 0; i < head.count; i++) {
        const x = rest.getX(i),
          y = rest.getY(i),
          weight = ease((y + 0.055) / 0.19);
        head.setXY(
          i,
          x + weight * ((x - 0.19) * (cos - 1) - y * sin),
          y + weight * ((x - 0.19) * sin + y * (cos - 1)),
        );
      }
      head.needsUpdate = true;
    }
    const approach = windowVisit ? 0 : Math.max(0, -chairTime - 0.75);
    const jumping = !windowVisit && !watching && !run && !approach;
    const stride = run + approach;
    const pose = jumping ? 4 : stride > 0 ? 4 + (Math.floor(stride * 11) % 2) : 2;
    cat.geometry = poses[pose];
    const { w, h } = catSizes[pose];
    const ascent = T.MathUtils.clamp(up, 0, 1);
    const descent = Math.max(0, Math.min(1, down));
    const lift = 1 - (1 - ascent) ** 2 - descent ** 2;
    const travel = 1 - ascent + descent;
    const feet = windowVisit
      ? 0.04 + 0.82 * lift
      : -0.09 +
        0.44 * lift +
        0.12 * Math.sin(Math.PI * travel) +
        0.048 * Math.abs(Math.sin(stride * 17));
    // Keep the head above the same side of the cushion when changing
    // between a side profile and the seated, front-facing pose.
    const seat = -0.52;
    const x = windowVisit
      ? -0.34
      : watching
        ? seat
        : up < 1
          ? 0.12 + 1.11 * travel + approach * 5
          : -0.77 + 1.74 * travel + run * 2.95;
    cat.scale.set(!windowVisit && up < 1 ? -w : w, h, 1);
    cat.rotation.z = jumping ? -0.74 * Math.sin(Math.PI * travel) : 0;
    cat.position.set(x, feet + h / 2, windowVisit ? -26.15 : -28.297);
    if (speaking) {
      mouth.visible = true;
      mouth.scale.set(0.021, 0.023 * voiceEnvelope(chairTime / duration), 1);
      mouth.position.set(
        x + w * (0.19 + 0.063 * cos - 0.148 * sin),
        feet + h * (0.5 + 0.063 * sin + 0.148 * cos),
        -28.296,
      );
    }
  }
  const motes = Array.from({ length: 90 }, (_, i) =>
    put(square, light, curve(i * 0.27) + (random(i) - 0.5) * 6, 0, i * 0.27, 0.014, 0.014),
  );
  function draw(t: number, pan = 0, reduced = false) {
    beacons.forEach(({ core, halo }, tier) => {
      const value = beaconLevel(t, tier, reduced);
      core.color.copy(unlit).lerp(lit, value);
      halo.opacity = value;
    });
    clock.value = t;
    const raised = ease((t - 13) / 1.8);
    shade.visible = raised < 1;
    shade.scale.y = 1.6 * (1 - raised);
    shade.position.y = 2.3 + 0.8 * raised;
    if (surface.draw(t < 12 ? 0 : t)) interior.needsUpdate = true;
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
    // Frame the desk after crossing the threshold.
    const framing = Math.max(2.5, Math.min(4.3, 4.52 / camera.aspect));
    camera.fov = T.MathUtils.lerp(
      camera.fov,
      (2 * Math.atan(framing / (2 * (28.3 - 26.35))) * 180) / Math.PI,
      enter,
    );
    // Slide the workshop framing on narrow displays without changing perspective.
    const width = framing * camera.aspect;
    const extra = Math.max(0, 4.52 - width);
    if (enter === 1 && extra > 0) {
      camera.setViewOffset(
        canvas.width,
        canvas.height,
        ((pan * extra * 0.5) / width) * canvas.width,
        0,
        canvas.width,
        canvas.height,
      );
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const fog = scene.fog as T.FogExp2;
    fog.density = 0.028 + 0.13 * (1 - ease((t - 4) / 5));
    fog.color.set(0x080a23).lerp(new T.Color(0x543369), ease((t - 4) / 5));
    canvas.style.opacity = String(ease((t - 0.8) / 1.15));
    canvas.style.filter = 'brightness(' + (1 - 0.84 * Math.sin(Math.PI * ease((t - 1) / 7))) + ')';
    pivot.rotation.y = -2.15 * ease((t - opening) / 1.6);
    animateCat(t);
    motes.forEach((m, i) => {
      m.position.y = hill(i * 0.27) + 0.7 + random(i + 14) * 2 + 0.24 * Math.sin(t + i);
      m.scale.setScalar(0.016 * (1 + Math.sin(t * 2 + i)));
    });
    renderer.render(scene, camera);
  }
  return {
    draw,
    monitorPosition() {
      // The two waveforms occupy x 328–402 and y 287–336 on the 630-unit desk.
      const point = new T.Vector3(365 / 630 - 0.5, 0.5 - 312 / 630, 0);
      desk.localToWorld(point).project(camera);
      return {
        x: ((point.x + 1) * canvas.clientWidth) / 2,
        y: ((1 - point.y) * canvas.clientHeight) / 2,
      };
    },
    resize() {
      renderer.setSize(canvas.width, canvas.height, false);
    },
    dispose() {
      resources.forEach((r) => r.dispose());
      renderer.dispose();
    },
  };
}
