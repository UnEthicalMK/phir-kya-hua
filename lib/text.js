// How a page and a night are written out for the models.

/** "[1] first paragraph", "[2] second paragraph", and so on. */
export const numbered = (paragraphs) => paragraphs.map((text, i) => `[${i + 1}] ${text}`).join('\n');

// Sarvam writes "3 paise" where the page says "three paise".
const NUMBERS = new Map('zero one two three four five six seven eight nine ten eleven twelve'.split(' ').map((word, i) => [`${i}`, word]));

const words = (sentence) =>
  (sentence.toLowerCase().match(/[\p{L}\p{M}\p{N}']+/gu) ?? []).map((word) => NUMBERS.get(word) ?? word);

const PRONOUNS = 'he she it they him her them his their'.split(' ');
const DENIES = /\b(not|no|never|nobody|nothing)\b|n't/i;

/**
 * The bit of the reader's answer that the page does not say, in the reader's words
 * only: "Hamid bought a toy for her" next to "Hamid bought tongs for her" gives
 * "a toy". Words that are already in the question are no news either.
 */
export function onlySaid({ q, page, reader }) {
  // "He bought tongs, not a toy" has the word "toy" in it, but does not say toy.
  const known = new Set([...PRONOUNS, ...words(q), ...(DENIES.test(page) ? [] : words(page))]);
  const parts = reader.replace(/[.!]+$/, '').split(/\s+/);
  const isNew = parts.map((part) => words(part).some((word) => !known.has(word)));
  // With the same words in another order, the whole sentence is the mix-up.
  if (!isNew.includes(true)) return parts.join(' ');
  return parts.slice(isNew.indexOf(true), isNew.lastIndexOf(true) + 1).join(' ');
}

/**
 * The night so far, as a script. An answer such as "because he brought them for
 * her" only makes sense next to the question and to what was told before. Without
 * them, "he" and "her" once became the wrong people, and Aryan doubted a reader
 * who was right.
 */
export function script(turns) {
  if (turns.length === 1 && !turns[0].asked) return turns[0].said;
  return turns.map(({ asked, said }) => `${asked ? `Child: ${asked}\n` : ''}Reader: ${said}`).join('\n');
}

/**
 * Puts names back into the spelling of the page. A translator who gets "Hamid" may
 * write "हमिद" where the page has "हामिद": other vowel signs, but the same letters.
 * Names of one or two letters are left alone, because many words look like them.
 */
export function spelledAs(names, line) {
  let spelled = line;
  for (const name of names) {
    // The last vowel sign can belong to the grammar, as in Marathi "रामाने", by Ram.
    const stem = name.replace(/\p{M}+$/u, '');
    const letters = stem.replace(/\p{M}/gu, '');
    if (letters.length < 3 || /\P{L}/u.test(letters) || spelled.includes(stem)) continue;
    spelled = spelled.replace(new RegExp(`(?<![\\p{L}\\p{M}])${[...letters].join('\\p{M}*')}`, 'u'), stem);
  }
  return spelled;
}
