import assert from 'node:assert/strict';
import test from 'node:test';
import { filterProjects, normalizeSearch } from '../lib/projectSearch.mjs';

const projects = [
  {
    id: 'p3w',
    title: 'P3W — Bocetos 3D',
    project_type: 'Diseño 3D',
    description: 'Diseña un cuarto eléctrico en 3D.',
  },
  {
    id: 'sputnik',
    title: 'Sputnik',
    project_type: 'Web interactiva',
    description: 'Explora una experiencia inspirada en el espacio.',
  },
  {
    id: 'baka',
    title: 'BAKA',
    project_type: 'Aplicación de escritorio',
    description: 'Organiza y explora respaldos de iPhone.',
  },
];

test('normaliza tildes y mayúsculas para la búsqueda', () => {
  assert.equal(normalizeSearch('DISEÑO ELÉCTRICO'), 'diseno electrico');
});

test('combina palabras y encuentra proyectos aunque falten tildes', () => {
  assert.deepEqual(
    filterProjects(projects, 'diseno 3d').map(({ id }) => id),
    ['p3w'],
  );
});

test('combina la búsqueda con el filtro de tipo', () => {
  assert.deepEqual(
    filterProjects(projects, '3d diseno', 'Diseño 3D').map(({ id }) => id),
    ['p3w'],
  );
  assert.deepEqual(filterProjects(projects, '3d diseno', 'Web interactiva'), []);
});

test('una búsqueda vacía conserva todos los resultados del tipo elegido', () => {
  assert.deepEqual(
    filterProjects(projects, '   ', 'Web interactiva').map(({ id }) => id),
    ['sputnik'],
  );
  assert.equal(filterProjects(projects, '  ').length, projects.length);
});
