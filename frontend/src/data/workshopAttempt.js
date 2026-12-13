import { isCorrectWorkshopAnswer } from './workshops';

function savedEntry(item, question) {
  const value = typeof item?.value === 'string' ? item.value : '';
  const status = item?.status;
  if (status === 'correct' && isCorrectWorkshopAnswer(question, value)) return { value, status };
  if (status === 'reviewed' || status === 'retry') return { value, status };
  return { value, status: 'new' };
}

// Le bilan ne contient pas les saisies. Les réponses validées peuvent être
// reconstituées, les essais locaux restent sur le poste où ils ont été saisis.
export function workshopAttempt(workshop, saved, record, createId) {
  const { pending, history, missed } = record || {};
  const latest = history?.at(-1)?.id;
  const restarted = latest && saved?.after === latest && saved.id !== latest;
  const completed = !pending && latest && !restarted;
  const id = pending?.id || (completed && latest) || saved?.id || createId();
  const local = !saved?.id || saved.id === id;
  const entries = workshop.questions.map((question, i) => {
    const input = savedEntry(local ? saved?.entries?.[i] : undefined, question);
    if (completed || i < pending?.count) {
      const reviewed = completed ? missed.includes(i) : pending.answers[i] === null;
      if (reviewed) return { value: input.status === 'reviewed' ? input.value : '', status: 'reviewed' };
      return { value: input.status === 'correct' ? input.value : String(question.answer), status: 'correct' };
    }
    return input;
  });
  const firstOpen = entries.findIndex(item => !['correct', 'reviewed'].includes(item.status));
  return { entries, index: firstOpen < 0 ? entries.length : firstOpen, id, after: restarted ? latest : undefined };
}
