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
  }
  function plume(x: number, y: number, h: number, time: number, color: string) {
    c.save();
    c.globalCompositeOperation = 'screen';
    c.strokeStyle = color;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      for (let j = 0; j <= h; j++) {
        const v = j / h;
        c.globalAlpha = 0.13;
        c.lineWidth = 1 + i;
        c.lineTo(
          x + v * (Math.sin(v * 8 - time * 2 + i * 0.65) * 6 + Math.sin(v * 15 - time * 3) * 3),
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
          ? 'M408 329 C438 332 408 357 451 349 Q470 350 456 359'
          : 'M408 336 C443 344 362 347 395 365',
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
    // Ceramic collar, steel barrel and tinned tip extend past the spring stand.
    const shaft = new Path2D('M550 361 L529 381');
    line(shaft, 6, '#251733');
    line(shaft, 4, '#9689a3');
    line(shaft, 1.5, '#ffe0a2');
    line(new Path2D('M548 363 L545 366'), 7, '#4e3252');
    line(new Path2D('M529 381 L519 387'), 3, '#241728');
    line(new Path2D('M529 381 L519 387'), 1.5, '#ffe1ab');
    c.restore();
  }
  let previous = -1;
  function draw(t: number) {
    const tick = Math.floor(t * 18);
    if (tick === previous) return false;
    previous = tick;
    c.drawImage(image, 0, 0, 630, 630);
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
    wave(9, 254, 34, 27, '#78ff87', t * 5);
    // The original cup already contains a painted curl. Advect it above the rim.
    for (let y = 305; y < 350; y++) {
      const dx = ((350 - y) / 8) * Math.sin(y * 0.21 + t * 2);
      c.drawImage(image, 281 * unit, y * unit, 31 * unit, unit, 281 + dx, y, 31, 1.25);
    }
    plume(298, 350, 44, t, '#ffd2aa');
    tools();
    plume(519, 387, 62, t * 0.83, '#b9dcff');
    return true;
  }
  return { canvas, draw };
}
