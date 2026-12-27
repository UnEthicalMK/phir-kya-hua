import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { post } from '../public/post.js';

/** Each time the page sends something, the next of these happens. */
function standIn(...happens) {
  return mock.method(globalThis, 'fetch', async () => happens.shift()());
}
const broken = () => {
  throw new TypeError('Failed to fetch');
};
const answer = () => Response.json({ heard: 'tongs' });

beforeEach(() => {
  mock.method(console, 'warn', () => {});
  mock.method(globalThis, 'setTimeout', (done) => done());
});
afterEach(() => mock.restoreAll());

test('sends it again if the line breaks', async () => {
  const sent = standIn(broken, broken, answer);
  assert.deepEqual(await post('/api/tell', new FormData()), { heard: 'tongs' });
  assert.equal(sent.mock.callCount(), 3);
});

test('gives up after three times', async () => {
  const sent = standIn(broken, broken, broken, answer);
  assert.deepEqual(await post('/api/tell', new FormData()), { trouble: 'no_answer' });
  assert.equal(sent.mock.callCount(), 3);
});

test('does not send it again if the answer took too long or makes no sense', async () => {
  const late = () => {
    throw new DOMException('Took too long', 'TimeoutError');
  };
  for (const happens of [late, () => new Response('<h1>502</h1>')]) {
    const sent = standIn(happens, answer);
    assert.deepEqual(await post('/api/tell', new FormData()), { trouble: 'no_answer' });
    assert.equal(sent.mock.callCount(), 1);
  }
});
