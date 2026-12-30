import { useWorkshopVisit } from '@/components/WorkshopVisit';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { GetStaticProps } from 'next';
import { useRef, useEffect } from 'react';
import Head from 'next/head';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import Horizon, { type HorizonHandle, ScrollEdge } from '@/components/Horizon';
import Ambience from '@/components/Ambience';
import PortfolioLab from '@/components/PortfolioLab';
import FeaturedProjects from '@/components/FeaturedProjects';
import { featuredProjects } from '@/lib/projectCases';
import { portfolioGithub, portfolioEmail, portfolioUrl } from '@/lib/portfolio';
import TowerLights from '@/components/TowerLights';
import Header from '@/components/Header';
import WorkshopReturn from '@/components/WorkshopReturn';
import IndustrialProjects from '@/components/IndustrialProjects';
import ProjectsList from '@/components/ProjectsList';

import { withBasePath } from '@/lib/basePath';
import { portfolioFeatures } from '@/lib/features';
import type { IndustrialImage } from '@/types/industrialProject';

const skills = [
  'HTML y CSS',
  'JavaScript',
  'TypeScript',
  'React y Next.js',
  'Python',
  'PHP',
  'SQL',
  'Git y GitHub',
  'Programación de microcontroladores',
  'Arduino',
  'PIC',
  'ESP32',
  'ESP8266',
  'Electrónica industrial',
  'Linux',
];

const personStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${portfolioUrl}#person`,
  name: 'Eddy Omar Sanchez Balbuena',
  alternateName: 'Eddy Omar SB',
  url: portfolioUrl,
  jobTitle: 'Desarrollador de software',
  description:
    'Portafolio profesional con proyectos de desarrollo web y software, programación de microcontroladores y experiencia en electrónica industrial.',
  knowsAbout: skills,
  sameAs: [portfolioGithub],
};

function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-10 max-w-3xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-4xl font-black tracking-[-0.045em] text-slate-950 sm:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-lg leading-8 text-slate-600">{children}</p>
    </div>
  );
}

interface HomePageProps {
  industrialImages: IndustrialImage[];
}

export const getStaticProps: GetStaticProps<HomePageProps> = async () => {
  const industrialDirectory = path.join(process.cwd(), 'public', 'img', 'industrial');
  let fileNames: string[] = [];

  try {
    fileNames = await readdir(industrialDirectory);
  } catch {
    fileNames = [];
  }

  const industrialImages = fileNames
    .filter((fileName) => /\.(?:avif|jpe?g|png|webp)$/i.test(fileName))
    .sort((first, second) => first.localeCompare(second, 'es', { numeric: true }))
    .map((fileName, index) => ({
      image_path: `/img/industrial/${encodeURIComponent(fileName)}`,
      image_alt: `Trabajo de electrónica industrial, fotografía ${index + 1}`,
    }));

  return { props: { industrialImages } };
};

