import Gallery from './Gallery';
import industrialProjectsData from '@/data/industrial-projects.json';
import { withBasePath } from '@/lib/basePath';
import type { IndustrialImage, IndustrialProject } from '@/types/industrialProject';

const industrialProjects = industrialProjectsData as IndustrialProject[];
type WorkCard = Pick<IndustrialProject, 'image_path' | 'image_alt' | 'title' | 'summary'> &
  Partial<Pick<IndustrialProject, 'id' | 'role' | 'year' | 'tags'>>;

const selectedWork = [
  {
    image_path: '/img/industrial/industrial-08.jpeg',
    image_alt: 'Interior de tablero con componentes montados y cableado organizado',
    title: 'Montaje y cableado',
    summary:
      'Participé en trabajos de montaje y organización del cableado dentro de tableros eléctricos.',
  },
  {
    image_path: '/img/industrial/industrial-12.jpeg',
    image_alt: 'Detalle de dispositivos de protección y conductores en un tablero',
    title: 'Protección eléctrica',
    summary:
      'Mi experiencia en tableros incluye trabajos con dispositivos de protección y sus conexiones.',
  },
  {
    id: 'monitoreo-control',
    image_path: '/img/industrial/industrial-17.jpeg',
    image_alt: 'Frente de tablero con luces indicadoras y un selector',
    title: 'Monitoreo y control',
    summary:
      'Trabajé con tableros que usan luces indicadoras y mandos para supervisar y controlar equipos.',
  },
];

export default function IndustrialProjects({
  images,
  visitedWork,
  openWorkshop,
}: {
  images: IndustrialImage[];
  visitedWork: string | null;
  openWorkshop: () => void;
}) {
  const paths = new Set(images.map(({ image_path }) => image_path));
  const highlights = selectedWork.filter(({ image_path }) => paths.has(image_path));
  const workCards: WorkCard[] = [...industrialProjects, ...highlights];
  const captions = new Map(highlights.map(({ image_path, image_alt }) => [image_path, image_alt]));

  if (!industrialProjects.length && !images.length) {
    return <p className="note-card text-slate-600">La galería de trabajos está en preparación.</p>;
  }

  return (
    <>
      <div className="grid gap-5 md:grid-cols-3">
        {workCards.map((project) => (
          <article
            className="work-card"
            id={project.id}
            tabIndex={project.id ? -1 : undefined}
            key={project.id ?? project.image_path}
          >
            <a
              href={withBasePath(project.image_path)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ampliar foto de ${project.title}`}
            >
              <img
                src={withBasePath(project.image_path)}
                alt={project.image_alt}
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
              />
            </a>
            <div className="p-5">
              {project.role || project.year ? (
                <div className="eyebrow mb-2">
                  {[project.role, project.year].filter(Boolean).join(' · ')}
                </div>
              ) : null}
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              {project.id === visitedWork && (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={openWorkshop}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-violet-900 underline-offset-4 hover:underline"
                >
                  <span aria-hidden="true">←</span> Volver al taller
                </button>
              )}
              {project.tags?.length ? (
                <p className="mt-3 text-sm font-semibold">{project.tags.join(' · ')}</p>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      {images.length ? (
        <Gallery
          images={images.map((image) => ({
            ...image,
            image_alt: captions.get(image.image_path) ?? image.image_alt,
          }))}
        />
      ) : null}
    </>
  );
}
