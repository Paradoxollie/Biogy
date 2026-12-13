import { classWorkbook } from './classWorkbook';

self.onmessage = ({ data: { tables, meta } }) => {
  try {
    self.postMessage({ file: classWorkbook(tables, meta) });
  } catch (error) {
    self.postMessage({ error: error.message || 'Impossible de préparer le classeur.' });
  }
};
