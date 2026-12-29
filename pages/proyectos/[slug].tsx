import { useWorkshopVisit } from '@/components/WorkshopVisit';
import type { GetStaticPaths, GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import Footer from '@/components/Footer';
import { withBasePath } from '@/lib/basePath';
import { portfolioUrl } from '@/lib/portfolio';
import { featuredProjects, type FeaturedProject } from '@/lib/projectCases';

export const getStaticPaths: GetStaticPaths = () => ({
  paths: featuredProjects.map(({ slug }) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<{ entry: FeaturedProject }> = ({ params }) => {
  const entry = featuredProjects.find(({ slug }) => slug === params?.slug);
  return entry ? { props: { entry } } : { notFound: true };
};

export default function ProjectPage({ entry }: { entry: FeaturedProject }) {
  const { visit, pendingReturnRef } = useWorkshopVisit();
  const { project } = entry;
  const next =
    featuredProjects[
      (featuredProjects.findIndex((item) => item.slug === entry.slug) + 1) % featuredProjects.length
    ];
  const notes = [
    { title: 'El problema', text: entry.question },
    { title: 'Mi aporte', text: entry.contribution },
    { title: 'Una decisión técnica', text: entry.decision },
  ];

  return (
    <>
      <Head>
        <title>{`${project.title} | Eddy Omar SB`}</title>
        <meta name="description" content={project.description} />
        <link rel="canonical" href={`${portfolioUrl}proyectos/${entry.slug}/`} />
        <link rel="icon" href={withBasePath('/favicon.svg')} type="image/svg+xml" />
      </Head>
      <main id="inicio">
        <header className="hero-section relative isolate overflow-hidden text-white">
          <div className="section-shell relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link className="case-back" href="/#proyectos">
                <span aria-hidden="true">←</span> Todos los proyectos
              </Link>
              {visit?.id === 'proyectos' && (
                <Link
                  href="/#proyectos"
                  className="inline-flex min-h-11 items-center rounded-full border border-violet-300 px-4 text-sm font-bold text-violet-200 hover:bg-violet-950"
                  onNavigate={() => {
                    pendingReturnRef.current = true;
                  }}
                >
                  Volver al taller
                </Link>
              )}
            </div>
            <p className="mt-9 font-mono text-sm tracking-wide text-violet-300">{project.title}</p>
            <h1 className="mt-3 max-w-4xl text-4xl font-black tracking-tight text-balance sm:text-6xl">
              {entry.headline}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">{project.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {project.demo_url ? (
                <a
                  className="button-primary"
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Abrir demo <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {project.repo_url ? (
                <a
                  className="button-secondary-dark"
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver código <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </div>
        </header>
        <div className="section-shell">
          {project.image_path ? (
            <figure className="case-figure">
              <img
                src={withBasePath(project.image_path)}
                alt={project.image_alt ?? ''}
                width={1366}
                height={entry.slug === 'p3w' ? 651 : 768}
                decoding="async"
              />
            </figure>
          ) : null}
          {entry.walkthrough.length ? (
            <ol className="case-steps" aria-label="Pasos para probar la demo">
              {entry.walkthrough.map((step, index) => (
                <li key={step}>
                  <span>{index + 1}</span> {step}
                </li>
              ))}
            </ol>
          ) : null}
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {notes.map((note) => (
              <section className="note-card" key={note.title}>
                <h2>{note.title}</h2>
                <p>{note.text}</p>
              </section>
            ))}
          </div>
        </div>
        {featuredProjects.length > 1 && (
          <div className="frame pb-12 text-right">
            <Link className="text-link" href={`/proyectos/${next.slug}/`}>
              Siguiente proyecto · {next.project.title} →
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
