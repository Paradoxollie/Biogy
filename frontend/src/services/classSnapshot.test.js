import { describe, expect, it, vi } from 'vitest';
import { classSnapshot } from './classSnapshot';

const prv = { version: 'v1', students: [
  { _id: 'a', revision: 1, username: 'Azur', records: { one: 5 } },
  { _id: 'b', revision: 2, records: { two: 8 } },
  { _id: 'c', revision: 0, records: {} },
] };

describe('Actualisation du tableau de bord', () => {
  it('conserve les bilans inchangés, applique les nouveaux pseudos et retire ceux qui ont quitté la liste', async () => {
    const fetch = vi.fn(async () => ({ version: 'v2', students: [
      { _id: 'a', revision: 1, username: 'Vert', group: 'STL', submissions: [{ version: 3 }], retained: true },
      { _id: 'b', revision: 4, records: { two: 9 } },
      { _id: 'd', revision: 0, records: {} },
    ] }));
    const data = await classSnapshot('token', prv, fetch);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('/progress/class?since=v1');
    expect(JSON.parse(options.body)).toEqual({ revisions: { a: 1, b: 2, c: 0 } });
    expect(data.students.map(s => s._id)).toEqual(['a','b','d']);
    expect(data.students[0].records).toBe(prv.students[0].records);
    expect(data.students[0]).toMatchObject({ username:'Vert', group:'STL', submissions: [{ version:3 }] });
    expect(data.students[1].records.two).toBe(9);
    expect(prv.students[0].username).toBe('Azur');
  });
  it('reprend une liste complète si la version locale est incohérente', async () => {
    const fetch = vi.fn().mockResolvedValueOnce({ students: [{ _id:'a', revision:9, retained:true }] }).mockResolvedValueOnce(prv);
    expect(await classSnapshot('token', prv, fetch)).toBe(prv);
    expect(fetch.mock.calls[1][0]).toBe('/progress/class');
  });
  it('reste compatible avec un serveur qui ne fournit pas de révision par élève', async () => {
    const fetch = vi.fn(async () => ({ unchanged:true }));
    await classSnapshot('token', { version:'v1', students:[{ _id:'a' }] }, fetch);
    expect(fetch.mock.calls[0][1].body).toBeUndefined();
  });
});
