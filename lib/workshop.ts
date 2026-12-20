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
    plume(539, 373, 62, t * 0.83, '#b9dcff');
    return true;
  }
  return { canvas, draw };
}
