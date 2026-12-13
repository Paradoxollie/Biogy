import { expect, test } from 'vitest';
import { seriesUpdate } from './sessionUpdate';

const local = { attempt: 'open', answers: [1, 2], mistakes: [] };
const previous = { total: 3, history: [{ id: 'old' }], last: 2, missed: [0] };
const partial = { ...previous, pending: { id: 'open', answers: [1, 2], count: 2 } };
const grade = { total: 3, history: [{ id: 'open' }], last: 2, missed: [1], wrongOptions: { 1: 2 } };

test('a resumed exercise accepts its prefix but detects a conflicting answer, tab or device', () => {
  expect(seriesUpdate(null, local)).toBe('');
  expect(seriesUpdate(partial, local)).toBe('');
  expect(seriesUpdate(partial, { ...local, answers: [1] })).toBe('pending');
  expect(seriesUpdate(partial, { ...local, answers: [1, 0] })).toBe('pending');
  expect(seriesUpdate(partial, { ...local, attempt: 'else' })).toBe('pending');
  expect(seriesUpdate(previous, { ...local, round: 'old', answers: [] })).toBe('');
});

test('a remote finish cannot be mistaken for the current series', () => {
  expect(seriesUpdate(grade, local)).toBe('finished');
  expect(seriesUpdate(grade, { ...local, answers: [1, 2, 0], mistakes: [1] })).toBe('');
  expect(seriesUpdate(grade, { ...local, answers: [1, 3, 0], mistakes: [1] })).toBe('finished');
  expect(seriesUpdate(grade, { ...local, attempt: 'previous', round: 'previous' })).toBe('finished');
});

test('during a retry only remote changes to remaining questions interrupt the exercise', () => {
  const practice = { ...local, attempt: 'retry', practice: true, round: 'open', indices: [1], answers: [] };
  const reviewed = { ...grade, corrected: [1] };
  expect(seriesUpdate(grade, practice)).toBe('');
  expect(seriesUpdate(reviewed, practice)).toBe('corrected');
  expect(seriesUpdate(reviewed, { ...practice, answers: [1] })).toBe('');
  expect(seriesUpdate(previous, practice)).toBe('finished');
  expect(seriesUpdate(partial, practice)).toBe('pending');
});
