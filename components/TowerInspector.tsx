import type { TowerState } from './WorkshopVisit';
import { type Ref, useImperativeHandle, useRef, useState } from 'react';
import panorama from '@/data/panorama.json';
import { withBasePath } from '@/lib/basePath';
import { tiers, UnlitMast, UnlitBeacon } from './TowerLights';

const levels = [
  { name: 'Cima', lights: [[1853.5, 42]], description: 'Una baliza marca la punta del mástil.' },
  {
    name: 'Medio',
    lights: tiers[0],
  },
  {
    name: 'Inferior',
    lights: tiers[1],
  },
];

const positions = ['Izquierda', 'Centro', 'Derecha'];

export default function TowerInspector({
  ref,
  visible,
  onVisit,
}: {
  visible: boolean;
  ref: Ref<(state: TowerState) => void>;
  onVisit: (event: React.MouseEvent<HTMLAnchorElement>, state: TowerState) => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const [lit, setLit] = useState(true);
  const [off, setOff] = useState<string[]>([]);
  useImperativeHandle(
    ref,
    () => (state) => {
      select(state.index);
      setLit(state.lit);
      setOff(state.off);
      trigger.current?.focus({ preventScroll: true });
      panel.current?.showModal();
    },
    [],
  );
  // Keep the selection for this visit without leaving hidden controls in the tab order.
  if (!visible) return null;
  const level = levels[index];
  const beaconKey = (x: number) => index + '-' + x;
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="tower-inspect"
        aria-label="Inspeccionar balizas de la torre"
        aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}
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
          <circle cx="10" cy="10" r="5" />
          <path d="m14 14 5 5M7 10h6m-3-3v6" />
        </svg>
        <span className="panorama-label" aria-hidden="true">
          Inspeccionar balizas
        </span>
      </button>
      <dialog
        ref={panel}
        className="tower-panel"
        aria-label="Balizas de la torre"
        onClose={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <header>
          <h2>Balizas de la torre</h2>
          <button
            type="button"
            aria-label="Cerrar inspección"
            onClick={() => panel.current?.close()}
          >
            ×
          </button>
        </header>
        <svg aria-hidden="true" viewBox={`1755 ${level.lights[0][1] - 40} 196 80`}>
          <image
            href={withBasePath(panorama.lake.path)}
            width={panorama.lake.width}
            height={panorama.lake.height}
            style={{ imageRendering: 'pixelated' }}
          />
          {index === 0 && !lit && <UnlitMast />}
          {index !== 0 &&
            level.lights.map(
              ([x, y]) => off.includes(beaconKey(x)) && <UnlitBeacon key={x} x={x} y={y} />,
            )}
          {level.lights.map(([x, y]) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r="11"
              fill="none"
              stroke="#ffebbd"
              strokeWidth="1"
              strokeDasharray="4 2"
            />
          ))}
        </svg>
        <div role="group" aria-label="Nivel de la torre">
          {levels.map(({ name }, i) => (
            <button key={name} type="button" aria-pressed={index === i} onClick={() => select(i)}>
              {name}
            </button>
          ))}
        </div>
        {index === 0 && (
          <div role="group" aria-label="Vista de la baliza superior" className="beacon-preview">
            <button type="button" aria-pressed={lit} onClick={() => setLit(true)}>
              Encendida
            </button>
            <button type="button" aria-pressed={!lit} onClick={() => setLit(false)}>
              Apagada
            </button>
          </div>
        )}
        {index !== 0 && (
          <div role="group" aria-label="Balizas del nivel seleccionado" className="beacon-preview">
            {level.lights.map(([x], i) => (
              <button
                key={x}
                type="button"
                aria-pressed={!off.includes(beaconKey(x))}
                onClick={() =>
                  setOff((previous) =>
                    previous.includes(beaconKey(x))
                      ? previous.filter((value) => value !== beaconKey(x))
                      : [...previous, beaconKey(x)],
                  )
                }
              >
                {positions[i]}
              </button>
            ))}
          </div>
        )}
        <p aria-live="polite">
          {index === 0 ? level.description : 'Pulsa una posición para encender o apagar su baliza.'}
        </p>
        <a
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-violet-400 text-sm font-bold text-violet-200 hover:bg-violet-950"
          href="#monitoreo-control"
          onClick={(event) => onVisit(event, { index, lit, off })}
        >
          Ver monitoreo y control <span aria-hidden="true">↗</span>
        </a>
      </dialog>
    </>
  );
}
