import { expect, it } from 'vitest';
import catalog from '../../../backend/learning/catalog.json';
import { makeProgressCatalog } from './makeProgressCatalog';

it('keeps the marking scheme in sync with all courses (npm run catalog --prefix frontend)', async () => {
  expect(catalog).toEqual(await makeProgressCatalog());
}, 30000); // Imports de tous les chapitres, y compris leurs illustrations.
