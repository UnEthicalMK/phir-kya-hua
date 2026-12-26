import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../api/calendar.js';

const open = (query) => GET(new Request(`https://story.example/api/calendar${query}`));

test('makes a calendar entry that rings at the right moment and leads back to the app', async () => {
  const response = open('?at=2026-12-26T16:05:30.123Z');
  assert.equal(response.headers.get('content-type'), 'text/calendar; charset=utf-8');

  const lines = (await response.text()).split('\r\n');
  assert.ok(lines.includes('DTSTART:20261226T160530Z'));
  assert.ok(lines.includes('URL:https://story.example/'));
  assert.ok(lines.includes('TRIGGER:PT0M'));
  assert.equal(lines[0], 'BEGIN:VCALENDAR');
  assert.equal(lines.at(-2), 'END:VCALENDAR');
  assert.ok(lines.every((line) => line.length <= 75));
});

test('refuses a moment that is not one', () => {
  for (const query of ['', '?at=', '?at=tomorrow']) assert.equal(open(query).status, 400);
});
