import { useEffect, useRef, useState } from 'react';
import { renderTrail } from '@/lib/trail';
import type { createWorld } from '@/lib/world';
import { end } from '@/lib/cabin';

export default function Trail({ paused, onBack }: { paused: boolean; onBack: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const [finished, setFinished] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [world, setWorld] = useState<Awaited<ReturnType<typeof createWorld>> | null>(null);
  useEffect(() => {
    const node = canvas.current;
    if (!node || fallback) return;
    let live = true;
    let destroy: (() => void) | undefined;
    function lost() {
      if (live) setFallback(true);
    }
    node.addEventListener('webglcontextlost', lost);
    import('@/lib/world')
      .then(({ createWorld }) => (live ? createWorld(node) : undefined))
      .then((scene) => {
        if (!scene) return;
        if (!live) {
          scene.dispose();
          return;
        }
        destroy = scene.dispose;
        setWorld(scene);
      })
      .catch(lost);
    return () => {
      live = false;
      node.removeEventListener('webglcontextlost', lost);
      destroy?.();
    };
  }, [fallback]);
  useEffect(() => {
    const surface = canvas.current;
    const c = fallback ? surface?.getContext('2d') : null;
    if (!surface || (!c && !world)) return;
    let last = 0,
      frame = 0;
    function draw(now: number) {
      if (last) elapsed.current = Math.min(end, elapsed.current + Math.min(now - last, 100) / 1000);
      last = now;
      if (c) renderTrail(c, elapsed.current);
      else world?.draw(elapsed.current);
      if (elapsed.current >= end) setFinished(true);
      else if (!paused && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function sync() {
      if (!surface) return;
      cancelAnimationFrame(frame);
      last = 0;
      const ratio = Math.min(1, 1280 / surface.clientWidth, 800 / surface.clientHeight);
      surface.width = Math.round(surface.clientWidth * ratio);
      surface.height = Math.round(surface.clientHeight * ratio);
      if (!c) world?.resize();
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
  }, [paused, world, fallback]);
  return (
    <>
      <canvas
        key={String(fallback)}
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
