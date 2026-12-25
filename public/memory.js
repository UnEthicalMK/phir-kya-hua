// What Bittu has forgotten, and when he asks about it again.
//
// It is all kept in this browser. There is no login and no database.

const KEY = 'forgotten';
const MOST = 20;
const HOUR = 60 * 60 * 1000;

/** He asks the next day, then three days later, then a week later. */
export const PAUSES = [1, 3, 7];

/** Counts days in the reader's own time zone. A new day starts at four, because some nights go past midnight. */
export function dayOf(date) {
  const local = date.getTime() - date.getTimezoneOffset() * 60_000;
  return Math.floor((local - 4 * HOUR) / (24 * HOUR));
}
const today = () => dayOf(new Date());

/** The same bit after he has asked about it, or null if you know it by now. */
export function afterAsking(bit, remembered, day) {
  const times = remembered ? bit.times + 1 : 0;
  return times < PAUSES.length ? { ...bit, times, due: day + PAUSES[times] } : null;
}

/** The one he asks about today, or null. Once a day is enough. */
export function pickDue({ bits, asked }, day) {
  if (asked === day) return null;
  return bits.filter(({ due }) => due <= day).sort((a, b) => a.due - b.due)[0] ?? null;
}

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? { bits: [], asked: null };
  } catch {
    return { bits: [], asked: null };
  }
}
function write(memory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Some browsers keep nothing between visits. Then he forgets that he forgot.
  }
}

const samePage = (one) => (other) => one.page.paragraphs[0] === other.page.paragraphs[0];

/** Keeps a bit until tomorrow: { page, para, line, spoken }. There is one for each page. */
export function keep(bit) {
  const { bits, asked } = read();
  const kept = { ...bit, times: 0, due: today() + PAUSES[0] };
  write({ asked, bits: [...bits.filter((other) => !samePage(bit)(other)), kept].slice(-MOST) });
  return kept;
}

export const dueToday = () => pickDue(read(), today());

/** Call this when he has asked. Returns the days until he asks about it again, or null if he will not. */
export function settle(bit, remembered) {
  const { bits } = read();
  const next = afterAsking(bits.find(samePage(bit)) ?? bit, remembered, today());
  const others = bits.filter((other) => !samePage(bit)(other));
  write({ asked: today(), bits: next ? [...others, next] : others });
  return next && next.due - today();
}
