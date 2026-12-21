export const arrival = 16;
const gone = arrival + 3;
export const opening = gone + 3;
export const end = opening + 2;

export function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// Two-second cycle, shared by the WebGL and Canvas towers.
// The illustrated panorama uses the same timing in tower-beacon-pulse.
export function beaconLevel(time: number, tier: number, reduced: boolean) {
  if (reduced) return 1;
  const phase = (time + tier * 0.55) % 2;
  const pulse = ease((phase - 1.2) / 0.1) * (1 - ease((phase - 1.7) / 0.3));
  return tier === 0 ? pulse : 0.32 + 0.68 * pulse;
}

type Ink = CanvasRenderingContext2D;

// Doorway coordinates are in centimetres, with the floor at y=0.
function cat(c: Ink, t: number) {
  if (t < arrival || t >= gone) return;
  c.save();
  const lift = ease(Math.min(t - arrival, gone - t) / 0.65);
  c.translate(-37, -12 - 148 * lift);
  const fur = '#dd6127',
    shade = '#923121',
    cream = '#ffe8b0';
  function oval(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = shade;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-14, -10);
  c.bezierCurveTo(-34, -16, -32, -35, 1, -48);
  c.stroke();
  c.strokeStyle = cream;
  c.lineWidth = 4;
  c.stroke();
  for (const side of [-1, 1]) {
    const foot = side * 12;
    c.strokeStyle = shade;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(side * 10, -10);
    c.lineTo(foot, 0);
    c.stroke();
    oval(foot, 0, 5, 2.5, cream);
  }
  oval(-4, -9, 19, 10 + Math.sin(t * 4) * 0.65, fur);
  for (let i = 0; i < 3; i++) oval(-16 + i * 6, -15, 1.6, 4, shade);
  c.translate(9, -22);
  for (const s of [-1, 1]) {
    c.fillStyle = fur;
    c.beginPath();
    c.moveTo(s * 12, -2);
    c.lineTo(s * 11, -16);
    c.lineTo(s * 2, -8);
    c.fill();
    oval(s * 9, -9, 2, 3, '#ffb499');
  }
  oval(0, 0, 13, 10, fur);
  oval(0, 5, 8, 5, cream);
  for (const s of [-1, 1]) {
    oval(s * 5, 0, 2.8, 3.45, '#28182e');
    oval(s * 5 + 1, -1, 0.85, 0.9, 'white');
  }
  oval(0, 3, 1.6, 1, '#602235');
  c.restore();
}

