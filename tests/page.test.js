import assert from 'node:assert/strict';
import test from 'node:test';
import { toParagraphs } from '../lib/page.js';

const block = (text, box, tag = 'paragraph') => ({ layout_tag: tag, text, bbox_norm: box });
const long = 'a'.repeat(200);

test('keeps paragraphs and leaves out titles, page numbers and empty blocks', () => {
  const found = toParagraphs([
    block('ईदगाह', [0.1, 0.05, 0.4, 0.1], 'title'),
    block(long, [0.1, 0.1, 0.4, 0.3]),
    block('   ', [0.1, 0.3, 0.4, 0.4]),
    block('12', [0.2, 0.9, 0.3, 0.95], 'page_number'),
  ]);
  assert.deepEqual(found, [{ text: long, box: [0.1, 0.1, 0.4, 0.3] }]);
});

test('joins short lines of dialogue into one paragraph with one box', () => {
  const found = toParagraphs([
    block('“Where were you?”', [0.1, 0.1, 0.3, 0.14]),
    block('“At the\nfair.”', [0.12, 0.15, 0.4, 0.19]),
  ]);
  assert.deepEqual(found, [{ text: '“Where were you?” “At the fair.”', box: [0.1, 0.1, 0.4, 0.19] }]);
});

test('does not join across the fold of the book, or with a long paragraph', () => {
  const short = block('“Yes.”', [0.1, 0.8, 0.3, 0.84]);
  assert.equal(toParagraphs([short, block('“No.”', [0.6, 0.1, 0.8, 0.14])]).length, 2);
  assert.equal(toParagraphs([short, block('b'.repeat(300), [0.1, 0.85, 0.4, 0.95])]).length, 2);
});
