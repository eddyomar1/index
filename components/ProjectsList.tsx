import { useEffect, useRef, useState } from 'react';
import ProjectCard from '@/components/ProjectCard';
import { getLocalProjects, getProjects } from '@/lib/projects';
import type { Project } from '@/types/project';

const initialProjectCount = 6;

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim();
}

export default function ProjectsList() {
  const [projects, setProjects] = useState<Project[]>(getLocalProjects);
  const [warning, setWarning] = useState('');
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    void getProjects().then((result) => {
      if (!active) return;
      setProjects(result.projects);
      setWarning(result.warning ?? '');
    });

    return () => {
      active = false;
    };
  }, []);

  const displayedProjects = projects
    .filter((project) => project.id !== 'horario')
    .sort((first, second) => {
      if (first.id === 'sputnik') return -1;
      if (second.id === 'sputnik') return 1;
      return first.sort_order - second.sort_order;
    });
  const types = [...new Set(displayedProjects.map((p) => p.project_type))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  );
  const activeType = types.includes(type) ? type : '';
  const searchTerms = normalizeSearch(search).split(/\s+/).filter(Boolean);
  const isSearching = searchTerms.length > 0 || Boolean(activeType);
  const matchingProjects = isSearching
    ? displayedProjects.filter((project) => {
        const searchableText = normalizeSearch(
          [project.title, project.project_type, project.description].join(' '),
        );
        return (
          (!activeType || activeType === project.project_type) &&
          searchTerms.every((term) => searchableText.includes(term))
        );
      })
    : displayedProjects;
  const visibleProjects =
    isSearching || showAllProjects
      ? matchingProjects
      : matchingProjects.slice(0, initialProjectCount);
  const hiddenProjectCount = Math.max(0, displayedProjects.length - initialProjectCount);

  return (
    <>
      {warning ? (
        <p
          className="mb-6 rounded-2xl border border-amber-500/35 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="status"
        >
          {warning}
        </p>
      ) : null}

      {displayedProjects.length ? (
        <>
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="w-full max-w-xl">
              <label
                className="mb-2 block text-sm font-black text-slate-800"
                htmlFor="project-search"
              >
                Buscar proyectos
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={searchInputRef}
                  className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-900/15 bg-white px-4 text-slate-950 shadow-sm placeholder:text-slate-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                  id="project-search"
                  type="search"
                  placeholder="Nombre, tipo o palabra clave"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setShowAllProjects(false);
                  }}
                />
                {search || activeType ? (
                  <button
                    className="min-h-12 rounded-xl border border-slate-900/15 bg-white px-4 text-sm font-bold text-teal-800 hover:bg-teal-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setType('');
                      setShowAllProjects(false);
                      searchInputRef.current?.focus();
                    }}
                  >
                    Limpiar
                  </button>
                ) : null}
              </div>
            </div>
            <label className="grid gap-2 font-bold text-sm">
              Tipo de proyecto
              <select
                value={activeType}
                className="min-h-12 rounded-xl border border-slate-900/15 bg-white px-3"
                onChange={(e) => {
                  setType(e.target.value);
                  setShowAllProjects(false);
                }}
              >
                <option value="">Todos</option>
                {types.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <p className="text-sm font-semibold text-slate-600" role="status" aria-atomic="true">
              {isSearching
                ? String(matchingProjects.length) +
                  (matchingProjects.length === 1
                    ? ' proyecto encontrado'
                    : ' proyectos encontrados')
                : 'Mostrando ' +
                  String(visibleProjects.length) +
                  ' de ' +
                  String(displayedProjects.length) +
                  (displayedProjects.length === 1 ? ' proyecto' : ' proyectos')}
            </p>
          </div>

          {visibleProjects.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" id="project-grid">
              {visibleProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <p className="rounded-3xl border border-slate-900/10 bg-white p-8 text-slate-600">
              No hay proyectos que coincidan con la búsqueda. Prueba otras palabras o pulsa Limpiar.
            </p>
          )}

          {hiddenProjectCount && !isSearching ? (
            <div className="mt-10 flex justify-center">
              <button
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-violet-800 px-6 font-black text-white transition hover:bg-violet-900 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
                type="button"
                aria-controls="project-grid"
                aria-expanded={showAllProjects}
                onClick={() => setShowAllProjects((current) => !current)}
              >
                {showAllProjects
                  ? 'Mostrar menos proyectos'
                  : 'Ver más proyectos (' + String(hiddenProjectCount) + ')'}
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <p className="rounded-3xl border border-slate-900/10 bg-white p-8 text-slate-600">
          Todavía no hay proyectos publicados.
        </p>
      )}
    </>
  );
}
