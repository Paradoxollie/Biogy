import { afterEach, beforeEach, it, expect, vi } from 'vitest';
import { bookSnapshot, createFormulaBook } from './formulaBook';
import { formulas } from '../data/formulas';

const user = { _id: 'eleve1', token: 'test' };
const key = 'biogy:eleve:eleve1:biogy:formules:v1';
const palm = 'perso-' + 'b'.repeat(32);
const content = formulas[0].content;
const local = { content: { ...content, title: 'Une précision' } };
let data;
function cache() {
  const values = new Map();
  return { get length() { return values.size; }, key: i => [...values.keys()][i],
    setItem: (key, value) => values.set(key, value), getItem: key => values.get(key) ?? null,
    removeItem: key => values.delete(key) };
}
beforeEach(() => {
  vi.stubGlobal('localStorage', cache());
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', new EventTarget());
  vi.stubGlobal('navigator', { onLine: true });
  data = { cards: {}, revision: 0 };
});
afterEach(() => { vi.unstubAllGlobals(); });
async function api(path, { headers, method, body }) {
  expect(headers.Authorization).toBe('Bearer test');
  expect(path).toMatch(/^\/progress\/me\/formulas/);
  if (method === 'PUT') {
    const id = path.split('/').pop();
    const { card, base } = JSON.parse(body);
    expect(base).toBe(data.cards[id]?.version || 0);
    data.revision++;
    if (card) data.cards[id] = { card, version: data.revision };
    else delete data.cards[id];
  }
  return structuredClone(data);
}
const settle = async book => vi.waitFor(() => {
  expect(book.getSnapshot().status).toBe('synced');
  expect(book.getSnapshot().pending).toBe(0);
}, { interval: 5 });

it('restores a visitor notebook separately from the account', () => {
  const request = vi.fn();
  const guest = createFormulaBook(null, request);
  const end = guest.start();
  guest.save(palm, local);
  expect(createFormulaBook().getSnapshot().cards[palm].content.title).toBe('Une précision');
  expect(createFormulaBook(user).getSnapshot().cards).toEqual({});
  expect(request).not.toHaveBeenCalled();
  guest.save(palm, null);
  expect(createFormulaBook().getSnapshot().cards).toEqual({});
  end();
});
it('stores local changes, retries after reconnection and isolates the next pupil', async () => {
  navigator.onLine = false;
  const book = createFormulaBook(user, api);
  const end = book.start();
  book.save(palm, local);
  expect(book.getSnapshot()).toMatchObject({ status: 'offline', pending: 1 });
  end();
  expect(createFormulaBook({ ...user, _id: 'eleve2' }).getSnapshot().cards).toEqual({});
  expect(createFormulaBook(null).getSnapshot().cards).toEqual({});
  const same = createFormulaBook(user, api);
  const stop = same.start();
  expect(same.getSnapshot().cards[palm].content.title).toBe('Une précision');
  navigator.onLine = true;
  window.dispatchEvent(new Event('online'));
  await settle(same);
  expect(JSON.parse(localStorage.getItem(key)).cards[palm].card.content.title).toBe('Une précision');
  expect(data.cards[palm].card.content.title).toBe('Une précision');
  expect(localStorage.length).toBe(1);
  stop();
});
it('keeps the most recent local edit made while a write is in flight', async () => {
  let resume;
  const book = createFormulaBook(user, async (path, req) => {
    if (req.method && !resume) await new Promise(done => { resume = done; });
    return api(path, req);
  });
  const stop = book.start();
  await settle(book);
  book.save(palm, local);
  await vi.waitFor(() => expect(resume).toBeDefined(), { interval: 5 });
  book.save(palm, { content });
  resume();
  await settle(book);
  expect(data.cards[palm].card.content.title).toBe(content.title);
  expect(data.revision).toBe(2);
  stop();
});
it('asks which version to keep on another device instead of overwriting notes', async () => {
  const book = createFormulaBook(user, api);
  const stop = book.start();
  await settle(book);
  data = { revision: 2, cards: { [palm]: { version: 2, card: { content } } } };
  book.save(palm, local);
  await vi.waitFor(() => expect(book.getSnapshot().conflicts).toHaveLength(1), { interval: 5 });
  expect(data.revision).toBe(2);
  book.resolve(palm, true);
  await settle(book);
  expect(data.cards[palm].card.content.title).toBe('Une précision');
  data = { revision: 4, cards: {} };
  book.save(palm, { content });
  await vi.waitFor(() => expect(book.getSnapshot().conflicts).toHaveLength(1), { interval: 5 });
  book.resolve(palm, false);
  await settle(book);
  expect(book.getSnapshot().cards).toEqual({});
  stop();
});
it('a shared computer reset discards late network replies and blocks further writes', async () => {
  let finish;
  const book = createFormulaBook(user, async () => new Promise(resolve => { finish = resolve; }));
  const stop = book.start();
  localStorage.setItem('biogy:poste:compte', '"erased"');
  finish({ revision: 1, cards: { [palm]: { card: local, version: 1 } } });
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(book.getSnapshot().cards).toEqual({});
  expect(localStorage.getItem(key)).toBeNull();
  expect(() => book.save(palm, local)).toThrow(/session/);
  stop();
});
it('keeps warning about an unsaved change if the read cache fits but the queue cannot be persisted', async () => {
  const put = localStorage.setItem;
  localStorage.setItem = (key, value) => {
    if (key.includes(':envoi:')) throw new Error('QuotaExceededError');
    put(key, value);
  };
  const book = createFormulaBook(user, (path, req) => {
    if (req.method === 'PUT') throw new Error('Offline');
    return api(path, req);
  });
  const stop = book.start();
  await settle(book);
  book.save(palm, local);
  await vi.waitFor(() => expect(book.getSnapshot().status).toBe('offline'), { interval: 5 });
  expect(book.getSnapshot()).toMatchObject({ saved: false, pending: 1 });
  stop();
});
it('invalidates malformed records individually', () => {
  const cards = bookSnapshot({ revision: 2, cards: { x: 7, 'pente': { card: {}, version: 9 },
    'portion': { card: { rating: 'known' }, version: 1 }, [palm]: { card: {}, version: 1 } } }).cards;
  expect(Object.keys(cards)).toEqual(['portion']);
});
