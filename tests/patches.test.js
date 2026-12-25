import assert from 'node:assert/strict';
import test from 'node:test';
import { firstLetter, withPage } from '../public/patches.js';
import { places } from '../public/quilt.js';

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

test('keeps one patch for a page, however often you tell it', () => {
  const idgah = { title: 'Idgah', paragraphs: ['At the fair, everyone bought toys.'] };
  const photo = { paragraphs: ['Monsoon came late that year.'] };
  const patches = [idgah, photo, idgah].reduce(withPage, []);
  assert.deepEqual(patches.map(({ letter }) => letter), ['M', 'I']);
});

test('finds room for the patches on every screen, first where the button does not cover them', () => {
  for (const [width, height] of [[320, 568], [360, 740], [390, 844], [844, 390], [768, 1024], [1280, 720], [1920, 1080]]) {
    const squares = places(width, height);
    const size = `${width}x${height}`;
    assert.ok(squares.length >= 20, size);
    assert.equal(new Set(squares.map(({ x, y }) => `${x},${y}`)).size, squares.length, size);

    const scale = Math.max(width / 1200, (height / 2 + 60) / 700);
    const [{ x, y }] = squares;
    const [aside, down] = [(x + 50 - 600) * scale, (y + 50) * scale];
    assert.ok(Math.hypot(aside, down - 137) > 80, size);
    assert.ok(Math.abs(aside) < width / 2 && down < height / 2, size);
  }
});
