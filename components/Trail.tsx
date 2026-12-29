import { type Ref, useImperativeHandle, useEffect, useRef, useState } from 'react';
import { canvasWorkshop } from '@/lib/canvasWorkshop';
import { renderTrail } from '@/lib/trail';
import type { createMeow } from '@/lib/meow';
import type { createWorld } from '@/lib/world';
import { end } from '@/lib/cabin';

// Centers on the 630-unit workshop illustration, in reading order.
const monitors = [
  { id: 'catalogo', label: 'Catálogo de proyectos', x: 260, y: 312 },
  { id: 'monitoreo-control', label: 'Monitoreo y control', x: 365, y: 312 },
];

export default function Trail({
  ref,
  hintSeen,
  dismissHint,
  returnMonitor,
  initialPan,
  audio,
  paused,
  workshop,
  onFinish,
  onVisitWork,
}: {
  ref?: Ref<{ getPan: () => number }>;
  hintSeen: boolean;
  dismissHint: () => void;
  returnMonitor: string | null;
  initialPan: number;
  audio: ReturnType<typeof createMeow> | null;
  paused: boolean;
  workshop: boolean;
  onFinish: () => void;
  onVisitWork: (event: React.MouseEvent<HTMLAnchorElement>, pan: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const centerButton = useRef<HTMLButtonElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const pan = useRef(workshop ? initialPan : 0);
  useImperativeHandle(ref, () => ({ getPan: () => pan.current }), []);
  const resume = useRef<{ index: number; focus: Element | null } | null>(null);
  useEffect(() => {
    const index = monitors.findIndex(({ id }) => id === returnMonitor);
    resume.current = workshop && index >= 0 ? { index, focus: document.activeElement } : null;
  }, [returnMonitor, workshop]);
  const elapsed = useRef(0);
  useEffect(() => {
    if (!workshop) pan.current = 0;
    elapsed.current = workshop ? end : 0;
  }, [workshop]);

  const menu = useRef<HTMLElement>(null);
  const pendingFocus = useRef<string | null>(null);
  function restoreFocus(container: HTMLElement | null) {
    const hash = pendingFocus.current;
    pendingFocus.current = null;
    // Never override a choice made while the replacement canvas was loading.
    if (!hash || !container || document.activeElement !== document.body) return;
    const targets = Array.from(
      container.querySelectorAll<HTMLAnchorElement>(
        '.monitor-link:not([hidden]), .workshop-menu a',
      ),
    );
    (targets.find((link) => link.hash === hash) ?? targets[0])?.focus({ preventScroll: true });
  }
  const [available, setAvailable] = useState<typeof monitors | null>(null);
  useEffect(() => {
    if (available) restoreFocus(menu.current);
  }, [available]);
  const [retrying, setRetrying] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [imageReady, setImageReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [world, setWorld] = useState<Awaited<ReturnType<typeof createWorld>> | null>(null);
  const ready = workshop && !available && (fallback ? imageReady : !!world);
  const [keyboardHint, setKeyboardHint] = useState<'idle' | 'visible' | 'done'>('idle');
  const showHint = ready && !hintSeen && keyboardHint === 'idle';
  useEffect(() => {
    if (keyboardHint !== 'visible') return;
    const timer = window.setTimeout(() => setKeyboardHint('done'), 6000);
    return () => window.clearTimeout(timer);
  }, [keyboardHint]);
  useEffect(() => {
    if (!showHint) return;
    const portrait = window.matchMedia('(max-aspect-ratio: 9/10)');
    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (portrait.matches) timer = window.setTimeout(dismissHint, 5000);
    }
    schedule();
    portrait.addEventListener('change', schedule);
    return () => {
      window.clearTimeout(timer);
      portrait.removeEventListener('change', schedule);
    };
  }, [showHint, dismissHint]);

  useEffect(() => {
    const node = canvas.current;
    if (!node || fallback) return;
    let live = true;
    let destroy: (() => void) | undefined;
    function lost() {
      if (!live) return;
      const focused = links.current.find((link) => link && link === document.activeElement);
      pendingFocus.current =
        focused?.hash ??
        (document.activeElement?.matches('.meow-toggle, .motion-control:not(.touring)')
          ? '#catalogo'
          : null);
      setFallback(true);
    }
    node.addEventListener('webglcontextlost', lost);
    // Skip the 3D bundle and its texture downloads on unsupported devices.
    Promise.resolve()
      .then(async () => {
        if (!live) return;
        if (!node.getContext('webgl2', { alpha: true, antialias: false })) {
          lost();
          return;
        }
        const { createWorld } = await import('@/lib/world');
        if (live) return createWorld(node);
      })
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
    const desk =
      c && workshop
        ? canvasWorkshop(
            c,
            () => {
              sync();
              restoreFocus(surface.closest('dialog'));
              if (menu.current?.contains(document.activeElement)) {
                links.current.find((link) => link && !link.hidden)?.focus();
              }
              setRetrying(false);
              setAvailable(null);
              setImageReady(true);
            },
            () => {
              setRetrying(false);
              setAvailable(monitors.filter(({ id }) => document.getElementById(id)));
            },
          )
        : null;
    const center = centerButton.current;
    let deskReady = false;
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
      if (c) {
        deskReady = desk?.draw(pan.current) ?? false;
        if (!deskReady) renderTrail(c, elapsed.current, reduced.matches);
      } else world?.draw(elapsed.current, pan.current, reduced.matches);
      if (workshop && (c || reduced.matches)) return;
      if (!paused && !document.hidden && !c) audio?.sync(elapsed.current);
      if (!workshop && elapsed.current >= end) {
        // The static workshop hides the tour's pause button on arrival.
        if (c && document.activeElement?.matches('.motion-control'))
          pendingFocus.current = '#catalogo';
        onFinish();
      } else if (!paused && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function positionMonitors() {
      const projection = fallback ? desk : world;
      if (!projection || !surface || !workshop) return;
      const width = surface.clientWidth;
      // Recheck the saved framing only once, after the new viewport is drawn.
      const pending = !desk || deskReady ? resume.current : null;
      if (pending) {
        resume.current = null;
        const target = monitors[pending.index];
        const { x } = projection.monitorPosition(target.x, target.y);
        if (x < 22 || x > width - 22) {
          pan.current = 0;
          if (desk) desk.draw(0);
          else world?.draw(elapsed.current, 0, reduced.matches);
        }
      }
      const focused = links.current.find((link) => link === document.activeElement);
      monitors.forEach((monitor, index) => {
        const link = links.current[index];
        if (!link) return;
        const { x, y } = projection.monitorPosition(monitor.x, monitor.y);
        link.hidden = x < 22 || x > width - 22 || !document.getElementById(monitor.id);
        link.style.setProperty('--monitor-x', x + 'px');
        link.style.top = y + 'px';
      });
      if (center) {
        const hadFocus = document.activeElement === center;
        center.hidden =
          !pan.current ||
          !!(desk && !deskReady) ||
          !links.current.some(
            (link) => link?.hidden && document.getElementById(link.hash.slice(1)),
          );
        if (hadFocus && center.hidden && !pending) {
          links.current.find((link) => link && !link.hidden)?.focus({ preventScroll: true });
        }
      }
      if (pending && document.activeElement === pending.focus) {
        const link = links.current[pending.index];
        if (link && !link.hidden) link.focus({ preventScroll: true });
      }
      // Wait for the new projection before deciding which link remains reachable.
      // Context loss has its own recovery path once the replacement image loads.
      if (focused?.hidden && !pendingFocus.current) {
        const next =
          links.current.find((link) => link && !link.hidden) ??
          surface
            .closest('dialog')
            ?.querySelector<HTMLAnchorElement>('.trail-actions a[href="#electronica"]');
        next?.focus({ preventScroll: true });
      }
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
      positionMonitors();
    }
    let drag: { pointerId: number; x: number } | undefined;
    function slide(distance: number) {
      resume.current = null;
      if (distance && surface && surface.clientWidth < surface.clientHeight) dismissHint();
      pan.current = Math.max(-1, Math.min(1, pan.current + distance));
      if (desk) desk.draw(pan.current);
      else world?.draw(elapsed.current, pan.current, reduced.matches);
      positionMonitors();
    }
    function centerMonitors() {
      const target = links.current.find((link) => link?.hidden);
      slide(-pan.current);
      if (target && !target.hidden) target.focus({ preventScroll: true });
    }
    // Keep a fast drag from suppressing the next native click on a monitor.
    // Only the drawing surface owns this gesture, never the links above it.
    function claimTouch(event: TouchEvent) {
      if (event.cancelable) event.preventDefault();
    }
    function start(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      setKeyboardHint((value) => (value === 'visible' ? 'done' : value));
      drag = { pointerId: event.pointerId, x: event.clientX };
      surface?.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      if (drag?.pointerId !== event.pointerId || !surface?.hasPointerCapture(event.pointerId))
        return;
      slide((2 * (drag.x - event.clientX)) / surface.clientWidth);
      drag.x = event.clientX;
    }
    function stop(event: PointerEvent) {
      if (drag?.pointerId === event.pointerId) drag = undefined;
    }
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return;
      if (event.key === 'Home' || event.key === 'End') {
        setKeyboardHint('done');
        const first = event.key === 'Home';
        const options = menu.current?.querySelectorAll('a');
        if (options?.length) {
          event.preventDefault();
          options[first ? 0 : options.length - 1].focus();
          return;
        }
        const index = first ? 0 : monitors.length - 1;
        if (!document.getElementById(monitors[index].id)) return;
        event.preventDefault();
        resume.current = { index, focus: document.activeElement };
        positionMonitors();
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (menu.current) return;
        setKeyboardHint((value) => (value === 'idle' ? 'visible' : value));
        slide(event.key === 'ArrowLeft' ? -0.35 : 0.35);
      }
    }
    if (workshop) {
      center?.addEventListener('click', centerMonitors);
      surface.addEventListener('touchstart', claimTouch, { passive: false });
      surface.addEventListener('pointerdown', start);
      surface.addEventListener('pointermove', move);
      surface.addEventListener('pointerup', stop);
      surface.addEventListener('pointercancel', stop);
      surface.addEventListener('lostpointercapture', stop);
      window.addEventListener('keydown', key);
    }
    sync();
    reduced.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      audio?.stop();
      cancelAnimationFrame(frame);
      desk?.dispose();
      center?.removeEventListener('click', centerMonitors);
      surface.removeEventListener('touchstart', claimTouch);
      surface.removeEventListener('pointerdown', start);
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerup', stop);
      surface.removeEventListener('pointercancel', stop);
      surface.removeEventListener('lostpointercapture', stop);
      window.removeEventListener('keydown', key);
      reduced.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [audio, paused, workshop, onFinish, world, fallback, attempt, dismissHint]);
  return (
    <>
      <canvas
        key={String(fallback)}
        aria-hidden={workshop && available !== null}
        style={workshop ? { touchAction: 'none' } : undefined}
        className="trail"
        data-renderer={fallback ? 'canvas' : 'webgl'}
        ref={canvas}
        role="img"
        aria-label={
          workshop
            ? 'Taller de la cabaña. En pantallas estrechas, arrastra o usa las flechas para explorar la mesa.'
            : 'Descenso entre pinos hasta la cabaña. Un gato salta a la ventana y se baja antes de que se abra la puerta del taller.'
        }
      />
      {workshop && (
        <button type="button" ref={centerButton} hidden className="center-monitors">
          Centrar monitores
        </button>
      )}
      {ready && (
        <div role="status" className="workshop-shortcuts">
          {keyboardHint === 'visible' && (
            <p className="desk-hint">Inicio y Fin eligen monitor · Enter abre</p>
          )}
        </div>
      )}
      {showHint && (
        <p className="desk-hint" aria-hidden="true">
          ↔ Desliza para explorar la mesa
        </p>
      )}
      {workshop && available && (
        <nav ref={menu} className="workshop-menu" aria-label="Proyectos del taller">
          <p role="status">
            {retrying
              ? 'Cargando la imagen del taller…'
              : 'No se pudo cargar la imagen del taller.'}
          </p>
          {available.map(({ id, label }) => (
            <a key={id} href={'#' + id} onClick={(event) => onVisitWork(event, pan.current)}>
              {label} <span aria-hidden="true">↗</span>
            </a>
          ))}
          <button
            type="button"
            aria-disabled={retrying}
            onClick={() => {
              if (retrying) return;
              setRetrying(true);
              setAttempt((value) => value + 1);
            }}
          >
            Reintentar carga
          </button>
        </nav>
      )}
      {workshop &&
        (world || fallback) &&
        monitors.map(({ id, label }, index) => (
          <a
            key={id}
            hidden
            ref={(link) => {
              links.current[index] = link;
            }}
            className="monitor-link"
            aria-keyshortcuts={index === 0 ? 'Home' : 'End'}
            href={'#' + id}
            onClick={(event) => onVisitWork(event, pan.current)}
            aria-label={'Ver ' + label}
          >
            <span aria-hidden="true">↗</span>
            <span className="monitor-label">{label}</span>
          </a>
        ))}
    </>
  );
}
