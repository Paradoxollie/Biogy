import { afterEach, beforeEach, it, expect, vi } from 'vitest';
import { forgetOnDevice, resetKey } from './sharedDevice';
const student = { _id: 'ana', token: 'abc' };
const progress = 'biogy:progress:v1:ana';
const tabKey = 'biogy:lab:tp5:reprise';
const guest = ['biogy:progress:v1:guest', 'biogy:study:guest', 'biogy:reponse:lesson:1', 'biogy:invite:lab:x:last-submission', 'biogy:carnet-projet:libre:v1', 'biogy:autoeval:x'];
const personal = [progress, 'biogy:study:ana', 'biogy:eleve:ana:lab:tp5:draft', 'biogy:eleve:ana:biogy:reponse:x'];
const unrelated = ['biogy:eleve:anabel:biogy:reponse:x', 'biogy:progress:v1:anabel', 'biogy:study:anabel', 'biogy:theme', 'app:key'];
guest.push('biogy:formules:v1', 'biogy:bac:synthese:bleu');
personal.push('biogy:eleve:ana:biogy:formules:v1', 'biogy:eleve:ana:biogy:bac:synthese:bleu');
unrelated.push('biogy:eleve:anabel:biogy:formules:v1');
function storage() {
  const values = new Map();
  return {
    get length() { return values.size; }, key: i => [...values.keys()][i],
    setItem: (key, value) => values.set(key, value), getItem: key => values.get(key) ?? null,
    removeItem: key => values.delete(key),
  };
}
beforeEach(() => {
  vi.stubGlobal('localStorage', storage());
  vi.stubGlobal('sessionStorage', storage());
  for (const key of [...guest, ...personal, ...unrelated]) localStorage.setItem(key, 'test');
  sessionStorage.setItem(tabKey, JSON.stringify({ ticket: 'xyz' }));
});
afterEach(() => vi.unstubAllGlobals());
it('preserves a pending private card before leaving a shared device', () => {
  localStorage.setItem('userInfo', JSON.stringify(student));
  localStorage.setItem('biogy:eleve:ana:biogy:formules:v1:envoi:pente', '{}');
  expect(forgetOnDevice(student)).toContain('Mes formules');
  expect(localStorage.getItem('userInfo')).toBeTruthy();
});
it('efface uniquement le mode visiteur et le transfert de TP dans cet onglet', () => {
  expect(forgetOnDevice(null)).toBe('');
  for (const key of guest) expect(localStorage.getItem(key)).toBeNull();
  for (const key of [...personal, ...unrelated]) expect(localStorage.getItem(key)).toBe('test');
  expect(sessionStorage.getItem(tabKey)).toBeNull();
  expect(localStorage.getItem(resetKey(null))).toBeTruthy();
});
it('déconnecte le bon compte, sans toucher aux autres élèves ni aux données de visiteur', () => {
  localStorage.setItem('userInfo', JSON.stringify(student));
  localStorage.setItem('biogy:lab:x:draft', JSON.stringify({ ownerId: 'ana' }));
  localStorage.setItem('biogy:lab:y:draft', JSON.stringify({ ownerId: 'anabel' }));
  expect(forgetOnDevice(student)).toBe('');
  for (const key of [...personal, 'userInfo', 'biogy:lab:x:draft']) expect(localStorage.getItem(key)).toBeNull();
  for (const key of [...guest, ...unrelated]) expect(localStorage.getItem(key)).toBe('test');
  expect(localStorage.getItem('biogy:lab:y:draft')).toBeTruthy();
  expect(sessionStorage.getItem(tabKey)).toBeTruthy();
  expect(localStorage.getItem(resetKey(student))).toBeTruthy();
});
it('refuse si une réponse attend ou si le compte a changé', () => {
  localStorage.setItem('userInfo', JSON.stringify(student));
  expect(forgetOnDevice(null)).toMatch(/session/);
  expect(forgetOnDevice({ ...student, token: 'other' })).toMatch(/session/);
  localStorage.setItem(progress + ':queue:new', '{}');
  expect(forgetOnDevice(student)).toMatch(/attendent/);
  for (const key of personal) expect(localStorage.getItem(key)).toBe('test');
  expect(localStorage.getItem('userInfo')).toBeTruthy();
  expect(localStorage.getItem(resetKey(student))).toBeNull();
});
it('signale un stockage inaccessible', () => {
  vi.stubGlobal('localStorage', { get length() { throw new Error('blocked'); } });
  expect(forgetOnDevice(null)).toMatch(/bloque/);
});
