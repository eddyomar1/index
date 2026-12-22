import { useEffect, useRef, useState } from 'react';
import { renderTrail } from '@/lib/trail';
import type { createMeow } from '@/lib/meow';
import type { createWorld } from '@/lib/world';
import { end } from '@/lib/cabin';

export default function Trail({
  initialPan,
  audio,
  paused,
  workshop,
  onFinish,
  onVisitWork,
}: {
  initialPan: number;
  audio: ReturnType<typeof createMeow> | null;
  paused: boolean;
  workshop: boolean;
  onFinish: () => void;
  onVisitWork: (event: React.MouseEvent<HTMLAnchorElement>, pan: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const monitor = useRef<HTMLAnchorElement>(null);
  const pan = useRef(workshop ? initialPan : 0);
  const elapsed = useRef(0);
  useEffect(() => {
    if (!workshop) pan.current = 0;
    elapsed.current = workshop ? end : 0;
  }, [workshop]);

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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let last = 0,
      frame = 0;
    function draw(now: number) {
      if (workshop && last && now - last < 1000 / 24) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (workshop && last) elapsed.current += Math.min(now - last, 100) / 1000;
      else if (last)
        elapsed.current = Math.min(end, elapsed.current + Math.min(now - last, 100) / 1000);
      last = now;
      if (c) renderTrail(c, elapsed.current, reduced.matches);
      else world?.draw(elapsed.current, pan.current, reduced.matches);
      if (workshop && (c || reduced.matches)) return;
      if (!paused && !document.hidden && !c) audio?.sync(elapsed.current);
      if (!workshop && elapsed.current >= end) onFinish();
      else if (!paused && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function positionMonitor() {
      const link = monitor.current;
      if (!link || !world || !surface) return;
      const { x, y } = world.monitorPosition();
      link.hidden =
        x < 22 || x > surface.clientWidth - 22 || !document.getElementById('monitoreo-control');
      link.style.setProperty('--monitor-x', x + 'px');
      link.style.top = y + 'px';
    }
    function sync() {
      if (!surface) return;
      audio?.stop();
      cancelAnimationFrame(frame);
      last = 0;
      const ratio = Math.min(1, 1280 / surface.clientWidth, 800 / surface.clientHeight);
      surface.width = Math.round(surface.clientWidth * ratio);
      surface.height = Math.round(surface.clientHeight * ratio);
      if (!c) world?.resize();
      draw(performance.now());
      positionMonitor();
    }
    let drag: number | undefined;
    function slide(distance: number) {
      pan.current = Math.max(-1, Math.min(1, pan.current + distance));
      world?.draw(elapsed.current, pan.current, reduced.matches);
      positionMonitor();
    }
    function start(event: PointerEvent) {
      drag = event.clientX;
      surface?.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      if (drag === undefined || !surface?.hasPointerCapture(event.pointerId)) return;
      slide((2 * (drag - event.clientX)) / surface.clientWidth);
      drag = event.clientX;
    }
    function key(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        slide(event.key === 'ArrowLeft' ? -0.35 : 0.35);
      }
    }
    if (workshop && !c) {
      surface.addEventListener('pointerdown', start);
      surface.addEventListener('pointermove', move);
      window.addEventListener('keydown', key);
    }
    sync();
    reduced.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      audio?.stop();
      cancelAnimationFrame(frame);
      surface.removeEventListener('pointerdown', start);
      surface.removeEventListener('pointermove', move);
      window.removeEventListener('keydown', key);
      reduced.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [audio, paused, workshop, onFinish, world, fallback]);
  return (
    <>
      <canvas
        key={String(fallback)}
        style={workshop ? { touchAction: 'none' } : undefined}
        className="trail"
        ref={canvas}
        role="img"
        aria-label={
          workshop
            ? 'Taller de la cabaña. En pantallas estrechas, arrastra o usa las flechas para explorar la mesa.'
            : 'Descenso entre pinos hasta la cabaña. Un gato salta a la ventana y se baja antes de que se abra la puerta del taller.'
        }
      />
      {workshop && world && !fallback && (
        <a
          hidden
          ref={monitor}
          className="monitor-link"
          href="#monitoreo-control"
          onClick={(event) => onVisitWork(event, pan.current)}
          aria-label="Ver trabajo de monitoreo y control"
        >
          <span aria-hidden="true">↗</span>
          <span className="monitor-label">Monitoreo y control</span>
        </a>
      )}
    </>
  );
}
