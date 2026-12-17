import Link from 'next/link';
import { withBasePath } from '@/lib/basePath';
import type { FeaturedProject } from '@/lib/projectCases';

export default function FeaturedProjects({ projects }: { projects: FeaturedProject[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {projects.map(({ slug, project, headline }) => (
        <article className="featured-card" key={slug}>
          <Link href={`/proyectos/${slug}/`} className="featured-card-link">
            {project.image_path ? (
              <img
                className="featured-card-image"
                src={withBasePath(project.image_path)}
                alt=""
                width={1366}
                height={768}
                loading="lazy"
                decoding="async"
              />
            ) : null}
            <div className="featured-card-copy">
              <p className="eyebrow">{project.project_type}</p>
              <h3>{project.title}</h3>
              <p>{headline}.</p>
              <span className="featured-card-action">
                Ver proyecto <span aria-hidden="true">→</span>
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
