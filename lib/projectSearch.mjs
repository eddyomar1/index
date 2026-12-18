export function normalizeSearch(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim();
}

export function filterProjects(projects, search, activeType = '') {
  const searchTerms = normalizeSearch(search).split(/\s+/).filter(Boolean);

  return projects.filter((project) => {
    if (activeType && activeType !== project.project_type) return false;

    const searchableText = normalizeSearch(
      [project.title, project.project_type, project.description].join(' '),
    );
    return searchTerms.every((term) => searchableText.includes(term));
  });
}
