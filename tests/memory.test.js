import assert from 'node:assert/strict';
import test from 'node:test';
import { afterAsking, dayOf, pickDue } from '../public/memory.js';

test('a night that goes past midnight still belongs to the day before', () => {
  const evening = dayOf(new Date(2026, 11, 25, 22, 0));
  assert.equal(dayOf(new Date(2026, 11, 26, 1, 30)), evening);
  assert.equal(dayOf(new Date(2026, 11, 26, 7, 0)), evening + 1);
  assert.equal(dayOf(new Date(2026, 11, 26, 22, 0)), evening + 1);
});

test('asks again after three days, then after seven, then never', () => {
  let bit = { times: 0, due: 101 };
  bit = afterAsking(bit, true, 101);
  assert.deepEqual(bit, { times: 1, due: 104 });
  bit = afterAsking(bit, true, 104);
  assert.deepEqual(bit, { times: 2, due: 111 });
  assert.equal(afterAsking(bit, true, 111), null);
});

test('starts over when you did not remember', () => {
  assert.deepEqual(afterAsking({ times: 2, due: 111 }, false, 111), { times: 0, due: 112 });
});

test('asks about one thing a day, the one that has waited longest', () => {
  const bits = [{ due: 103 }, { due: 101 }, { due: 102 }];
  assert.equal(pickDue({ bits, asked: null }, 102), bits[1]);
  assert.equal(pickDue({ bits, asked: 102 }, 102), null);
  assert.equal(pickDue({ bits, asked: null }, 100), null);
  assert.equal(pickDue({ bits: [], asked: null }, 102), null);
});
