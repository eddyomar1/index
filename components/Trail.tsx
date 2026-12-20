import { useEffect, useRef, useState } from 'react';
import { renderTrail } from '@/lib/trail';
import { end } from '@/lib/cabin';

export default function Trail({ paused, onBack }: { paused: boolean; onBack: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    const surface = canvas.current;
    const c = surface?.getContext('2d');
    if (!surface || !c) return;
    let last = 0,
      frame = 0;
    function draw(now: number) {
      if (!c) return;
      if (last) elapsed.current = Math.min(end, elapsed.current + Math.min(now - last, 100) / 1000);
      last = now;
      renderTrail(c, elapsed.current);
      if (elapsed.current >= end) setFinished(true);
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
  }, [paused]);
  return (
    <>
      <canvas
        className="trail"
        ref={canvas}
        role="img"
        aria-label="Descenso entre pinos hasta la cabaña. Un gato se despierta y corre antes de que se abra la puerta del taller."
      />
      <button className="trail-action" onClick={onBack}>
        {finished ? 'Volver al lago' : 'Saltar al panorama'}
      </button>
    </>
  );
}
