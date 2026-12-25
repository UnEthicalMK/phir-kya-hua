import assert from 'node:assert/strict';
import test from 'node:test';
import { parseFacts } from '../lib/tomorrow.js';

const fact = { q: 'Why did the prince give the ring back?', a: 'It belonged to the maid.' };

test('reads the facts out of a reply, two at most', () => {
  assert.deepEqual(parseFacts(`Here you are: ${JSON.stringify({ facts: [{ ...fact, para: 4 }] })}`), [fact]);
  assert.equal(parseFacts(JSON.stringify({ facts: [fact, fact, fact] })).length, 2);
});

test('takes a broken or empty reply as no facts', () => {
  assert.deepEqual(parseFacts('{"facts":[{"q":"Why'), []);
  assert.deepEqual(parseFacts('{"facts":[{"q":"Why?","a":""}]}'), []);
  assert.deepEqual(parseFacts('{"facts":[]}'), []);
  assert.deepEqual(parseFacts(''), []);
});
