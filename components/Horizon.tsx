import { type TowerState, useWorkshopVisit } from './WorkshopVisit';
import { type Ref, useImperativeHandle, useCallback, useEffect, useRef, useState } from 'react';
import water from '@/data/lake-water.json';
import stars from '@/data/lake-stars.json';
import panorama from '@/data/panorama.json';
import { withBasePath } from '@/lib/basePath';

import TowerLights from '@/components/TowerLights';
import { createMeow } from '@/lib/meow';
import TowerInspector from './TowerInspector';
import PorchLight, { porchX } from './PorchLight';
import CabinLights from './CabinLights';
import Meteors from './Meteors';
import Trail from './Trail';

const landmarks = { lake: water.x + water.width / 2, cabin: 1730 };
type Landmark = keyof typeof landmarks;

function offsetFor(node: HTMLDivElement, landmark: Landmark) {
  const center = (node.scrollWidth * landmarks[landmark]) / panorama.lake.width;
  return Math.max(0, Math.min(node.scrollWidth - node.clientWidth, center - node.clientWidth / 2));
}

function Lake({ paused }: { paused: boolean }) {
  const elapsed = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (paused) return;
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
      if (last && now - last < 50) return;
      if (last) elapsed.current += now - last;
      const time = elapsed.current;
      last = now;
      // Source and destination stay within the same water span even at peak drift.
      for (const { top, bottom, spans } of water.bands) {
        for (let y = top; y < bottom; y += 2) {
          const row = y - water.y;
          const shift = Math.round(
            (water.maxShift / 3) *
              (2 * Math.sin(row * 0.44 + time * 0.0016) + Math.sin(row * 0.18 - time * 0.001)),
          );
          for (const [left, right] of spans) {
            const width = right - left;
            ctx.drawImage(source, left + shift, y, width, 2, left - water.x, row, width, 2);
          }
        }
      }
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!still.matches && !document.hidden && source.naturalWidth)
        frame = requestAnimationFrame(draw);
    }
    source.onload = sync;
    source.src = withBasePath(panorama.lake.path);
    still.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      source.onload = null;
      cancelAnimationFrame(frame);
      still.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused]);
  return (
    <canvas
      className="lake"
      width={water.width}
      height={water.height}
      style={{
        left: (100 * water.x) / panorama.lake.width + '%',
        top: (100 * water.y) / panorama.lake.height + '%',
        width: (100 * water.width) / panorama.lake.width + '%',
        height: (100 * water.height) / panorama.lake.height + '%',
      }}
      ref={canvas}
    />
  );
}

export type HorizonHandle = { openWorkshop: (monitor?: string | null) => void };

