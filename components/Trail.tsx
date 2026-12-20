import { useEffect, useRef } from 'react';
import { renderTrail } from '@/lib/trail';
import { end } from '@/lib/cabin';

export default function Trail({
  paused,
  workshop,
  onFinish,
}: {
  paused: boolean;
  workshop: boolean;
  onFinish: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const surface = canvas.current;
    const c = surface?.getContext('2d');
    if (!surface || !c) return;
    let last = 0,
      frame = 0;
    function draw(now: number) {
      if (!c) return;
      if (workshop) {
        renderTrail(c, end);
        return;
      }
      if (last) elapsed.current = Math.min(end, elapsed.current + Math.min(now - last, 100) / 1000);
      last = now;
      renderTrail(c, elapsed.current);
      if (elapsed.current >= end) onFinish();
      else if (!paused && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function sync() {
      if (!surface) return;
      cancelAnimationFrame(frame);
      last = 0;
      const ratio = Math.min(1, 900 / surface.clientWidth, 540 / surface.clientHeight);
      surface.width = Math.round(surface.clientWidth * ratio);
      surface.height = Math.round(surface.clientHeight * ratio);
      draw(performance.now());
    }
    sync();
    window.addEventListener('resize', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused, workshop, onFinish]);
  return (
    <canvas
      className="trail"
      ref={canvas}
      role="img"
      aria-label={
        workshop
          ? 'Puerta abierta al taller de la cabaña.'
          : 'Descenso entre pinos hasta la cabaña. Un gato se despierta y corre antes de que se abra la puerta del taller.'
      }
    />
  );
}
