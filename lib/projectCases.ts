import projects from '@/data/projects.json';
import type { Project } from '@/types/project';

interface ProjectCase {
  slug: string;
  projectId: string;
  headline: string;
  question: string;
  contribution: string;
  decision: string;
  walkthrough: readonly string[];
}

const caseDetails: ProjectCase[] = [
  {
    slug: 'p3w',
    projectId: 'cad',
    headline: 'Diseña un cuarto eléctrico en 3D desde el navegador',
    question:
      '¿Cómo visualizar la distribución de gabinetes y canaletas en un cuarto eléctrico antes de montarlos?',
    contribution:
      'Construí una herramienta web para componer la escena, trabajar con distintas unidades y exportar el boceto.',
    decision:
      'La edición sucede en el navegador y la escena se exporta en formato glTF, de modo que el boceto se puede reutilizar fuera de la herramienta.',
    walkthrough: ['Añade un gabinete', 'Ajusta las medidas', 'Exporta la escena en glTF'],
  },
  {
    slug: 'sputnik',
    projectId: 'sputnik',
    headline: 'Explora una experiencia web inspirada en el espacio',
    question:
      '¿Cómo usar la navegación y el movimiento para dar ritmo a una experiencia visual en la web?',
    contribution:
      'Desarrollé la interfaz y experimenté con su composición, navegación y animaciones mediante HTML, CSS y JavaScript.',
    decision:
      'Usé las tecnologías nativas del navegador para explorar la composición y el movimiento dentro de una página interactiva.',
    walkthrough: [],
  },
  {
    slug: 'baka',
    projectId: 'baka',
    headline: 'Organiza y explora respaldos de iPhone',
    question:
      '¿Cómo reunir en una sola interfaz la creación de respaldos y el acceso a sus archivos?',
    contribution:
      'Desarrollé una aplicación de escritorio para crear, comprimir y explorar respaldos de un iPhone conectado.',
    decision:
      'La interfaz reúne el flujo de respaldo, la exploración y la exportación, para que el usuario pueda recuperar archivos desde la misma aplicación.',
    walkthrough: [],
  },
];

export const featuredProjects = caseDetails.flatMap((details) => {
  const project: Project | undefined = projects.find(
    (entry) => entry.id === details.projectId && entry.published,
  );
  return project ? [{ ...details, project }] : [];
});

export type FeaturedProject = (typeof featuredProjects)[number];