export default function Horizon({ ref }: { ref?: Ref<HorizonHandle> }) {
  const [deskHintSeen, setDeskHintSeen] = useState(false);
  const dismissDeskHint = useCallback(() => setDeskHintSeen(true), []);
  const [returnMonitor, setReturnMonitor] = useState<string | null>(null);
  const trail = useRef<{ getPan: () => number }>(null);
  const softwareLink = useRef<HTMLAnchorElement>(null);
  const { visit, saveVisit } = useWorkshopVisit();
  const dialog = useRef<HTMLDialogElement>(null);
  const [scene, setScene] = useState<'lake' | 'trail' | 'workshop'>('lake');
  const audio = useRef<ReturnType<typeof createMeow> | null>(null);
  const [sound, setSound] = useState<ReturnType<typeof createMeow> | null>(null);
  const [porchLit, setPorchLit] = useState(true);
  const [interiorLit, setInteriorLit] = useState(true);
  const [muted, setMuted] = useState(false);
  const startAudio = () => {
    try {
      audio.current = createMeow();
    } catch {
      audio.current = null;
    }
  };
  const closeAudio = () => {
    audio.current?.close();
    audio.current = null;
  };
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  const view = useRef<HTMLDivElement | null>(null);
  const selectedView = useRef<Landmark | null>(null);
  const panFraction = useRef(1);
  const restoreTower = useRef<(state: TowerState) => void>(null);
  function visitWork(event: React.MouseEvent<HTMLAnchorElement>, pan = 0, tower?: TowerState) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(event.currentTarget.hash.slice(1));
    if (!target) return;
    saveVisit({
      id: target.id,
      tower,
      pan,
      landmark: selectedView.current,
      fraction: panFraction.current,
      porchLit,
      interiorLit,
    });
    if (tower) event.currentTarget.closest('dialog')?.close();
    dialog.current?.close();
    target.focus({ preventScroll: true });
  }
  const tour = scene === 'trail';
  const workshop = scene === 'workshop';
  const finish = useCallback(() => setScene('workshop'), []);
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (active && scene === 'workshop' && returnMonitor === 'proyectos')
      softwareLink.current?.focus({ preventScroll: true });
  }, [active, scene, returnMonitor]);
  const pendingTower = useRef<TowerState | null>(null);
  useEffect(() => {
    if (!active || !pendingTower.current) return;
    restoreTower.current?.(pendingTower.current);
    pendingTower.current = null;
  }, [active]);
  useImperativeHandle(ref, () => ({
    openWorkshop(monitor = null) {
      if (monitor && visit) {
        setPorchLit(visit.porchLit);
        setInteriorLit(visit.interiorLit);
      }
      pendingTower.current = monitor ? (visit?.tower ?? null) : null;
      setReturnMonitor(monitor);
      startAudio();
      setSound(audio.current);
      setScene(monitor && visit?.tower ? 'lake' : 'workshop');
      setActive(true);
      dialog.current?.showModal();
    },
  }));
  const door = useRef<HTMLButtonElement>(null);
  const roomSwitch = useRef<HTMLButtonElement>(null);
  const enteredByDoor = useRef(false);
  function switchRoom() {
    setPaused(false);
    setScene(workshop ? 'lake' : 'workshop');
  }
  useEffect(() => {
    if (!active || scene === 'trail') enteredByDoor.current = false;
    if (!enteredByDoor.current) return;
    if (scene === 'workshop') {
      roomSwitch.current?.focus({ preventScroll: true });
      return;
    }
    enteredByDoor.current = false;
    const bounds = door.current?.getBoundingClientRect();
    if (bounds && bounds.left >= 0 && bounds.right <= window.innerWidth)
      door.current?.focus({ preventScroll: true });
  }, [active, scene]);
  const [destination, setDestination] = useState<Landmark | null>(null);
  function centerView(target: Landmark) {
    const node = view.current;
    if (!node) return;
    selectedView.current = target;
    node.scrollLeft = offsetFor(node, target);
    setHintDismissed(true);
  }
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hintDismissed, setHintDismissed] = useState(false);
  const showHint = active && scene === 'lake' && !hintDismissed;
  useEffect(() => {
    const node = view.current;
    if (!node || !showHint) return;
    const start = node.scrollLeft;
    const dismiss = () => setHintDismissed(true);
    const onScroll = () => {
      // Ignore the initial scroll event from positioning the cabin.
      if (Math.abs(node.scrollLeft - start) > 8) dismiss();
    };
    const timer = window.setTimeout(dismiss, 5000);
    node.addEventListener('scroll', onScroll);
    return () => {
      window.clearTimeout(timer);
      node.removeEventListener('scroll', onScroll);
    };
  }, [showHint]);

  // Only a return from a work detail resumes the panorama saved on departure.
  const mountView = useCallback(
    (node: HTMLDivElement | null) => {
      view.current = node;
      if (!node) return;
      const saved = returnMonitor ? visit : null;
      selectedView.current = saved?.landmark ?? null;
      panFraction.current = saved?.fraction ?? (node.clientHeight > node.clientWidth ? 0.97 : 1);
      node.scrollLeft = selectedView.current
        ? offsetFor(node, selectedView.current)
        : (node.scrollWidth - node.clientWidth) * panFraction.current;
    },
    [returnMonitor, visit],
  );
  useEffect(() => {
    const node = view.current;
    if (!node || !active) return;
    let previous = node.scrollWidth - node.clientWidth;
    let lastLeft = node.scrollLeft;
    let manualCenter: number | null = null;
    const record = () => {
      if (previous !== node.scrollWidth - node.clientWidth) return;
      if (selectedView.current) manualCenter = null;
      if (previous > 0 && node.scrollLeft !== lastLeft) {
        lastLeft = node.scrollLeft;
        panFraction.current = lastLeft / previous;
        manualCenter = (lastLeft + node.clientWidth / 2) / node.scrollWidth;
      }
      const selected = selectedView.current;
      if (selected && Math.abs(node.scrollLeft - offsetFor(node, selected)) > 1)
        selectedView.current = null;
      const lake = offsetFor(node, 'lake');
      const cabin = offsetFor(node, 'cabin');
      setDestination(
        cabin - lake < 1
          ? null
          : node.scrollLeft >= lake - 1 && node.scrollLeft < (lake + cabin) / 2
            ? 'cabin'
            : 'lake',
      );
    };
    const observer = new ResizeObserver(() => {
      previous = node.scrollWidth - node.clientWidth;
      node.scrollLeft = selectedView.current
        ? offsetFor(node, selectedView.current)
        : manualCenter === null
          ? previous * panFraction.current
          : manualCenter * node.scrollWidth - node.clientWidth / 2;
      // A clamped resize is not a new user pan. Keep the original center.
      lastLeft = node.scrollLeft;
      if (previous > 0) panFraction.current = lastLeft / previous;
      record();
    });
    node.addEventListener('scroll', record);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => {
      observer.disconnect();
      node.removeEventListener('scroll', record);
    };
  }, [active]);
  return (
    <>
      <button
        type="button"
        className="button-secondary-dark horizon-start"
        aria-haspopup="dialog"
        onClick={() => {
          startAudio();
          setSound(audio.current);
          setHintDismissed(false);
          setActive(true);
          setPaused(false);
          setScene(
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'lake' : 'trail',
          );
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
        aria-label={
          workshop
            ? 'Taller de la cabaña'
            : tour
              ? 'Sendero a la cabaña'
              : 'Atardecer junto al lago'
        }
        onClose={() => {
          closeAudio();
          setControlsVisible(true);
          setReturnMonitor(null);
          setActive(false);
        }}
        onClickCapture={(event) => {
          if (showHint && event.target instanceof Element && event.target.closest('button'))
            setHintDismissed(true);
        }}
        onKeyDown={(event) => {
          if (scene !== 'lake' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
            return;
          if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            centerView(event.key === 'Home' ? 'lake' : 'cabin');
            return;
          }
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          const node = view.current;
          if (!node || node.scrollWidth <= node.clientWidth) return;
          event.preventDefault();
          const step = Math.round(node.clientWidth / 6);
          node.scrollLeft += event.key === 'ArrowLeft' ? -step : step;
        }}
      >
        {active && (
          <div className="horizon-view" ref={mountView} data-paused={paused || scene !== 'lake'}>
            <div
              className="panorama"
              data-hint={showHint}
              style={{ backgroundImage: 'url(' + withBasePath(panorama.lake.path) + ')' }}
            >
              <div aria-hidden="true">
                {stars.map(({ x, y, peak }, i) => (
                  <i
                    key={x + '-' + y}
                    className="lake-star"
                    style={{
                      left: (100 * x) / panorama.lake.width + '%',
                      top: (100 * y) / panorama.lake.height + '%',
                      width: (100 * (8 + peak / 32)) / panorama.lake.width + '%',
                      color: 'rgb(196 193 255 / ' + peak / 510 + ')',
                      animationDelay: -i * 1.37 + 's',
                      animationDuration: 3 + (i % 4) + 's',
                    }}
                  />
                ))}
                {!porchLit && <PorchLight />}
                {!interiorLit && <CabinLights />}
                <Meteors />
                <Lake paused={paused || scene !== 'lake'} />
                <div className="tower-lights">
                  <TowerLights background={withBasePath(panorama.lake.path)} />
                </div>
              </div>
              <TowerInspector
                visible={scene === 'lake' && controlsVisible}
                ref={restoreTower}
                onVisit={(event, state) => visitWork(event, 0, state)}
              />
              {scene === 'lake' && controlsVisible && (
                <button
                  type="button"
                  ref={door}
                  className="cabin-door"
                  aria-label="Entrar al taller por la puerta"
                  onClick={() => {
                    enteredByDoor.current = true;
                    switchRoom();
                  }}
                >
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M11 5h7v14h-7M4 12h10m-4-4 4 4-4 4" />
                  </svg>
                  <span className="panorama-label" aria-hidden="true">
                    Entrar al taller
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
        {active && scene !== 'lake' && (
          <Trail
            ref={trail}
            initialPan={visit?.pan ?? 0}
            returnMonitor={visit?.tower ? null : returnMonitor}
            hintSeen={deskHintSeen}
            dismissHint={dismissDeskHint}
            audio={muted ? null : sound}
            paused={paused}
            workshop={workshop}
            onFinish={finish}
            onVisitWork={visitWork}
          />
        )}
        {active && scene !== 'lake' && sound && (
          <button
            type="button"
            className="meow-toggle"
            aria-pressed={!muted}
            aria-label="Maullido"
            onClick={() => setMuted(!muted)}
          >
            {muted ? 'Activar maullido' : 'Silenciar maullido'}
          </button>
        )}
        {showHint && (
          <p className="panorama-hint" role="status">
            <span aria-hidden="true">↔ </span>Desliza para explorar
            <span className="sr-only"> o usa las flechas izquierda y derecha.</span>
          </p>
        )}
        {active && scene === 'lake' && (
          <button
            type="button"
            className="panorama-toggle"
            aria-controls="panorama-actions"
            aria-expanded={controlsVisible}
            aria-label={
              controlsVisible ? 'Ocultar controles del lago' : 'Mostrar controles del lago'
            }
            title={controlsVisible ? 'Ocultar controles del lago' : 'Mostrar controles del lago'}
            onClick={() => {
              setHintDismissed(true);
              setControlsVisible((value) => !value);
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {!controlsVisible && <path d="M3 3L21 21" />}
            </svg>
          </button>
        )}
        <div
          id="panorama-actions"
          className="trail-actions"
          hidden={scene === 'lake' && !controlsVisible}
        >
          {scene === 'lake' && destination && (
            <button
              type="button"
              className="landmark"
              onClick={() => centerView(destination)}
              aria-keyshortcuts={destination === 'lake' ? 'Home' : 'End'}
            >
              {destination === 'lake' ? 'Ver lago' : 'Ver cabaña'}
            </button>
          )}
          {scene === 'lake' && (
            <button
              type="button"
              className="cabin-switch"
              aria-pressed={porchLit}
              onClick={() => {
                const node = view.current;
                if (node) {
                  const x = (node.scrollWidth * porchX) / panorama.lake.width;
                  const offset = x - node.scrollLeft;
                  if (offset < 32 || offset > node.clientWidth - 32)
                    node.scrollLeft = x - node.clientWidth / 2;
                }
                setPorchLit((value) => !value);
              }}
            >
              <span aria-hidden="true" /> Porche
            </button>
          )}
          {scene === 'lake' && (
            <button
              type="button"
              className="cabin-switch"
              aria-pressed={interiorLit}
              onClick={() => setInteriorLit((value) => !value)}
            >
              <span aria-hidden="true" /> Luz interior
            </button>
          )}
          {workshop && (
            <>
              <a
                ref={softwareLink}
                href="#proyectos"
                onClick={(event) => visitWork(event, trail.current?.getPan())}
              >
                Proyectos de software
              </a>
              <a href="#electronica" onClick={visitWork}>
                Ver trabajos de electrónica
              </a>
            </>
          )}
          <button type="button" ref={roomSwitch} onClick={switchRoom}>
            {workshop ? 'Volver al lago' : 'Ver taller'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!tour) setPaused(false);
              setScene(tour ? 'lake' : 'trail');
            }}
          >
            {tour ? 'Saltar al panorama' : workshop ? 'Repetir paseo' : 'Recorrer el sendero'}
          </button>
        </div>
        <button
          type="button"
          className="leave-horizon"
          aria-label="Salir de la experiencia"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <button
          type="button"
          className={tour ? 'motion-control touring' : 'motion-control'}
          aria-label={paused ? 'Reanudar animaciones' : 'Pausar animaciones'}
          title={paused ? 'Reanudar animaciones' : 'Pausar animaciones'}
          onClick={() => setPaused((current) => !current)}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M4 2L16 9L4 16Z' : 'M4 3h3v12H4zM11 3h3v12h-3z'} />
          </svg>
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
