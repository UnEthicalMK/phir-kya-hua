// The pages you have told him. Each one is a patch in his quilt, with the first
// letter of the page on it.

import { recall, remember } from './store.js';

const KEY = 'patches';

// In most Indian scripts, one sign joins two letters into one, as in "क्या".
const JOINED = String.raw`[\u094d\u09cd\u0a4d\u0acd\u0b4d\u0c4d\u0ccd\u0d4d]\u200d?\p{L}`;
const FIRST_LETTER = new RegExp(String.raw`\p{L}(?:${JOINED}|\p{M})*`, 'u');

/** The first letter of a text, with the signs that belong to it: "हामिद" gives "हा". */
export function firstLetter(text) {
  const [letter = ''] = text.match(FIRST_LETTER) ?? [];
  return letter.toUpperCase();
}

/** The patches with this page as the newest one. A page that you tell him twice is still one patch. */
export function withPage(patches, { title, paragraphs }) {
  const patch = { page: paragraphs[0].slice(0, 80), letter: firstLetter(title || paragraphs[0]) };
  return [...patches.filter(({ page }) => page !== patch.page), patch];
}

export const allPatches = () => recall(KEY) ?? [];

/** Adds a page and returns all patches. */
export function sewOn(page) {
  const patches = withPage(allPatches(), page);
  remember(KEY, patches);
  return patches;
}
