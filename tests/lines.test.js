import assert from 'node:assert/strict';
import test from 'node:test';
import { firstQuestion, isIn, parseLine } from '../lib/child.js';
import { isOurs, withVoice } from '../lib/sign.js';
import { answerIn, LANGUAGES, OWN_NAMES, UNDERSTOOD, WRITTEN_ONLY } from '../public/languages.js';
import { LINES } from '../public/lines.js';
import { WRITTEN } from '../public/written.js';

test('every fixed line exists in every language he speaks', () => {
  const spoken = Object.keys(LANGUAGES).sort();
  for (const [name, line] of Object.entries(LINES)) assert.deepEqual(Object.keys(line).sort(), spoken, name);
});

test('every fixed line is written in the 12 other languages, each in its own letters', () => {
  assert.deepEqual(Object.keys(WRITTEN).sort(), Object.keys(WRITTEN_ONLY).sort());
  for (const [lang, lines] of Object.entries(WRITTEN)) {
    assert.deepEqual(Object.keys(lines), Object.keys(LINES), lang);
    for (const line of Object.values(lines)) assert.ok(isIn(lang, line), `${lang}: ${line}`);
  }
});

test('every language has its own name to pick', () => {
  assert.deepEqual(Object.keys(OWN_NAMES), UNDERSTOOD);
});

test('answers in every language he understands, and otherwise in Hindi', () => {
  assert.equal(answerIn('ta-IN'), 'ta-IN');
  assert.equal(answerIn('ur-IN'), 'ur-IN');
  assert.equal(answerIn('fr-FR'), 'hi-IN');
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

test('says a line in Hindi if he cannot speak the language it is written in', () => {
  const line = parseLine('کھلونا؟ پھر دادی کیوں روئیں؟\nA toy? Then why did Grandma cry?\nखिलौना? फिर दादी क्यों रोईं?', 'ur-IN');
  assert.deepEqual(line, {
    lang: 'hi-IN',
    says: 'खिलौना? फिर दादी क्यों रोईं?',
    means: 'A toy? Then why did Grandma cry?',
    written: { lang: 'ur-IN', says: 'کھلونا؟ پھر دادی کیوں روئیں؟' },
  });

  process.env.SARVAM_API_KEY = 'a key for this test';
  const { voice, ...shown } = withVoice(line);
  assert.deepEqual(shown, { ...line.written, means: line.means });
  assert.equal(new URLSearchParams(voice.split('?')[1]).get('text'), line.says);
});

test('shows the Hindi line if the other one slips into the wrong letters', () => {
  const line = parseLine('A toy? پھر کیوں؟\nA toy? Then why?\nखिलौना? फिर क्यों?', 'ur-IN');
  assert.equal(line.written, undefined);
  assert.equal(line.says, 'खिलौना? फिर क्यों?');
});

test('asks one question at a time', () => {
  assert.equal(firstQuestion('दादी क्यों रोईं? फिर क्या हुआ?'), 'दादी क्यों रोईं?');
  assert.equal(firstQuestion('دادی کیوں روئیں؟ پھر کیا ہوا؟'), 'دادی کیوں روئیں؟');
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
