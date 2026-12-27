import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { confusedLine, sleepyQuestion } from '../lib/child.js';

const night = [{ asked: '', said: 'Hamid bought tongs so that his grandmother does not burn her fingers.' }];

/** Answers for Sarvam, so that nothing is spent. `lines` has every line of the writer, and how sure Prism is that it fits. */
function standIn(lines) {
  const writer = Object.keys(lines).values();
  mock.method(globalThis, 'fetch', async (address, { body }) => {
    if (!address.endsWith('/systemone')) {
      return Response.json({ choices: [{ message: { content: writer.next().value } }] });
    }
    const { questions } = JSON.parse(body);
    const answers = Object.entries(questions).map(([id, { instructions, criteria }]) => {
      const fits = lines[Object.keys(lines).find((line) => instructions.includes(`"${line}"`))];
      const [good, bad] = Object.keys(criteria);
      return [id, { probabilities: { [good]: fits, [bad]: 1 - fits } }];
    });
    return Response.json({ answers: Object.fromEntries(answers) });
  });
}

afterEach(() => mock.restoreAll());

test('asks in his sleep what the telling has not answered', async () => {
  standIn({ 'What did Hamid buy?': 0.1, 'Did her fingers stop burning?': 0.9 });
  const line = await sleepyQuestion('en-IN', 'en-IN', night);
  assert.equal(line.says, 'Did her fingers stop burning?');
});

test('asks nothing of his own if neither of two questions fits', async () => {
  standIn({ 'What did Hamid buy?': 0.1, 'Did the tiger come back?': 0.4 });
  assert.equal(await sleepyQuestion('en-IN', 'en-IN', night), null);
});

test('is confused only about what he was told', async () => {
  standIn({ 'A toy? Then why did he break it?': 0.1, 'A toy? Why did he buy a toy?': 0.9 });
  const place = { q: 'What did Hamid buy?', reader: 'Hamid bought a toy.', bit: 'a toy' };
  const line = await confusedLine('en-IN', 'en-IN', 'Hamid bought a toy.', place);
  assert.equal(line.says, 'A toy? Why did he buy a toy?');
});
