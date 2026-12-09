import { afterEach, it, expect, vi } from 'vitest';
import { readStorage, studentStorageKey, writeStorage } from './storage';
afterEach(() => vi.unstubAllGlobals());
it('keeps reading usable when browser storage is blocked or full', () => {
  vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('quota'); }, removeItem() { throw new Error('blocked'); } });
  expect(readStorage('userInfo')).toBe(null);
  expect(readStorage('study', [])).toEqual([]);
  expect(writeStorage('study', {})).toBe(false);
  expect(writeStorage('userInfo', null)).toBe(false);
});
it('ignores corrupt stored JSON', () => {
  vi.stubGlobal('localStorage', { getItem: () => '{invalid' });
  expect(readStorage('userInfo')).toBe(null);
});
it('keeps existing guest work separate from each account on the same device', () => {
  const saved = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key) => saved.get(key),
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  });
  const key = 'biogy:bac:lactose:enzyme';
  writeStorage(key, 'ancien brouillon');
  const alice = studentStorageKey({ _id: 'alice' }, key);
  const leo = studentStorageKey({ _id: 'leo' }, key);
  expect(readStorage(alice)).toBeNull();
  writeStorage(alice, 'copie A');
  writeStorage(leo, 'copie B');
  expect(readStorage(alice)).toBe('copie A');
  expect(readStorage(leo)).toBe('copie B');
  expect(readStorage(studentStorageKey(null, key))).toBe('ancien brouillon');
  const unresolved = studentStorageKey({ token: 'session' }, key);
  expect(writeStorage(unresolved, 'en attente')).toBe(false);
  expect(readStorage(unresolved)).toBeNull();
  expect(saved.size).toBe(3);
});
