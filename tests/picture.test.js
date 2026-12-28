import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../api/picture.js';
import { attributes, face, HEAD } from '../public/face.js';
import { LINES } from '../public/lines.js';

const MOODS = ['waiting', 'listening', 'thinking', 'confused', 'happy', 'sleepy', 'asleep', 'dreaming'];

test('every mood has a look for every part of the drawing', () => {
  const parts = new Set(Array.from(HEAD.matchAll(/data-part="(\w+)"/g), ([, name]) => name));
  for (const mood of MOODS) {
    const looks = attributes(face(mood));
    assert.deepEqual(new Set(Object.keys(looks)), parts, mood);
    assert.doesNotMatch(JSON.stringify(Object.values(looks).map(Object.values)), /NaN|undefined|null/, mood);
  }
});

test('the picture asks in every language he speaks, and needs nothing from elsewhere', async () => {
  const response = GET();
  assert.match(response.headers.get('content-type'), /^image\/svg\+xml/);

  const picture = await response.text();
  for (const [lang, says] of Object.entries(LINES.ask_next)) assert.ok(picture.includes(`>${says}<`), lang);
  assert.doesNotMatch(picture, /undefined|NaN/);
  // GitHub shows it as an image. Scripts and other files do not work there.
  assert.doesNotMatch(picture, /<script|<image|@import|href=/);
});
