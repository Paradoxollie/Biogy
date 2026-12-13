import { apiRequest } from './request';

// Une mise à jour reprend les historiques déjà en mémoire. Le serveur fournit
// toujours la liste des pseudos actifs, les groupes et les remises à jour.
export async function classSnapshot(token, previous, request = apiRequest) {
  const headers = { Authorization: 'Bearer ' + token };
  const full = () => request('/progress/class', { headers, cache: 'no-store' });
  if (!previous?.version || !previous.students) return full();
  const url = '/progress/class?since=' + previous.version;
  const { students } = previous;
  if (students.length > 2000 || students.some(s => !Number.isSafeInteger(s.revision))) {
    return request(url, { headers, cache: 'no-store' });
  }
  const known = new Map(students.map(student => [student._id, student]));
  const revisions = Object.fromEntries(students.map(s => [s._id, s.revision]));
  const fresh = await request(url, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ revisions }), cache: 'no-store' });
  if (fresh.unchanged) return fresh;
  const updated = [];
  for (const student of fresh.students) {
    if (!student.retained) {
      updated.push(student);
      continue;
    }
    const original = known.get(student._id);
    if (!original?.records || original.revision !== student.revision) return full();
    const row = { ...student, records: original.records };
    delete row.retained;
    updated.push(row);
  }
  return { ...fresh, students: updated };
}
