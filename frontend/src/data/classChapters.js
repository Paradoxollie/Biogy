import { courseIndex } from './courseIndex';
import { workshopIndex } from './workshopIndex';
import { percentageNumber } from './percentage';

const lessons = courseIndex.filter(c => c.content);
const workshopCourses = new Map(workshopIndex.map(atelier => [
  atelier.id, lessons.find(lesson => lesson.path === atelier.course.path)?.id,
]));

export function lessonId(row) {
  const id = row.key.split(':')[1];
  if (row.kind === 'notebook') return 'l1-projet';
  if (row.kind === 'workshop') return workshopCourses.get(id);
  if (['course', 'quiz', 'guide', 'critique', 'cards', 'self', 'figure', 'reading'].includes(row.kind)) return id;
  return null;
}

// Une seule passe sur les travaux de la sélection, sans recharger les cours.
// Un élève compte au plus une fois par chapitre, même avec plusieurs essais.
export function chapterSummaries(students, level = '') {
  const chapters = new Map(lessons.filter(c => !level || level === c.levelId).map(course => [
    course.id, {
      course, active: 0, read: 0, reviewed: 0, drafting: 0, written: 0, started: 0, completed: 0,
      correct: 0, total: 0, retry: 0, corrected: 0, latest: '',
    },
  ]));
  for (const { summary } of students) {
    const seen = new Set();
    for (const row of summary.rows) {
      const id = lessonId(row);
      const chapter = chapters.get(id);
      if (!chapter) continue;
      if (!seen.has(id)) {
        seen.add(id);
        chapter.active++;
      }
      if (row.updatedAt > chapter.latest) chapter.latest = row.updatedAt;
      if (row.kind === 'course') {
        chapter.read++;
        if (row.finished) chapter.reviewed++;
      }
      if (row.kind === 'guide' && row.marked?.length) {
        chapter.drafting++;
        if (row.finished) chapter.written++;
      }
      if (row.kind === 'quiz') {
        chapter.started++;
        if (row.grade) {
          chapter.completed++;
          chapter.correct += row.last;
          chapter.total += row.total;
          if (row.remaining.length) chapter.retry++;
          chapter.corrected += row.corrected?.length || 0;
        }
      }
    }
  }
  return [...chapters.values()].map(item => ({
    ...item, rate: item.total ? 100 * item.correct / item.total : null,
  }));
}

export function visibleChapters(rows, sortBy, includeUntouched) {
  const visible = rows.filter(row => includeUntouched || row.active);
  if (sortBy === 'catalog') return visible;
  if (sortBy === 'recent') return visible.sort((a, b) => b.latest.localeCompare(a.latest));
  if (sortBy === 'activity') return visible.sort((a, b) => b.active - a.active);
  if (sortBy === 'score') return visible.sort((a, b) =>
    (a.rate ?? 101) - (b.rate ?? 101) || b.completed - a.completed || b.active - a.active);
  return visible.sort((a, b) => b.retry - a.retry || b.active - a.active || b.completed - a.completed);
}

export function chapterExport(rows, count) {
  return [
    ['Niveau', 'Code', 'Chapitre', 'Élèves sélectionnés', 'Ont travaillé', 'Cours vus', 'Cours revus',
      'Activités guidées commencées', 'Activités guidées terminées', 'Quiz commencés', 'Quiz finis',
      'Réussite (%)', 'Élèves avec des erreurs à reprendre', 'Réponses corrigées en reprise', 'Dernier travail (UTC)'],
    ...rows.map(r => [r.course.levelTitle, r.course.code, r.course.title, count, r.active, r.read, r.reviewed,
      r.drafting, r.written, r.started, r.completed, percentageNumber(r.rate), r.retry, r.corrected, r.latest]),
  ];
}
