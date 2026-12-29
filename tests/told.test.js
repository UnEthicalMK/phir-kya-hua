import assert from 'node:assert/strict';
import test from 'node:test';
import { titleOf, withPage } from '../public/told.js';

test('keeps a page once, however often you tell it, with your newest words', () => {
  const idgah = { title: 'Idgah', paragraphs: ['At the fair, everyone bought toys.'] };
  const photo = { paragraphs: ['Monsoon came late that year.'] };
  const night = (words) => ({ told: ['', words], spoken: 'en-IN', lang: 'ta-IN', turns: 1 });
  const nights = [[idgah, night('He bought something.')], [photo, night('It rained.')], [idgah, night('He bought tongs.')]];
  const pages = nights.reduce((all, [page, telling], i) => withPage(all, page, telling, new Date(Date.UTC(2026, 11, 25 + i))), []);
  assert.deepEqual(pages.map(titleOf), ['Monsoon came late that year.', 'Idgah']);
  assert.deepEqual(pages[1], {
    page: 'At the fair, everyone bought toys.',
    title: 'Idgah',
    told: ['', 'He bought tongs.'],
    spoken: 'en-IN',
    lang: 'ta-IN',
    day: '2026-12-27T00:00:00.000Z',
  });
});

test('calls a photo by its first whole words', () => {
  const start = 'The shopkeeper first asked for six paise, then five, and Hamid gathered his courage';
  assert.equal(
    titleOf({ page: start.slice(0, 80) }),
    'The shopkeeper first asked for six paise, then five, and Hamid gathered his…',
  );
});
