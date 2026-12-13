import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkApiRevision } from './api-revision.mjs';

const current = 'a'.repeat(40);
const previous = 'b'.repeat(40);
const tree = 'c'.repeat(40);
const unexpected = () => assert.fail('Unexpected Git call');

test('uses the exact revision by default and supports an unpinned health check', () => {
  assert.equal(checkApiRevision(previous, undefined, false, unexpected), previous);
  assert.equal(checkApiRevision(current, current, true, unexpected), current);
  assert.throws(() => checkApiRevision(previous, current, false, unexpected), /Unexpected API revision/);
});

test('only accepts full commit identifiers before invoking Git', () => {
  for (const bad of [null, '', 'HEAD', 'b'.repeat(7), [current]]) {
    assert.throws(() => checkApiRevision(bad, current, true, unexpected), /invalid API revision/);
  }
  assert.throws(() => checkApiRevision(previous, undefined, true, unexpected), /full Git revision/);
});

test('reports the deployed commit and shared tree only after verifying ancestry', () => {
  const calls = [];
  const result = checkApiRevision(previous, current, true, args => { calls.push(args); return tree; });
  assert.deepEqual(calls, [
    ['merge-base', '--is-ancestor', previous, current],
    ['rev-parse', '--verify', previous + ':backend'],
    ['rev-parse', '--verify', current + ':backend'],
  ]);
  assert(result.includes(previous) && result.includes(tree));
});

test('a different server, an unavailable history or an invalid tree fails verification', () => {
  assert.throws(() => checkApiRevision(previous, current, true,
    args => args[2] === current + ':backend' ? previous : tree), /API sources differ/);
  assert.throws(() => checkApiRevision(previous, current, true, () => { throw new Error(); }), /ancestry/);
  assert.throws(() => checkApiRevision(previous, current, true, () => ''), /Invalid backend tree/);
});
