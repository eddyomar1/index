import atlas from '@/data/world-atlas.json';
import { withBasePath } from './basePath';

// Both the bitmap and the HTML links use the same crop in CSS pixels.
export function canvasWorkshop(
  context: CanvasRenderingContext2D,
  refresh: () => void,
  onError: () => void,
) {
  const image = new Image();
  image.onload = refresh;
  image.onerror = onError;
  image.src = withBasePath(atlas.textures.studio.path);
  let size = 0;
  let left = 0;
  let top = 0;

  return {
    draw(pan: number) {
      if (!image.naturalWidth) return false;
      const { width, height, clientWidth, clientHeight } = context.canvas;
      if (!clientWidth || !clientHeight) return false;
      size = Math.max(clientWidth, clientHeight);
      left = ((clientWidth - size) * (1 + pan)) / 2;
      top = (clientHeight - size) / 2;
      context.save();
      context.scale(width / clientWidth, height / clientHeight);
      context.drawImage(image, left, top, size, size);
      context.restore();
      return true;
    },
    monitorPosition(x: number, y: number) {
      return { x: left + (x * size) / 630, y: top + (y * size) / 630 };
    },
    dispose() {
      image.onload = null;
      image.onerror = null;
    },
  };
}
