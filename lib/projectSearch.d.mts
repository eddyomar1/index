export interface SearchableProject {
  title: string;
  project_type: string;
  description: string;
}

export declare function normalizeSearch(value: string): string;

export declare function filterProjects<T extends SearchableProject>(
  projects: readonly T[],
  search: string,
  activeType?: string,
): T[];
