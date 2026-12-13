import { COURSE_REFERENCES } from './stlCurriculum';
import { courseIndex } from './courseIndex';

// Première page du module dans l’annexe officielle. Plusieurs leçons du site
// peuvent se rattacher au même module, sans en couvrir toutes les capacités.
const firstPages = {
  'premiere-biotech': { A: 5, B: 6, C: 7, D: 9, 1: 10, 2: 11, 3: 13, 4: 14, 5: 15, 6: 16, 7: 17, 8: 18 },
  'premiere-biobio': { '01': 5, '02': 9, A: 14, B: 17, C: 19, D: 20 },
  'terminale-bbb': {
    S1: 6, S2: 13, S3: 17, S4: 19,
    T1: 22, T2: 22, T3: 24, T4: 25, T5: 26, T6: 28, T7: 28, T8: 30, T9: 33, T10: 35,
    L1: 37, L2: 41, L3: 43, L4: 45,
  },
};

export function curriculumLink(lessonId) {
  const item = courseIndex.find(entry => entry.id === lessonId && entry.content);
  if (!item) return null;
  let refId = 'terminale-bbb';
  let code = item.code;
  if (item.levelId === 'premiere') {
    if (item.sectionId.startsWith('biochimie-biologie-')) {
      refId = 'premiere-biobio';
      const [part] = code.split('.');
      code = /^\d$/.test(part) ? '0' + part : part;
    } else {
      refId = 'premiere-biotech';
      code = item.moduleCode.toUpperCase();
    }
  }
  const page = firstPages[refId]?.[code];
  const ref = COURSE_REFERENCES.find(candidate => candidate.id === refId);
  if (!page || !ref) return null;
  return { refId, code, page, title: ref.title, url: ref.url + '#page=' + page };
}
