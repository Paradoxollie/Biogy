const alphabet = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' });
export const rosterOrders = [
  ['recent', 'Plus récents'], ['inactive', 'Sans activité d’abord'], ['retry', 'Le plus à revoir'],
  ['name', 'Par pseudo'], ['low', 'Réussite croissante'], ['high', 'Réussite décroissante'],
  ['quizzes', 'Le plus de quiz finis'], ['lessons', 'Le plus de cours vus'], ['tasks', 'Le plus d’activités finies'],
  ['group', 'Par groupe'],
];

export function orderClass(students, order) {
  function compare(a, b) {
    const x = a.summary;
    const y = b.summary;
    switch (order) {
      case 'recent': return (y.latest?.updatedAt || '').localeCompare(x.latest?.updatedAt || '');
      case 'inactive': return x.rows.length - y.rows.length;
      case 'retry': return y.retry.length - x.retry.length;
      case 'quizzes': return y.quizzes - x.quizzes;
      case 'lessons': return y.courses - x.courses;
      case 'tasks': return y.done - x.done;
      case 'group': return alphabet.compare(a.group || '', b.group || '');
      case 'high':
      case 'low': {
        // Une absence de résultat reste en fin de liste. Comparer les
        // fractions avant d’arrondir pour l’affichage.
        if (!x.possible || !y.possible) return Number(!x.possible) - Number(!y.possible);
        const difference = x.correct * y.possible - y.correct * x.possible;
        return order === 'low' ? difference : -difference;
      }
      default: return 0;
    }
  }
  return [...students].sort((a, b) => compare(a, b) || alphabet.compare(a.username, b.username));
}

export const pageSize = 40;
export function classPage(list, offset) {
  const count = Math.max(1, Math.ceil(list.length / pageSize));
  const page = Math.max(0, Math.min(offset, count - 1));
  const start = page * pageSize;
  const end = Math.min(start + pageSize, list.length);
  return { page, count, start, end, rows: list.slice(start, end) };
}
