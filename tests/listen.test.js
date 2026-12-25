import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { listen } from '../lib/listen.js';

const night = {
  paragraphs: ['Hamid bought tongs at the fair.', 'His grandmother cried.'],
  turns: [{ asked: '', said: 'Hamid bought tongs.' }],
  spoken: 'en-IN',
};

/** Answers for Sarvam, so that nothing is spent, and keeps what the writer was asked to do. */
function standIn({ says }) {
  const orders = [];
  mock.method(globalThis, 'fetch', async (address, { body }) => {
    const { model, messages, questions } = JSON.parse(body);
    if (address.endsWith('/systemone')) {
      const sure = ({ criteria }) => Object.fromEntries(Object.keys(criteria).map((key, i) => [key, i ? 0 : 1]));
      const answers = Object.entries(questions).map(([id, question]) => [id, { probabilities: sure(question) }]);
      return Response.json({ answers: Object.fromEntries(answers) });
    }
    if (model === 'sarvam-105b-conversations') orders.push(messages[0].content);
    return Response.json({ choices: [{ message: { content: says } }] });
  });
  return orders;
}

afterEach(() => mock.restoreAll());

test('answers in the language of the telling if nobody picked one', async () => {
  const orders = standIn({ says: 'Why did he buy tongs?' });
  const { lang, next } = await listen(night);
  assert.equal(lang, 'en-IN');
  assert.equal(next.says, 'Why did he buy tongs?');
  assert.ok(orders.every((order) => !order.includes('only talks')));
});

test('answers in the language that the reader picked, whatever they speak', async () => {
  const orders = standIn({ says: 'அவன் ஏன் வாங்கினான்?\nWhy did he buy them?' });
  const { lang, next } = await listen({ ...night, chosen: 'ta-IN' });
  assert.equal(lang, 'ta-IN');
  assert.deepEqual(next, { lang: 'ta-IN', says: 'அவன் ஏன் வாங்கினான்?', means: 'Why did he buy them?' });
  const order = orders.find((each) => each.startsWith('You write one line'));
  assert.match(order, /tell him in English .* Aryan himself only talks Tamil\./);
});
