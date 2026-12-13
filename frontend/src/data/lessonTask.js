import { catalog } from '../../../backend/learning/progress.mjs';
import { writingSteps, writingStepsFor } from '../../../backend/learning/writingTask.mjs';

// Le lien ouvert par la prof donne la sélection initiale. Un repère absent
// ou hors du chapitre ne doit jamais se transformer en numéro inventé.
function anchor(hash, name, maximum) {
  const match = new RegExp('^#' + name + '-([1-9][0-9]*)$').exec(hash);
  return match && Number(match[1]) <= maximum ? Number(match[1]) : undefined;
}

export function lessonTask(id, tab, hash = '') {
  const writing = writingStepsFor(id);
  if (writing) return { steps: tab === 'exam' ? writing : writingSteps };
  const parts = catalog['course:' + id]?.total;
  if (!parts) return null;
  if (tab === 'quiz' || hash === '#qcm') return { steps: ['quiz', 'retry'] };
  if (tab === 'bilan') return { steps: ['cards'] };
  if (tab === 'guide') {
    const spec = catalog['guide:' + id];
    const question = anchor(hash, 'question', spec.total);
    let activity = anchor(hash, 'activite', spec.sizes.length);
    if (question) {
      let end = 0;
      activity = spec.sizes.findIndex(size => { end += size; return end >= question; }) + 1;
    }
    return { steps: ['guide'], activity };
  }
  if (hash === '#figure-interactive' && catalog['figure:' + id]) return { steps: ['figure'] };
  if (hash === '#fiche-lecture' && catalog['reading:' + id]) return { steps: ['reading'] };
  if (hash === '#copie-commentee') return { steps: ['critique'] };
  return { steps: ['course'], part: anchor(hash, 'partie', parts) };
}
