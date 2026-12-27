// The pages you have told him. Each one is a patch in his quilt, with the first
// letter of the page on it. The patch keeps your words.

import { recall, remember } from './store.js';

const KEY = 'patches';

/** A page is known by this many of its first letters. */
const START = 80;

// In most Indian scripts, one sign joins two letters into one, as in "क्या".
const JOINED = String.raw`[\u094d\u09cd\u0a4d\u0acd\u0b4d\u0c4d\u0ccd\u0d4d]\u200d?\p{L}`;
const FIRST_LETTER = new RegExp(String.raw`\p{L}(?:${JOINED}|\p{M})*`, 'u');

/** The first letter of a text, with the signs that belong to it: "हामिद" gives "हा". */
export function firstLetter(text) {
  const [letter = ''] = text.match(FIRST_LETTER) ?? [];
  return letter.toUpperCase();
}

/**
 * The patches with this page as the newest one. A page that you tell him twice
 * is still one patch, with your newest words.
 *
 * `told` takes turns: what he asked, what you said, what he asked, ...
 */
export function withPage(patches, { title, paragraphs }, { told, spoken, lang }, day) {
  const patch = {
    page: paragraphs[0].slice(0, START),
    letter: firstLetter(title || paragraphs[0]),
    title,
    told,
    spoken,
    lang,
    day: day.toISOString(),
  };
  return [...patches.filter(({ page }) => page !== patch.page), patch];
}

/** What the page is called. Your own page has no title, so it goes by its first words. */
export const titleOf = ({ title, page }) =>
  title || (page.length < START ? page : `${page.slice(0, page.lastIndexOf(' '))}…`);

export const allPatches = () => recall(KEY) ?? [];

/** Adds the page of this night and returns all patches. */
export function sewOn(page, night) {
  const patches = withPage(allPatches(), page, night, new Date());
  remember(KEY, patches);
  return patches;
}
