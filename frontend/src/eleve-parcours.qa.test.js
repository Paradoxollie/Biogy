import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { describe, it } from 'vitest';

const hosts = ['https://biogy.netlify.app', 'https://biogy.vercel.app'];
const routes = ['/forum', '/laboratoire', '/mes-copies', '/classe'];
const run = promisify(execFile);

async function readPublic(base, path, mediaType) {
  const url = new URL(path, base);
  assert.equal(url.origin, new URL(base).origin, 'Unexpected asset origin');
  const response = await fetch(url, {
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout(70000),
  });
  assert.equal(response.status, 200, url.pathname + ' should return HTTP 200');
  assert.ok(mediaType.test(response.headers.get('content-type') || ''), url.pathname + ' returned an unexpected content type');
  return response;
}

function moduleEntry(html) {
  const scripts = html.match(/<script\b[^>]*>/gi) || [];
  const tag = scripts.find(script => /\btype\s*=\s*["']module["']/i.test(script));
  const src = tag?.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
  assert.ok(src, 'No JavaScript module entry in the document');
  return src;
}

function verifyTopic(topic) {
  assert.ok(Number.isInteger(topic.replyCount) && topic.replyCount >= 0, 'Invalid or missing replyCount');
  assert.ok(topic.openingDiscussionId === null || (typeof topic.openingDiscussionId === 'string' && topic.openingDiscussionId.length > 0), 'Invalid or missing openingDiscussionId');
  assert.ok(typeof topic.showOpeningContent === 'boolean', 'Invalid or missing showOpeningContent');
  if (topic.replyCount === 0) {
    assert.ok(topic.lastDiscussion === null, 'A topic with no visible replies must have a null lastDiscussion');
    return;
  }
  const last = topic.lastDiscussion;
  assert.ok(last && typeof last === 'object', 'Missing last visible reply');
  assert.ok(typeof last._id === 'string' && last._id.length > 0 && last._id !== topic.openingDiscussionId, 'The last reply must differ from the opening');
  assert.ok(typeof last.createdAt === 'string' && Number.isFinite(Date.parse(last.createdAt)), 'The last reply needs a valid date');
  if (last.user != null) {
    assert.ok(typeof last.user.username === 'string' && last.user.username.length > 0, 'Missing public display name');
    assert.ok(last.user.avatarUrl == null || typeof last.user.avatarUrl === 'string', 'Invalid public avatar metadata');
  }
}

it('runs the repository production checks against both public hosts', async () => {
  const { stdout } = await run(process.execPath, ['scripts/verify-production.mjs', ...hosts], {
    cwd: resolve(process.cwd(), '..'),
    timeout: 175000,
  });
  const result = stdout.trim().match(/(\d+)\/(\d+) checks passed$/);
  assert.ok(result && Number(result[1]) > 0 && result[1] === result[2], 'The production checks did not all pass');
}, 185000);

describe.each(hosts)('%s', base => {
  it('serves the same SPA on all four routes, with the new header and forum list', async () => {
    const paths = ['/', ...routes];
    const pages = await Promise.all(paths.map(async path => (await readPublic(base, path, /text\/html/i)).text()));
    const index = pages[0];
    assert.ok(/id=["']root["']/.test(index), 'Missing application root');
    for (let i = 1; i < paths.length; i++) {
      assert.ok(/id=["']root["']/.test(pages[i]) && moduleEntry(pages[i]) === moduleEntry(index), paths[i] + ' did not serve the same application');
    }

    const lab = await (await readPublic(base, '/laboratoire/lab-session.js', /javascript/i)).text();
    assert.ok(lab.includes('offerGuestTransfer()') && lab.includes('data.submission.lastSubmittedAt'), 'The current laboratory session script must be public');
    const entry = new URL(moduleEntry(index), base);
    const script = await (await readPublic(base, entry, /javascript/i)).text();
    assert.ok(script.includes('Corriger les TP') && script.includes('notebook-menu-button'), 'The deployed JavaScript does not contain the new header');
    if (!script.includes('forum-list-header')) {
      const file = script.match(/["']((?:[^"'\s]*\/)?ForumPage-[\w-]+\.js)["']/)?.[1];
      assert.ok(file, 'Cannot locate the deployed forum route chunk');
      const chunk = new URL(file, file.startsWith('assets/') ? base : entry);
      const routeScript = await (await readPublic(base, chunk, /javascript/i)).text();
      assert.ok(routeScript.includes('forum-list-header'), 'The deployed forum chunk does not contain the new discussion list');
    }
  }, 225000);

  it('exposes coherent public metadata for the discussion list', async () => {
    const response = await readPublic(base, '/api/forum/topics?limit=10', /application\/json/i);
    const data = await response.json();
    assert.ok(Array.isArray(data.topics) && data.topics.length > 0, 'A public topic is needed to verify the response contract');
    for (const topic of data.topics) verifyTopic(topic);
  }, 80000);
});
