import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hear } from '../lib/sarvam.js';
import { failed } from '../lib/trouble.js';
import { wav } from '../public/recorder.js';

test('plain sound becomes a WAV file', async () => {
  const file = wav([new Int16Array([1, -2]), new Int16Array([300])], 16_000);
  assert.equal(file.name, 'telling.wav');
  assert.equal(file.type, 'audio/wav');

  const bytes = Buffer.from(await file.arrayBuffer());
  assert.equal(bytes.length, 44 + 6);
  assert.equal(bytes.toString('latin1', 0, 4), 'RIFF');
  assert.equal(bytes.readUInt32LE(4), bytes.length - 8);
  assert.equal(bytes.toString('latin1', 8, 16), 'WAVEfmt ');
  assert.equal(bytes.readUInt32LE(24), 16_000);
  assert.equal(bytes.readUInt32LE(28), 32_000);
  assert.equal(bytes.readUInt32LE(40), 6);
  assert.deepEqual([44, 46, 48].map((at) => bytes.readInt16LE(at)), [1, -2, 300]);
});

test('a recording that Sarvam cannot read is called odd', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('Invalid audio file.', { status: 400 }));
  t.mock.method(console, 'error', () => {});
  const error = await hear(new File(['?'], 'telling.mp4')).catch((reason) => reason);
  const answer = failed(error);
  assert.equal(answer.status, 415);
  assert.deepEqual(await answer.json(), { trouble: 'odd_sound' });
});
