import { writeFile } from 'node:fs/promises';
import { readLessonData } from './read-lessons.mjs';

await readLessonData(async load => {
  const { makeProgressCatalog } = await load('makeProgressCatalog');
  const catalog = await makeProgressCatalog();
  const json = Object.entries(catalog).map(([key, spec]) => `  "${key}": ${JSON.stringify(spec)}`).join(',\n');
  await writeFile(new URL('../../backend/learning/catalog.json', import.meta.url), '{\n' + json + '\n}\n');
  console.log(`${Object.keys(catalog).length} activités synchronisées.`);
});
