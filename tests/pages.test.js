import assert from 'node:assert/strict';
import test from 'node:test';
import { SAMPLES } from '../public/pages.js';

test('our own pages say the same in Hindi and in English', () => {
  for (const [name, page] of Object.entries(SAMPLES)) {
    const [hindi, english] = [page['hi-IN'], page['en-IN']];
    assert.equal(hindi.paragraphs.length, english.paragraphs.length, name);
    assert.equal(hindi.names.length, english.names.length, name);
    for (const { names, paragraphs } of [hindi, english]) {
      for (const each of names) assert.ok(paragraphs.join(' ').includes(each), `${name}: ${each}`);
    }
  }
});
