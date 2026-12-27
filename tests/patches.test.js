import assert from 'node:assert/strict';
import test from 'node:test';
import { firstLetter, titleOf, withPage } from '../public/patches.js';
import { squares } from '../public/quilt.js';

test('takes the first letter with the signs that belong to it', () => {
  assert.equal(firstLetter('ईदगाह'), 'ई');
  assert.equal(firstLetter('हामिद मेले गया'), 'हा');
  assert.equal(firstLetter('क्या हुआ?'), 'क्या');
  assert.equal(firstLetter('தமிழ்'), 'த');
  assert.equal(firstLetter('বাংলা'), 'বাং');
  assert.equal(firstLetter('“the fair”'), 'T');
  assert.equal(firstLetter('3 paise'), 'P');
  assert.equal(firstLetter('…'), '');
});

test('keeps one patch for a page, however often you tell it, with your newest words', () => {
  const idgah = { title: 'Idgah', paragraphs: ['At the fair, everyone bought toys.'] };
  const photo = { paragraphs: ['Monsoon came late that year.'] };
  const night = (words) => ({ told: ['', words], spoken: 'en-IN', lang: 'ta-IN', turns: 1 });
  const nights = [[idgah, night('He bought something.')], [photo, night('It rained.')], [idgah, night('He bought tongs.')]];
  const patches = nights.reduce((all, [page, telling], i) => withPage(all, page, telling, new Date(Date.UTC(2026, 11, 25 + i))), []);
  assert.deepEqual(patches.map(({ letter }) => letter), ['M', 'I']);
  assert.deepEqual(patches.map(titleOf), ['Monsoon came late that year.', 'Idgah']);
  assert.deepEqual(patches[1], {
    page: 'At the fair, everyone bought toys.',
    letter: 'I',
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

test('finds a square for every patch on every screen, from the middle outwards', () => {
  for (const [width, height] of [[320, 568], [360, 740], [390, 844], [844, 390], [768, 1024], [1280, 720], [1920, 1080]]) {
    for (const count of [0, 1, 5, 20]) {
      const cloth = height * 0.6;
      const places = squares(count, width, cloth);
      const [{ x, y, size }] = places;
      const screen = `${count} on ${width}x${height}`;
      assert.ok(places.length >= count && size >= 44, screen);
      assert.equal(new Set(places.map((place) => `${place.x},${place.y}`)).size, places.length, screen);
      assert.ok(places.every((place) => place.x >= 0 && place.x + size <= width && place.y >= 40 && place.y + size <= cloth - 40), screen);
      assert.ok(Math.abs(x + size / 2 - width / 2) <= size / 2 && Math.abs(y + size / 2 - cloth / 2) <= size, screen);
    }
  }
});

test('makes the patches smaller when there are many', () => {
  const size = (count) => squares(count, 390, 500)[0].size;
  assert.ok(size(1) > size(20) && size(20) > size(40));
});
