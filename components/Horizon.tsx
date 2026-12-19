import { useEffect, useRef, useState } from 'react';
import { withBasePath } from '@/lib/basePath';

const stars = [
  [12, 14],
  [25, 9],
  [39, 16],
  [44, 2],
  [49, 13],
  [52, 20],
  [55, 5],
  [60, 15],
  [65, 9],
  [69, 24],
  [75, 6],
  [86, 12],
  [34, 24],
  [18, 32],
  [57, 31],
];

function Lake() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext('2d');
    if (!surface || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const source = new Image();
    let frame = 0,
      last = 0;
    function draw(now: number) {
      if (!ctx) return;
      frame = requestAnimationFrame(draw);
      if (now - last < 50) return;
      last = now;
      // Shift narrow bands within the reflection, away from the shoreline.
      for (let row = 0; row < 84; row += 2) {
        const shift = Math.round(
          2 * Math.sin(row * 0.44 + now * 0.0016) + Math.sin(row * 0.18 - now * 0.001),
        );
        ctx.drawImage(source, 1040 + shift, 615 + row, 300, 2, 0, row, 300, 2);
      }
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!still.matches && !document.hidden && source.naturalWidth)
        frame = requestAnimationFrame(draw);
    }
    source.onload = sync;
    source.src = withBasePath('/img/horizonte.webp');
    still.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      source.onload = null;
      cancelAnimationFrame(frame);
      still.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return <canvas className="lake" width="300" height="84" ref={canvas} />;
}

export default function Horizon() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);
  return (
    <>
      <button
        type="button"
        className="button-secondary-dark horizon-start"
        aria-haspopup="dialog"
        onClick={() => {
          setActive(true);
          dialog.current?.showModal();
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" />
        </svg>
        Vivir la experiencia
      </button>
      <dialog
        className="horizon"
        ref={dialog}
        aria-label="Atardecer animado junto al lago"
        onClose={() => setActive(false)}
      >
        {active && (
          <div
            className="horizon-view"
            ref={(node) => {
              if (node) node.scrollLeft = node.scrollWidth;
            }}
          >
            <div
              className="panorama"
              style={{ backgroundImage: 'url(' + withBasePath('/img/horizonte.webp') + ')' }}
              aria-hidden="true"
            >
              {stars.map(([x, y], i) => (
                <i
                  key={x}
                  style={{
                    left: x + '%',
                    top: y + '%',
                    animationDelay: -i * 1.37 + 's',
                    animationDuration: 3 + (i % 4) + 's',
                  }}
                />
              ))}
              <span className="meteor" />
              <span className="meteor second" />
              <Lake />
              <div className="tower-lights">
                {['top', 'middle-left', 'middle-right', 'lower-left', 'lower-right'].map((id) => (
                  <span key={id} className={'tower-light tower-light--' + id} />
                ))}
              </div>
            </div>
          </div>
        )}
        <button
          type="button"
          className="leave-horizon"
          aria-label="Salir de la experiencia"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
      </dialog>
    </>
  );
}

export function ScrollEdge() {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const track = rail.current;
    if (!track) return;
    function update() {
      if (!track) return;
      const max = root.scrollHeight - root.clientHeight;
      const h = Math.max(40, root.clientHeight ** 2 / root.scrollHeight);
      track.hidden = max <= 0;
      track.style.setProperty('--size', h + 'px');
      track.style.setProperty(
        '--offset',
        ((root.clientHeight - h) * window.scrollY) / (max || 1) + 'px',
      );
    }
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  const grab = useRef(0);
  function seek(y: number) {
    const root = document.documentElement;
    const height = rail.current?.firstElementChild?.clientHeight || 0;
    window.scrollTo({
      top:
        ((y - grab.current) * (root.scrollHeight - root.clientHeight)) /
        Math.max(1, root.clientHeight - height),
      behavior: 'instant',
    });
  }
  return (
    <>
      <div
        aria-hidden="true"
        ref={rail}
        className="scroll-edge"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const thumb = e.currentTarget.firstElementChild!.getBoundingClientRect();
          grab.current =
            e.clientY >= thumb.top && e.clientY <= thumb.bottom
              ? e.clientY - thumb.top
              : thumb.height / 2;
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientY);
        }}
      >
        <span />
      </div>
    </>
  );
}
