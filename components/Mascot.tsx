import { useEffect, useRef, useState } from 'react';
import { withBasePath } from '@/lib/basePath';

interface MascotInstance {
  destroy(): void;
}

interface PortfolioMascotGlobal {
  init(options: {
    variant: string;
    pickerTarget: HTMLElement;
    stageTarget: HTMLElement;
  }): MascotInstance;
}

declare global {
  interface Window {
    PortfolioMascot?: PortfolioMascotGlobal;
  }
}

const scriptId = 'eo-mascot-widget-script';
const stylesheetId = 'eo-mascot-widget-styles';
const mascotAssetVersion = '20261204';

export default function Mascot() {
  const pickerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('Cargando mascotas…');

  useEffect(() => {
    let instance: MascotInstance | undefined;
    let active = true;

    const showError = () => setStatus('No se pudieron cargar las mascotas.');
    const initialize = () => {
      if (!active || instance || !pickerRef.current || !stageRef.current) return;
      if (!window.PortfolioMascot) {
        showError();
        return;
      }

      instance = window.PortfolioMascot.init({
        variant: 'robot',
        pickerTarget: pickerRef.current,
        stageTarget: stageRef.current,
      });
      setStatus('');
    };

    if (!document.getElementById(stylesheetId)) {
      const stylesheet = document.createElement('link');
      stylesheet.id = stylesheetId;
      stylesheet.rel = 'stylesheet';
      stylesheet.href = withBasePath(`/cdn/mascot-widget.css?v=${mascotAssetVersion}`);
      document.head.appendChild(stylesheet);
    }

    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = withBasePath(`/cdn/mascot-widget.js?v=${mascotAssetVersion}`);
      script.async = true;
    }

    script.addEventListener('load', initialize);
    script.addEventListener('error', showError);
    if (window.PortfolioMascot) queueMicrotask(initialize);
    if (!script.isConnected) document.body.appendChild(script);

    return () => {
      active = false;
      script.removeEventListener('load', initialize);
      script.removeEventListener('error', showError);
      instance?.destroy();
    };
  }, []);

  return (
    <div>
      <p className="mb-3 leading-7 text-slate-600">
        Elige un personaje y tócalo para leer sus notas de programación.
      </p>
      <div ref={pickerRef} />
      <div className="mascot-stage" ref={stageRef} />
      {status ? (
        <p className="text-sm text-slate-600" role="status">
          {status}
        </p>
      ) : null}
    </div>
  );
}
