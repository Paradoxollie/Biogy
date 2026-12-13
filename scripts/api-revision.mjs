import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const repo = new URL('../', import.meta.url);
const fullSha = /^[a-f0-9]{40}$/i;
const git = args => execFileSync('git', args, {
  cwd: repo, windowsHide: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
}).trim();

// Render builds from backend/. A change to the client alone may leave the
// previous API revision running. Opt in explicitly to comparing Git trees.
export function checkApiRevision(actual, expected, compareSources = false, readGit = git) {
  if (!expected && !compareSources) return actual;
  assert.match(expected || '', fullSha, 'Expected a full Git revision');
  assert.ok(typeof actual === 'string' && fullSha.test(actual), 'Missing or invalid API revision');
  if (actual === expected) return actual;
  assert.ok(compareSources, 'Unexpected API revision ' + actual);
  let deployed;
  let target;
  try {
    readGit(['merge-base', '--is-ancestor', actual, expected]);
    deployed = readGit(['rev-parse', '--verify', actual + ':backend']);
    target = readGit(['rev-parse', '--verify', expected + ':backend']);
  } catch {
    throw new Error('Cannot verify API ancestry or backend/ for ' + actual + '. Check the Git history and fetch the branch.');
  }
  assert.match(deployed, fullSha, 'Invalid backend tree');
  assert.equal(deployed, target, 'API sources differ from the expected revision');
  return actual + ' · identical backend/ tree ' + target;
}