export default function HomePage({ industrialImages }: HomePageProps) {
  const horizon = useRef<HorizonHandle>(null);
  const { visit, pendingReturnRef } = useWorkshopVisit();
  const visitedWork = visit?.id ?? null;
  useEffect(() => {
    if (!pendingReturnRef.current || visitedWork !== 'proyectos') return;
    pendingReturnRef.current = false;
    horizon.current?.openWorkshop(visitedWork);
  }, [pendingReturnRef, visitedWork]);
  const resumeWorkshop = () => horizon.current?.openWorkshop(visitedWork);
  return (
    <>
      <Head>
        <title>Eddy Omar SB | Portafolio</title>
        <meta
          name="description"
          content="Portafolio profesional de Eddy Omar SB con proyectos de desarrollo web y software, programación de microcontroladores y experiencia en electrónica industrial."
        />
        <meta property="og:title" content="Eddy Omar SB | Portafolio profesional" />
        <meta
          property="og:description"
          content="Proyectos de software, desarrollo web, microcontroladores y electrónica industrial realizados por Eddy Omar SB."
        />
        <meta property="og:image" content={portfolioUrl + 'img/horizonte.webp'} />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={portfolioUrl} />
        <meta
          name="google-site-verification"
          content="LRicwNiMcixzT3wnVH-W334NMQEZGCmj2SqQWXjYgrA"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personStructuredData) }}
        />
        <link rel="icon" href={withBasePath('/favicon.svg')} type="image/svg+xml" />
        <link rel="alternate icon" href={withBasePath('/img/alenn.png')} type="image/png" />
      </Head>

      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <ScrollEdge />

      <main id="contenido">
        <section id="inicio" className="sky">
          <img
            className="landscape"
            src={withBasePath('/img/horizonte.webp')}
            width="1983"
            height="793"
            alt=""
            fetchPriority="high"
          />
          <div className="tower-lights" aria-hidden="true">
            <TowerLights />
          </div>
          <div className="frame intro">
            <p className="prompt">
              <span aria-hidden="true">&gt;_ </span> Hola, soy
            </p>
            <h1>
              Eddy Omar SB<span>.</span>
            </h1>
            <h2>Desarrollador de software</h2>
            <p className="bio">
              Creo aplicaciones web y programo microcontroladores. Mi experiencia en electrónica
              industrial conecta ambos mundos.
            </p>
            <div className="flex gap-3 flex-wrap">
              <a className="button-primary" href="#proyectos">
                Ver proyectos{' '}
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2"
                >
                  <path d="M12 3v17m-7-7 7 7 7-7" />
                </svg>
              </a>
              <a
                className="button-secondary-dark"
                href={portfolioGithub}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <Horizon ref={horizon} />
            </div>
          </div>
          <div className="frame sound-row">
            <Ambience />
          </div>
        </section>

        <section id="proyectos" tabIndex={-1} aria-labelledby="featured-title">
          <div className="showcase">
            <div className="frame">
              <div className="showcase-heading">
                <div>
                  <p className="eyebrow">01 / Selección</p>
                  <h2 id="featured-title">
                    Proyectos destacados<span>.</span>
                  </h2>
                </div>
                {visitedWork === 'proyectos' && (
                  <button
                    type="button"
                    className="min-h-11 font-bold text-violet-200 hover:underline"
                    aria-haspopup="dialog"
                    onClick={resumeWorkshop}
                  >
                    {' '}
                    <span aria-hidden="true">←</span> Volver al taller
                  </button>
                )}
                <a href="#catalogo">
                  Ver catálogo <span aria-hidden="true">↓</span>
                </a>
              </div>
              <FeaturedProjects projects={featuredProjects} />
            </div>
          </div>
          <div
            id="catalogo"
            className="section-shell"
            tabIndex={-1}
            role="region"
            aria-labelledby="catalogo-title"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4">
              <h3 id="catalogo-title" className="text-3xl font-bold tracking-tight">
                Catálogo de proyectos
              </h3>
              {visitedWork === 'catalogo' && <WorkshopReturn openWorkshop={resumeWorkshop} />}
            </div>
            <ProjectsList />
          </div>
        </section>
        <section
          className="border-y border-slate-900/10 bg-white/65"
          id="electronica"
          tabIndex={-1}
          aria-label="Electrónica industrial"
        >
          <div className="section-shell">
            <SectionHeading eyebrow="02 / Experiencia" title="Electrónica industrial">
              He participado en el montaje, cableado y protección de tableros eléctricos. Aquí
              puedes ver parte del proceso.
            </SectionHeading>
            <button
              type="button"
              aria-haspopup="dialog"
              className="mb-8 min-h-11 rounded-xl bg-slate-950 px-5 py-3 font-bold text-white hover:bg-violet-900"
              onClick={() => horizon.current?.openWorkshop()}
            >
              Abrir taller interactivo
            </button>
            <IndustrialProjects
              images={industrialImages}
              visitedWork={visitedWork}
              openWorkshop={resumeWorkshop}
            />
          </div>
        </section>

        <section className="section-shell" id="habilidades">
          <SectionHeading eyebrow="03 / Perfil técnico" title="Habilidades">
            Herramientas que utilizo y áreas en las que quiero seguir creciendo profesionalmente.
          </SectionHeading>

          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[1.75rem] border border-slate-900/10 bg-white p-7 shadow-lg sm:p-8">
              <div>
                <h3 className="text-sm font-black tracking-[0.15em] text-slate-500 uppercase">
                  Tecnologías
                </h3>
                <div className="mt-5 flex flex-wrap gap-3" aria-label="Habilidades">
                  {skills.map((skill) => (
                    <span
                      className="rounded-full border border-teal-800/15 bg-teal-50 px-4 py-2 text-sm font-black text-teal-900"
                      key={skill}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <article className="rounded-[1.5rem] bg-[#101820] p-6 text-white shadow-lg">
                <p className="eyebrow text-violet-300">Experiencia práctica</p>
                <h3 className="mt-3 text-2xl font-black">Desarrollo de software</h3>
                <p className="mt-3 leading-7 text-slate-300">
                  He trabajado con aplicaciones web, interfaces y lógica de programación, mientras
                  continúo ampliando mis conocimientos mediante proyectos prácticos.
                </p>
              </article>
              <article className="rounded-[1.5rem] bg-[#4937a1] p-6 text-white shadow-lg">
                <p className="eyebrow text-violet-300">Integración técnica</p>
                <h3 className="mt-3 text-2xl font-black">Microcontroladores</h3>
                <p className="mt-3 leading-7 text-slate-200">
                  Programación y experimentación con sistemas embebidos, conectando software con
                  dispositivos y conocimientos de electrónica.
                </p>
              </article>
            </div>
          </div>
        </section>

        {portfolioFeatures.extras ? (
          <section className="section-shell" id="recursos">
            <SectionHeading eyebrow="Extras" title="Recursos y experimentos">
              Materiales históricos del proyecto conservados en su propia sección para que sigan
              disponibles sin competir con el trabajo principal.
            </SectionHeading>

            <div className="max-w-md">
              <article className="rounded-[1.75rem] bg-[#101820] p-6 text-white shadow-xl">
                <p className="eyebrow text-violet-300">Experimento</p>
                <h3 className="mt-3 text-2xl font-black">Acertijo #3</h3>
                <img
                  className="mt-6 aspect-square w-full rounded-2xl object-cover"
                  src={withBasePath('/img/act3.jpeg')}
                  alt="Código QR del acertijo número 3"
                  width="512"
                  height="512"
                  loading="lazy"
                />
              </article>
            </div>
          </section>
        ) : null}

        <section className="border-y border-slate-900/10 bg-white/65" id="laboratorio">
          <div className="section-shell">
            <SectionHeading eyebrow="04 / Experimentos" title="Laboratorio">
              Escribe un mensaje y escúchalo en Morse, elige una mascota o explora la demo Web3.
            </SectionHeading>
            <PortfolioLab />
          </div>
        </section>
        <section className="bg-[#10132e] px-5 py-20 text-white sm:px-8 sm:py-24" id="contacto">
          <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow text-violet-300">05 / Contacto</p>
              <h2 className="mt-4 text-5xl font-black tracking-[-0.05em] text-balance sm:text-6xl">
                ¿Qué tienes en mente?
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200">
                Cuéntame qué quieres crear o mejorar. Puedes usar el formulario o escribirme
                directamente por correo.
              </p>
              <a
                className="mr-6 inline-block font-bold underline underline-offset-8"
                href={`mailto:${portfolioEmail}`}
              >
                Correo ↗
              </a>
              <a
                className="mt-8 inline-flex font-black text-white underline decoration-violet-300 decoration-2 underline-offset-8"
                href={portfolioGithub}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
