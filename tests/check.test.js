import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePlaces, pickMixUp } from '../lib/check.js';

const place = { q: 'Who found the ring?', page: 'The maid did.', reader: 'The thief did.', para: 4 };

test('reads the places out of a reply, even inside a code fence', () => {
  const reply = `\`\`\`json\n${JSON.stringify({ places: [place] })}\n\`\`\``;
  assert.deepEqual(parsePlaces(reply), [place]);
});

test('tells broken JSON apart from an empty list', () => {
  assert.equal(parsePlaces('{"places":[{"q":"Who'), null);
  assert.equal(parsePlaces('I found nothing.'), null);
  assert.deepEqual(parsePlaces('{"places":[]}'), []);
});

test('drops what the reader only left out, and keeps two places at most', () => {
  const leftOut = { ...place, reader: 'The retelling does not mention this.' };
  assert.deepEqual(parsePlaces(JSON.stringify({ places: [leftOut, place] })), [place]);
  assert.equal(parsePlaces(JSON.stringify({ places: [place, place, place] })).length, 2);
});

const sure = { page: 0.9, reader: 0.9, against: 0.9, both: 0.9 };

test('one weak number out of four is enough to believe the reader', () => {
  assert.equal(pickMixUp([sure]), 0);
  for (const key of Object.keys(sure)) assert.equal(pickMixUp([{ ...sure, [key]: 0.49 }]), -1, key);
});

test('picks the clearest place', () => {
  const at = (both) => ({ ...sure, both });
  assert.equal(pickMixUp([at(0.6), at(0.8), at(0.7)]), 1);
  assert.equal(pickMixUp([at(0.2), at(0.6)]), 1);
  assert.equal(pickMixUp([]), -1);
});
