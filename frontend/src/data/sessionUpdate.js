// Le serveur conserve la première version validée de chaque réponse. Quand
// deux fenêtres ont la même série ouverte, une page en retard doit proposer
// son point de reprise avant de laisser croire à un nouvel enregistrement.
export function seriesUpdate(record, { attempt, answers, round, practice, indices, mistakes }) {
  if (!record) return '';
  const latest = record.history?.at(-1)?.id;
  const { pending } = record;
  if (pending && (practice || pending.id !== attempt ||
    pending.count > answers.length || pending.answers.some((answer, i) => answer !== answers[i]))) {
    return 'pending';
  }
  if (pending) return '';
  if (practice) {
    if (latest && latest !== round) return 'finished';
    if (indices.some((index, i) => i >= answers.length && record.corrected?.includes(index))) return 'corrected';
    return '';
  }
  if (!latest || (latest === round && latest !== attempt)) return '';
  if (latest !== attempt || answers.length < record.total) return 'finished';
  if (mistakes.length !== record.missed.length ||
    mistakes.some(i => !record.missed.includes(i) || (record.wrongOptions?.[i] != null && record.wrongOptions[i] !== answers[i]))) {
    return 'finished';
  }
  return '';
}
