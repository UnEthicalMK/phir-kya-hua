// The reader wants to be reminded to come back.
//
// GET ?at=2026-12-26T16:00:00.000Z returns a calendar entry for that moment.
// A phone offers to add it when it is opened as a page of its own, which does
// not work everywhere for a file that is made in the browser.

import { calendarEntry } from '../lib/calendar.js';
import { badRequest } from '../lib/trouble.js';

export function GET(request) {
  const { origin, searchParams } = new URL(request.url);
  const at = new Date(searchParams.get('at') ?? '');
  if (Number.isNaN(at.getTime())) return badRequest('no_time');

  return new Response(calendarEntry(at, `${origin}/`), {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': 'inline; filename="aryan.ics"',
    },
  });
}
