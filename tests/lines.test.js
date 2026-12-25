import assert from 'node:assert/strict';
import test from 'node:test';
import { firstQuestion, parseLine } from '../lib/child.js';
import { isOurs, withVoice } from '../lib/sign.js';
import { answerIn, LANGUAGES, OWN_NAMES } from '../public/languages.js';
import { LINES } from '../public/lines.js';

test('every fixed line exists in every language he speaks', () => {
  const spoken = Object.keys(LANGUAGES).sort();
  assert.deepEqual(Object.keys(OWN_NAMES).sort(), spoken);
  for (const [name, line] of Object.entries(LINES)) assert.deepEqual(Object.keys(line).sort(), spoken, name);
});

test('answers in Hindi when he understands a language but cannot speak it', () => {
  assert.equal(answerIn('ta-IN'), 'ta-IN');
  assert.equal(answerIn('ur-IN'), 'hi-IN');
  assert.equal(answerIn(null), 'hi-IN');
});

test('splits a reply into the line and its meaning', () => {
  assert.deepEqual(parseLine('"खिलौना? फिर दादी रो क्यों पड़ीं?"\n\nA toy? Then why did Grandma cry?', 'hi-IN'), {
    lang: 'hi-IN',
    says: 'खिलौना? फिर दादी रो क्यों पड़ीं?',
    means: 'A toy? Then why did Grandma cry?',
  });
  assert.equal(parseLine('A toy?\nA toy?', 'en-IN').means, '');
});

test('asks one question at a time', () => {
  assert.equal(firstQuestion('दादी क्यों रोईं? फिर क्या हुआ?'), 'दादी क्यों रोईं?');
  assert.equal(firstQuestion('Tell me more'), 'Tell me more');
});

test('speaks only lines that the server signed', () => {
  process.env.SARVAM_API_KEY = 'a key for this test';
  const { voice } = withVoice({ lang: 'hi-IN', says: 'फिर?', means: 'Then?' });
  const query = new URL(voice, 'http://localhost').searchParams;
  assert.ok(isOurs('hi-IN', 'फिर?', query.get('by')));
  assert.ok(!isOurs('hi-IN', 'कुछ और', query.get('by')));
  assert.ok(!isOurs('en-IN', 'फिर?', query.get('by')));
  assert.ok(!isOurs('hi-IN', 'फिर?', null));
});
