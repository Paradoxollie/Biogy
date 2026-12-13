import { catalog, recallAt } from '../../../backend/learning/progress.mjs';
import { questionTypes } from './questionTypes';

// Une question de chaque série avant d’en sélectionner une deuxième.
// Les questions encore jamais reprises passent devant les erreurs déjà revues.
// Ne pas interrompre un quiz en cours ou attribuer une note à ce court exercice.
export function practicePath(level, type) {
  const query = new URLSearchParams();
  if (level) query.set('niveau', level);
  if (Object.hasOwn(questionTypes, type)) query.set('type', type);
  return '/quiz/reprise' + (query.size ? '?' + query.toString() : '');
}

export function practicePlan(summary, level = '', type = '') {
  const typed = Object.hasOwn(questionTypes, type);
  const sources = summary.retry
    .filter(row => !row.pending && row.grade && ['quiz', 'revision'].includes(row.kind) &&
      row.remaining.length && row.history?.at(-1)?.id && (!level || row.level === level))
    .map(row => {
      const practiced = i => Number(row.practiced?.includes(i) || false);
      const indices = row.remaining.filter(i => !typed || catalog[row.key]?.types[i] === type)
        .sort((a, b) => practiced(a) - practiced(b));
      return { row, indices, priority: practiced(indices[0]) };
    })
    .filter(source => source.indices.length)
    .sort((a, b) => a.priority - b.priority || a.row.updatedAt.localeCompare(b.row.updatedAt));
  const queue = [];
  const count = sources.reduce((n, item) => n + item.indices.length, 0);
  for (let turn = 0; queue.length < Math.min(count, 5); turn++) {
    for (const { row, indices } of sources) {
      if (indices[turn] === undefined || queue.length === 5) continue;
      queue.push({ key: row.key, index: indices[turn], round: row.history.at(-1).id, level: row.level, title: row.title });
    }
  }
  return {
    count, topics: sources.length, queue,
    path: practicePath(level, type),
  };
}

export function changedQuestion(records, origin) {
  const row = records[origin.key];
  if (origin.recall !== undefined) {
    const entry = row?.recall?.[origin.index];
    return !entry || entry.passed || entry.tries !== origin.recall ||
      Boolean(row.pending) || row.history?.at(-1)?.id !== origin.round;
  }
  return !row || Boolean(row.pending) || row.history?.at(-1)?.id !== origin.round ||
    !row.missed?.includes(origin.index) || Boolean(row.corrected?.includes(origin.index));
}

// Chaque erreur corrigée suit son propre calendrier. Une autre question du
// même chapitre peut donc arriver à échéance à un autre moment.
export function recallPlan(summary, level = '', now = Date.now()) {
  const due = [];
  let next = Infinity;
  for (const { key, title, kind, pending, history, recall, level: source } of summary.rows) {
    if (!recall || pending || !['quiz', 'revision'].includes(kind) || (level && level !== source)) continue;
    const round = history?.at(-1)?.id;
    if (!round) continue;
    for (const [i, entry] of Object.entries(recall)) {
      if (entry.passed) continue;
      const date = recallAt(entry);
      if (now >= date) due.push({ key, title, level: source, index: Number(i), round, recall: entry.tries, date });
      else if (date < next) next = date;
    }
  }
  due.sort((a, b) => a.date - b.date || a.index - b.index);
  return {
    count: due.length, queue: due.slice(0, 5), next: Number.isFinite(next) ? new Date(next).toISOString() : null,
    path: '/quiz/memoire' + (level ? '?niveau=' + level : ''),
  };
}

export function recallCounts(rows) {
  const results = rows.flatMap(row => Object.values(row.recall || {}));
  const tried = results.filter(entry => entry.tries > 0);
  const passed = tried.filter(entry => entry.passed).length;
  return { tried: tried.length, passed, waiting: results.length - tried.length, retry: tried.length - passed };
}