export function cabin(c: Ink, t: number, reduced = false) {
  const night = '#150f29',
    wood = '#512634',
    edge = '#b2583e',
    gold = '#ffc069';
  function box(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function beam(x: number, y: number, X: number, Y: number, size: number, color: string) {
    c.strokeStyle = color;
    c.lineWidth = size;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function glow(x: number, y: number, r: number) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, '#ffbe53aa');
    light.addColorStop(1, '#ff742000');
    box(x - r, y - r, r * 2, r * 2, light);
  }
  // The beacon stands behind the right-hand roofline.
  for (let i = 0; i < 8; i++) {
    const y = -876 + i * 76,
      w = 14 + i * 4;
    for (const s of [-1, 1]) {
      beam(325 + s * w, y, 325 + s * (w + 4), y + 76, 6, night);
      beam(325 + s * w, y, 325 - s * (w + 4), y + 76, 3, night);
    }
    if (i % 3 === 0) {
      box(315 - w, y, 20 + 2 * w, 7, night);
      c.save();
      c.globalAlpha *= beaconLevel(t, i / 3, reduced);
      box(319, y - 12, 12, 12, '#ff5357');
      glow(325, y - 6, 42);
      c.restore();
    }
  }
  // Gable, weatherboards and porch.
  box(-470, -278, 940, 278, night);
  for (let y = -276; y < 0; y += 12) {
    box(-463, y, 926, 10, y % 24 ? '#452236' : '#371d34');
    box(-463, y, 926, 1, '#84404a');
  }
  for (let y = 0; y < 170; y += 8) box(-y * 3, -445 + y, y * 6, 7, wood);
  for (const s of [-1, 1]) {
    beam(0, -445, 510 * s, -271, 24, night);
    beam(0, -455, 510 * s, -281, 5, '#ad6478');
    const x = s * 254;
    box(x - 117, -218, 234, 164, night);
    for (let i = -3; i < 3; i++)
      for (let j = 0; j < 3; j++)
        box(x + i * 36 + 3, -210 + j * 50, 30, 44, j === 1 ? '#ffde80' : '#ff9049');
    glow(x, -124, 180);
    box(s * 416 - 12, -283, 24, 283, night);
    box(s * 96 - 9, -183, 18, 30, night);
    box(s * 96 - 6, -180, 12, 22, '#fff7a6');
    glow(s * 96, -169, 80);
  }
  box(-40, -346, 80, 54, night);
  for (let i = -1; i <= 1; i++) box(i * 23 - 9, -340, 18, 42, gold);
  box(-490, 0, 980, 9, wood);
  box(-76, -251, 152, 251, night);
  box(-68, -242, 136, 242, edge);
  // Lit room, bookcase, workbench, radio and rug.
  c.save();
  c.beginPath();
  c.rect(-60, -234, 120, 234);
  c.clip();
  box(-60, -234, 120, 234, '#8b4035');
  for (let i = -60; i < 60; i += 10) box(i, -234, 1, 192, '#622839');
  box(-60, -52, 120, 52, '#d47842');
  for (let i = -6; i <= 6; i++) beam(0, -90, i * 24, 0, 1, wood);
  box(-42, -36, 84, 26, '#932446');
  box(-38, -33, 76, 20, gold);
  box(-36, -31, 72, 16, '#ad3545');
  for (let x = -32; x <= 32; x += 8) {
    beam(x - 3, -23, x, -27, 2, gold);
    beam(x, -27, x + 3, -23, 2, gold);
  }
  box(-60, -166, 33, 115, night);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 6; j++)
      box(
        -59 + j * 5,
        -161 + i * 22 + (j % 3) * 2,
        4,
        16 - (j % 3) * 2,
        [gold, edge, '#399b9a', '#bb435c'][(i + j) % 4],
      );
  box(3, -166, 50, 48, night);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) box(6 + i * 23, -163 + j * 22, 21, 19, j ? '#c269aa' : '#46448d');
  box(-20, -74, 5, 24, wood);
  box(49, -74, 5, 24, wood);
  box(-23, -75, 83, 7, wood);
  box(-23, -75, 83, 2, gold);
  box(22, -95, 33, 20, night);
  box(25, -92, 15, 8, '#64e5c2');
  for (let i = 0; i < 4; i++) box(43, -92 + i * 4, 9, 1, gold);
  beam(43, -95, 28, -113, 1, night);
  beam(-5, -234, -5, -184, 2, night);
  box(-16, -185, 22, 9, gold);
  box(-20, -179, 30, 4, '#fff1ad');
  glow(-5, -173, 87);
  cat(c, t);
  c.restore();

  // Project the hinged door inward around its left jamb.
  const angle = ease((t - opening) / 1.65) * Math.PI * 0.52;
  function panel(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.beginPath();
    for (const [u, v] of [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ]) {
      const scale = 180 / (180 + u * Math.sin(angle));
      c.lineTo((-60 + u * Math.cos(angle)) * scale, (v + 125) * scale - 125);
    }
    c.fillStyle = color;
    c.fill();
  }
  panel(0, -234, 120, 234, '#ffca7022');
  for (const x of [0, 108]) panel(x, -234, 12, 234, wood);
  for (const [y, h] of [
    [-234, 18],
    [-156, 7],
    [-60, 60],
  ])
    panel(0, y, 120, h, wood);
  panel(58, -217, 4, 62, wood);
  panel(12, -52, 96, 44, edge);
  panel(15, -49, 90, 38, '#702e32');
  panel(108, -112, 10, 26, night);
  panel(105, -105, 11, 8, gold);
  panel(118, -234, 3, 234, night);
}
