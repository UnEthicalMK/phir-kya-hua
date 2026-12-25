import assert from 'node:assert/strict';
import test from 'node:test';
import { onlySaid, script, spelledAs } from '../lib/text.js';

test('finds the bit that the page does not say', () => {
  const q = 'What did Hamid buy for three paise?';
  const page = 'Hamid bought tongs for his grandmother.';
  assert.equal(onlySaid({ q, page, reader: 'Hamid bought a toy for his grandmother.' }), 'a toy');
  assert.equal(onlySaid({ q, page, reader: 'He bought a toy for 3 paise.' }), 'a toy');
  assert.equal(onlySaid({ q, page, reader: 'Hamid bought a toy and a kite for his grandmother.' }), 'a toy and a kite');
  assert.equal(onlySaid({ q, page: 'Hamid bought tongs, not a toy.', reader: 'Hamid bought a toy.' }), 'bought a toy');
});

test('knows that 3 and three are the same', () => {
  const place = { q: 'How much did he pay?', page: 'He paid three paise for the tongs.' };
  assert.equal(onlySaid({ ...place, reader: 'He paid 6 paise for the tongs.' }), '6');
  assert.equal(onlySaid({ ...place, reader: 'He paid 3 rupees for the tongs.' }), 'rupees');
});

test('takes the whole sentence if only the order is different', () => {
  const place = { q: 'Who gave it?', page: 'The host gave it to the guest.', reader: 'The guest gave it to the host.' };
  assert.equal(onlySaid(place), 'The guest gave it to the host');
});

test('writes the first telling as it is, and an answer next to its question', () => {
  const first = { asked: '', said: 'He went to the fair.' };
  const answer = { asked: 'Why?', said: 'To buy tongs.' };
  assert.equal(script([first]), 'He went to the fair.');
  assert.equal(script([answer]), 'Child: Why?\nReader: To buy tongs.');
  assert.equal(script([first, answer]), 'Reader: He went to the fair.\nChild: Why?\nReader: To buy tongs.');
  assert.equal(script([]), '');
});

test('spells a name the way the page does', () => {
  assert.equal(spelledAs(['हामिद'], 'हमिद ने क्या खरीदा?'), 'हामिद ने क्या खरीदा?');
  assert.equal(spelledAs(['अमीना', 'मोहसिन'], 'मोहसीनने अमिनाला काय दिलं?'), 'मोहसिनने अमीनाला काय दिलं?');
  assert.equal(spelledAs(['হামিদ'], 'হামীদের দাদি কেন কাঁদলেন?'), 'হামিদের দাদি কেন কাঁদলেন?');
});

test('leaves words alone that only look like a name', () => {
  const line = 'सलमा ने नूर को सलाम क्यों किया?';
  assert.equal(spelledAs(['सलमा', 'नूरे'], line), line);
  assert.equal(spelledAs(['Ronald Read'], line), line);
});
