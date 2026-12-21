// Coordinates use the original square workshop illustration as a 630-unit grid.
export function workshopSurface(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 945;
  const c = canvas.getContext('2d')!;
  c.scale(1.5, 1.5);
  const unit = image.width / 630;
  function wave(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    phase: number,
    square = false,
  ) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = '#08132c';
    c.fillRect(x, y, w, h);
    c.fillStyle = '#163348';
    for (let i = 0; i < w; i += 9) c.fillRect(x + i, y, 0.5, h);
    for (let i = 0; i < h; i += 5) c.fillRect(x, y + i, w, 0.5);
    c.strokeStyle = color;
    c.lineWidth = 1.25;
    c.beginPath();
    for (let i = 0; i < w; i += 0.5) {
      const signal = Math.sin(i * 0.32 - phase);
      c.lineTo(x + i, y + h * (0.5 + 0.31 * (square ? Math.sign(signal) : signal)));
    }
    c.stroke();
    c.restore();
  }
  function plume(x: number, y: number, h: number, time: number, color: string) {
    c.save();
    c.globalCompositeOperation = 'screen';
    const fade = c.createLinearGradient(x, y, x, y - h);
    fade.addColorStop(0, color);
    fade.addColorStop(1, color + '00');
    c.strokeStyle = fade;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.globalAlpha = 0.43 - i * 0.09;
      c.lineWidth = 1.4 + i * 0.85;
      for (let j = 0; j <= h; j++) {
        const v = j / h;
        c.lineTo(
          x +
            Math.sqrt(v) *
              (4 * Math.sin(v * 10 - time * 2 + i * 0.45) + 1.4 * Math.sin(v * 16 - time * 3)),
          y - j,
        );
      }
      c.stroke();
    }
    c.restore();
  }
  // Bench coordinates match the 630-unit illustration. Leads disappear behind the display.
  function tools() {
    c.save();
    c.lineCap = 'round';
    function line(path: Path2D, width: number, color: string) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(path);
    }
    for (const positive of [false, true]) {
      const x = positive ? 444 : 408;
      const y = positive ? 370 : 374;
      const color = positive ? '#ed3545' : '#201d33';
      const lead = new Path2D(
        positive
          ? 'M383 358 C395 358 395 368 415 367 S444 350 456 359'
          : 'M376 359 C392 359 377 369 395 365',
      );
      line(lead, 4.6, '#100b23');
      line(lead, 2.9, color);
      line(lead, 0.7, positive ? '#ff9b74' : '#838199');
      c.save();
      c.translate(x, y);
      c.rotate(positive ? 2.4 : 0.65);
      const jaws = new Path2D('M-7 -2 L1 0 L-7 2');
      line(jaws, 3, '#221631');
      line(jaws, 1.6, '#ffd6a3');
      line(new Path2D('M-17 0 H-6'), 7, '#100d21');
      line(new Path2D('M-17 0 H-6'), 5.5, color);
      line(new Path2D('M-15 -1 H-8'), 0.8, positive ? '#ff9586' : '#737289');
      c.fillStyle = '#ffe5a9';
      c.fillRect(-7, -1, 1.6, 1.6);
      c.restore();
      c.fillStyle = '#fff5c2';
      c.font = 'bold 9px monospace';
      c.fillText(positive ? '+' : '−', x - 2, y + 8);
    }
    // Work along the axis of the illustrated handle. The spring sits in
    // front of the grip and the steel shaft emerges from its lower end.
    c.translate(577.6, 337.4);
    c.rotate(Math.PI * 0.75);
    function band(from: number, to: number, width: number, color: string) {
      c.fillStyle = color;
      c.fillRect(from, -width / 2, to - from, width);
    }
    band(1, 35, 10, '#160f25');
    band(2, 35, 8, '#6b303d');
    band(3, 34, 6, '#332037');
    c.fillStyle = '#ff9756';
    c.fillRect(3, 2, 32, 1);
    band(34, 40, 8, '#201629');
    band(35, 39, 6, '#c58b76');
    band(39, 62, 5, '#19132a');
    band(40, 61, 3.4, '#72637f');
    c.fillStyle = '#ffe1bc';
    c.fillRect(40, 0.4, 21, 1);
    band(43, 45, 5, '#483851');
    c.fillStyle = '#22152a';
    c.fill(new Path2D('M61 -2.5L73 0L61 2.5Z'));
    c.fillStyle = '#ffcb92';
    c.fill(new Path2D('M61 -1L73 0L61 1.5Z'));
    for (let x = 16; x <= 36; x += 4) {
      const loop = new Path2D();
      loop.moveTo(x - 2, -6);
      loop.bezierCurveTo(x - 4, -4, x + 3, 7, x + 2, 6);
      line(loop, 3.3, '#211025');
      line(loop, 1.9, '#b65843');
      line(loop, 0.7, '#ffdf91');
      if (x < 36) line(new Path2D('M' + (x + 2) + ' 6q2 -1 1 -2'), 1.5, '#9c4739');
    }
    c.restore();
  }

  // Rebuild the small area under the painted steam just once. The new
  // vapour blends over the display without moving any of its pixels.
  c.drawImage(image, 0, 0, 630, 630);
  c.save();
  c.beginPath();
  c.rect(291, 308, 16, 41);
  c.clip();
  const screen = c.createLinearGradient(0, 308, 0, 339);
  screen.addColorStop(0, '#000f3f');
  screen.addColorStop(0.5, '#0b1542');
  screen.addColorStop(1, '#201d46');
  c.fillStyle = screen;
  c.fillRect(291, 308, 16, 31);
  c.drawImage(image, 277 * unit, 339 * unit, 13 * unit, 10 * unit, 291, 339, 16, 10);
  c.restore();
  tools();
  const bench = document.createElement('canvas');
  bench.width = bench.height = canvas.width;
  bench.getContext('2d')!.drawImage(canvas, 0, 0);
  let previous = -1;
  function draw(t: number) {
    const tick = Math.floor(t * 18);
    if (tick === previous) return false;
    previous = tick;
    c.drawImage(bench, 0, 0, 630, 630);
    // Keep the mullions fixed while only the lake's reflections move.
    for (let y = 240; y < 276; y++) {
      for (const [x, w] of [
        [246, 65],
        [319, 69],
      ]) {
        const dx = 1.4 * Math.sin(y * 1.9 + t * 1.8) + 0.8 * Math.sin(t * 2.1 - y * 0.8);
        c.drawImage(image, (x + dx) * unit, y * unit, w * unit, unit, x, y, w, 1.25);
      }
    }
    wave(328, 287, 74, 30, '#57eded', t * 4);
    wave(328, 318, 74, 18, '#72ed80', t * 3, true);
    // Map the shelf signal to the inset glass, including its slight slope.
    c.save();
    c.transform(1, 0.038, 0, 1, 17.8, 256.7);
    wave(0, 0, 24.2, 22.5, '#78ff87', t * 5);
    c.restore();
    plume(298, 351, 43, t, '#ffd2aa');
    plume(526, 389, 49, t * 0.83, '#b9dcff');
    return true;
  }
  return { canvas, draw };
}
