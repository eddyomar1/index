import { useEffect, useRef, useState } from 'react';
import { withBasePath } from '@/lib/basePath';
import { portfolioFeatures } from '@/lib/features';

const navigation = [
  { href: '#proyectos', label: 'Proyectos' },
  { href: '#electronica', label: 'Electrónica' },
  { href: '#habilidades', label: 'Habilidades' },
  ...(portfolioFeatures.extras ? [{ href: '#recursos', label: 'Recursos' }] : []),
  { href: '#laboratorio', label: 'Laboratorio' },
  { href: '#contacto', label: 'Contacto' },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      menuButtonRef.current?.focus();
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#060921]/95 text-white backdrop-blur">
      <div className="frame flex min-h-20 items-center justify-between gap-4">
        <a
          className="group flex items-center gap-3 rounded-xl font-black tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300"
          href="#inicio"
          aria-label="Ir al inicio"
          onClick={() => setIsOpen(false)}
        >
          <img
            src={withBasePath('/favicon.svg')}
            width="36"
            height="28"
            alt=""
            className="transition group-hover:-rotate-12"
          />
          <span className="text-xl tracking-tight">
            Eddy Omar<span className="text-violet-300">.</span>
          </span>
        </a>

        <button
          ref={menuButtonRef}
          className="grid size-11 place-content-center gap-1.5 rounded-xl border border-white/20 lg:hidden"
          type="button"
          aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={isOpen}
          aria-controls="navegacion-principal"
          onClick={() => setIsOpen((current) => !current)}
        >
          <span
            className={`h-0.5 w-6 bg-white transition ${isOpen ? 'translate-y-2 rotate-45' : ''}`}
          />
          <span className={`h-0.5 w-6 bg-white transition ${isOpen ? 'opacity-0' : ''}`} />
          <span
            className={`h-0.5 w-6 bg-white transition ${isOpen ? '-translate-y-2 -rotate-45' : ''}`}
          />
        </button>

        <nav
          id="navegacion-principal"
          className={`${
            isOpen ? 'flex' : 'hidden'
          } absolute top-full right-0 left-0 flex-col gap-1 border-t border-white/10 bg-[#060921] p-5 shadow-2xl lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          aria-label="Navegación principal"
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              className="nav-item rounded-lg px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
              href={item.href}
              onClick={() => setIsOpen(false)}
            >
              {item.label}
              {item.href === '#contacto' ? <span aria-hidden="true"> ↗</span> : null}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
