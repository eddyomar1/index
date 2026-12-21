import { arrival, cabin, ease, opening } from './cabin';

const bend = (z: number) => 1.9 * Math.sin(z * 0.32) * ease((24 - z) / 8);
const ground = (z: number) => 0.7 * Math.cos(z * 0.31) * ease((24 - z) / 9);
const noise = (i: number) => Math.abs(Math.sin(i * 172.41) * 43758.54) % 1;

function pine(c: CanvasRenderingContext2D, x: number, y: number, h: number, shade: string) {
  c.fillStyle = shade;
  c.fillRect(x - h * 0.022, y - h * 0.84, h * 0.044, h * 0.85);
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const w = h * (0.047 + i * 0.016),
      top = y - h + i * h * 0.075;
    c.moveTo(x, top);
    for (const s of [1, -1]) {
      c.lineTo(x + s * w, top + h * 0.24);
      for (let j = 1; j < 9; j++)
        c.lineTo(x + s * w * (1 - j / 9), top + h * (0.24 - 0.009 * j + noise(j + i) * 0.035));
      c.lineTo(x, top);
    }
  }
  c.fill();
}

export function renderTrail(c: CanvasRenderingContext2D, t: number, reduced = false) {
  const { width: w, height: h } = c.canvas;
  c.clearRect(0, 0, w, h);
  const drop = ease((t - 1) / 3);
  if (!drop) return;
  const progress = Math.min(1, Math.max(0, (t - 4) / (arrival - 4)));
  const walk = progress < 0.8 ? progress / 0.9 : 1 - (1 - progress) ** 2 / 0.36;
  // Stop 1.7 m from the door, then lean in as it opens.
  const z = -1.8 + 26.1 * walk + 0.48 * ease((t - opening - 0.6) / 1.4);
  const step = walk * 96;
  const sway = Math.sin(step) * 0.038 * Math.sin(progress * Math.PI);
  const x = bend(z) + sway;
  const eye = ground(z) + 1.25 + Math.sin(step * 2) * sway * 0.55;
  const f = Math.min(h * 0.66, w * 1.06);
  const horizon = h * (0.48 - 0.12 * Math.sin(progress * Math.PI));
  const center = w / 2 - ((bend(z + 3) - x) * f) / 4;
  const dark = 1 - ease((t - 4) / 4);
  if (t >= 4) {
    const sky = c.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#090d31');
    sky.addColorStop(0.65, '#654298');
    sky.addColorStop(1, '#fd8875');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = '#ffdcbb';
      c.fillRect(w * noise(i), horizon * noise(i + 140) * 0.7, 1, 1);
      pine(c, (i * w) / 88, horizon + 10, h * (0.13 + 0.32 * noise(i + 5)), '#302457');
    }
    c.fillStyle = '#15142d';
    c.fillRect(0, horizon, w, h);
    function point(depth: number, offset: number) {
      const scale = f / (depth - z);
      return [center + (bend(depth) + offset - x) * scale, horizon + (eye - ground(depth)) * scale];
    }
    for (let i = 130; i > 0; i--) {
      const d = i / 5;
      if (d - z < 0.22) break;
      const r = 1.1 + noise(i) * 0.08;
      const [a, b] = point(d, -r),
        [right] = point(d, r);
      const [l, y] = point(d - 0.2, -1.16),
        [R] = point(d - 0.2, 1.16);
      c.fillStyle = i % 3 ? '#65415a' : '#714858';
      c.beginPath();
      c.moveTo(a, b - 1);
      c.lineTo(right, b - 1);
      c.lineTo(R, y + 1);
      c.lineTo(l, y + 1);
      c.fill();
      c.fillStyle = '#ab7066';
      c.fillRect(
        a + noise(i * 3) * (right - a),
        b,
        (right - a) * 0.065,
        Math.max(1, (y - b) * 0.25),
      );
    }
    const size = f / (26 - z);
    c.save();
    c.translate(center - x * size, horizon + eye * size);
    c.scale(size / 100, size / 100);
    cabin(c, t, reduced);
    c.restore();
    for (let i = 48; i >= -4; i--) {
      const d = i * 0.5;
      if (d - z < 0.24) break;
      const scale = f / (d - z);
      for (const s of [-1, 1]) {
        const seed = i + 60 * s;
        const [X, Y] = point(d, s * (2.1 + noise(seed) * 3));
        pine(c, X, Y, scale * (3 + noise(seed + 3) * 6), i % 2 ? '#0b0b21' : '#171331');
        const [u, v] = point(d, 1.28 * s);
        c.fillStyle = '#392d4b';
        c.fillRect(u, v - scale * 0.09, 0.17 * scale, 0.12 * scale);
        if (i % 7 === 0) {
          c.fillStyle = '#1b1023';
          c.fillRect(u - 0.05 * scale, v - 0.65 * scale, 0.1 * scale, 0.65 * scale);
          c.fillStyle = '#ffcf71';
          c.fillRect(u - 0.075 * scale, v - 0.63 * scale, 0.15 * scale, 0.19 * scale);
          const glow = c.createRadialGradient(
            u,
            v - 0.55 * scale,
            0,
            u,
            v - 0.55 * scale,
            scale * 0.54,
          );
          glow.addColorStop(0, '#ff943296');
          glow.addColorStop(1, '#ff802000');
          c.fillStyle = glow;
          c.fillRect(u - scale, v - 1.2 * scale, 2 * scale, scale * 2);
        }
      }
    }
    c.fillStyle = 'rgba(2,3,19,' + dark * 0.82 + ')';
    c.fillRect(0, 0, w, h);
  }
  if (t < 5.7) {
    const pass = ease((t - 4) / 1.7);
    for (let layer = 0; layer < 3; layer++) {
      const scale = 1 + pass * (3 + layer);
      for (let i = -8; i <= 8; i++) {
        const offset = (i + 0.5) * 0.19;
        pine(
          c,
          w / 2 + (offset + Math.sign(offset) * pass * 0.6) * scale * w,
          h * (2.12 + layer * 0.4 - drop * 1.18),
          h * (0.64 + noise(i + layer * 30) * 0.57 + layer * 0.16) * scale,
          ['#15112d', '#09091e', '#030418'][layer],
        );
      }
    }
    c.fillStyle = 'rgba(3,4,23,' + ease((t - 3) / 0.95) * (1 - pass) + ')';
    c.fillRect(0, 0, w, h);
  }
}
