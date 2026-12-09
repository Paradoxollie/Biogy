// Le sommaire n'importe que les identifiants. Le texte arrive à l'ouverture du cours.
const files = import.meta.glob(['./premiere/lessons/*.js', './terminale/lessons/*.js']);
const lessons = new Map(Object.entries(files).map(([path, load]) => {
  const [, level, , filename] = path.split('/');
  return [filename.slice(0, -3), { level, load }];
}));
const cache = new Map();

export const hasLesson = (id) => lessons.has(id);

export function loadLesson(id) {
  if (!lessons.has(id)) return Promise.resolve(null);
  if (!cache.has(id)) {
    cache.set(id, lessons.get(id).load().then((module) => module.default).catch((error) => {
      cache.delete(id);
      throw error;
    }));
  }
  return cache.get(id);
}

export async function loadAllLessons(level) {
  const ids = [...lessons].filter(([, entry]) => !level || entry.level === level).map(([id]) => id);
  return Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await loadLesson(id)])));
}
