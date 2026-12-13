// Heures locales du poste de l’enseignant. Les bornes des journées suivent
// le calendrier local, y compris les jours de passage à l’heure d’été ou d’hiver.
export function recentStart(mode, time, custom = '') {
  const end = new Date(time);
  if (!Number.isFinite(end.getTime())) return null;
  if (mode === 'hour') return end.getTime() - 3_600_000;
  if (mode === 'custom') {
    const start = Date.parse(custom);
    return Number.isFinite(start) && start <= end.getTime() ? start : null;
  }
  end.setHours(0, 0, 0, 0);
  if (mode === 'week') end.setDate(end.getDate() - ((end.getDay() + 6) % 7));
  return end.getTime();
}

export function localMinute(time) {
  const d = new Date(time);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// Seul le dernier passage est daté pour chaque activité, à l’exception des
// dix derniers essais complets. Ne pas attribuer une ancienne note à une reprise.
export function recentWork(students, start, stamp) {
  const end = Date.parse(stamp);
  const inside = time => {
    const when = Date.parse(time);
    return when >= start && when <= end;
  };
  const working = [];
  const quiet = [];
  let resources = 0;
  let completed = 0;
  for (const { _id, group, username, summary } of students) {
    const rows = summary.rows.filter(row => inside(row.updatedAt)).map(row => {
      const isQuiz = row.kind === 'quiz' || row.kind === 'revision';
      const attempts = isQuiz ? (row.history || []).filter(entry => inside(entry.at)) : [];
      if (attempts.length) completed++;
      return { ...row, attemptsHere: attempts.length, scoreHere: attempts.at(-1)?.score };
    });
    resources += rows.length;
    const student = { _id, group, username, rows, latest: rows[0]?.updatedAt };
    (rows.length ? working : quiet).push(student);
  }
  working.sort((a, b) => b.latest.localeCompare(a.latest));
  quiet.sort((a, b) => a.username.localeCompare(b.username, 'fr', { numeric: true }));
  return { working, quiet, resources, completed };
}

export function recentExport(students, start, stamp) {
  const table = [['Depuis (UTC)', 'Mise à jour (UTC)', 'Pseudo', 'Groupe', 'Dernière activité (UTC)', 'Type', 'Titre',
    'État actuel', 'Dernier quiz terminé dans la période', 'Sur']];
  for (const { username, group, rows } of students) {
    const info = [new Date(start).toISOString(), stamp, username, group];
    if (!rows.length) table.push([...info, '', 'Aucun enregistrement']);
    for (const row of rows) {
      table.push([...info, row.updatedAt, row.label, row.title, row.detail, row.scoreHere, row.attemptsHere ? row.total : null]);
    }
  }
  return table;
}
