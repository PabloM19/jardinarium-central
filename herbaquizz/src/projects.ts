import {initialConfig, parseConfig, id, type Config} from './model.ts';

export const projectsKey = 'herbaquiz-projects-v1';
export const defaultTestId = 'planta-perfecta';
export type Project = {
  id: string;
  createdAt: string;
  updatedAt: string;
  config: Config;
  published: Config | null;
  publishedAt: string | null;
};
export function createProject(config?: Config): Project {
  const now = new Date().toISOString();
  if (config) return {id: id(), createdAt: now, updatedAt: now, config, published: null, publishedAt: null};
  const base = initialConfig();
  return {
    id: id(), createdAt: now, updatedAt: now, published: null, publishedAt: null,
    config: {...base, project: 'Mi nuevo test', brand: 'Tu marca', selected: [], questions: []},
  };
}
export function publishedDemo(): Project {
  const now = new Date().toISOString();
  const config = initialConfig();
  return {id: defaultTestId, createdAt: now, updatedAt: now, config, published: structuredClone(config), publishedAt: now};
}
function isSeededDemo(project: Project): boolean {
  const config = project.published ?? project.config;
  return config.project === 'Encuentra tu planta perfecta' && config.questions.map(question => question.criterion).join(',') === 'location,light,watering,flowering';
}
export function findProject(projects: Project[], projectId: string): Project | undefined {
  const direct = projects.find(project => project.id === projectId);
  if (direct || projectId !== defaultTestId) return direct;
  return projects.find(isSeededDemo);
}
export function publishSnapshot(project: Project, config: Config = project.config): Project {
  const now = new Date().toISOString();
  return {...project, config, published: structuredClone(config), publishedAt: now, updatedAt: now};
}
export function retractSnapshot(project: Project): Project {
  return {...project, published: null, publishedAt: null, updatedAt: new Date().toISOString()};
}
function readPublished(value: unknown): {published: Config | null; publishedAt: string | null} {
  try {
    if (!value || typeof value !== 'object' || !('published' in value) || value.published == null) return {published: null, publishedAt: null};
    const published = parseConfig(value.published);
    const publishedAt = 'publishedAt' in value && typeof value.publishedAt === 'string' && Number.isFinite(Date.parse(value.publishedAt)) ? value.publishedAt : null;
    return {published, publishedAt};
  } catch {
    return {published: null, publishedAt: null};
  }
}
export function readProjects(storage: Pick<Storage, 'getItem'>): Project[] {
  try {
    const saved = storage.getItem(projectsKey);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error('Formato de proyectos incorrecto.');
      const seen = new Set<string>();
      return parsed.map(entry => {
        if (!entry || typeof entry !== 'object' || !('id' in entry) || typeof entry.id !== 'string' || seen.has(entry.id) || !('createdAt' in entry) || typeof entry.createdAt !== 'string' || !Number.isFinite(Date.parse(entry.createdAt)) || !('updatedAt' in entry) || typeof entry.updatedAt !== 'string' || !Number.isFinite(Date.parse(entry.updatedAt))) throw new Error('Proyecto incorrecto.');
        seen.add(entry.id);
        const release = readPublished(entry);
        return {id: entry.id, createdAt: entry.createdAt, updatedAt: entry.updatedAt, config: parseConfig('config' in entry ? entry.config : undefined), ...release};
      });
    }
    const previous = storage.getItem('herbaquiz-studio-v1');
    if (previous) return [createProject(parseConfig(JSON.parse(previous)))];
    return [publishedDemo()];
  } catch {
    return [publishedDemo()];
  }
}
export function duplicateProject(project: Project): Project {
  return createProject({...structuredClone(project.config), project: project.config.project + ' · copia'});
}
