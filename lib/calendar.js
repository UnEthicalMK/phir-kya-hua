// A calendar entry for the evening when Aryan asks again.

const TITLE = 'Aryan has forgotten a bit of your story';

/** "20261226T160000Z", the way calendars write a moment. */
const stamp = (date) => date.toISOString().replace(/[-:]|\.\d+/g, '');

/** The text of an .ics file with one short entry. It rings when it starts. */
export function calendarEntry(at, link) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Phir Kya Hua//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(at)}@phir-kya-hua`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(at)}`,
    'DURATION:PT10M',
    `SUMMARY:${TITLE}`,
    `DESCRIPTION:Remind him: ${link}`,
    `URL:${link}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${TITLE}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
