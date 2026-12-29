// The pages you have told him, with your words. They are the list "My pages".

import { recall, remember } from './store.js';

// The name is from the first version, when every page was a patch in his quilt.
const KEY = 'patches';

/** A page is known by this many of its first letters. */
const START = 80;

/**
 * The list with this page as the newest one. A page that you tell him twice is
 * in it once, with your newest words.
 *
 * `told` takes turns: what he asked, what you said, what he asked, ...
 */
export function withPage(pages, { title, paragraphs }, { told, spoken, lang }, day) {
  const newest = { page: paragraphs[0].slice(0, START), title, told, spoken, lang, day: day.toISOString() };
  return [...pages.filter(({ page }) => page !== newest.page), newest];
}

/** What the page is called. Your own page has no title, so it goes by its first words. */
export const titleOf = ({ title, page }) =>
  title || (page.length < START ? page : `${page.slice(0, page.lastIndexOf(' '))}…`);

export const allPages = () => recall(KEY) ?? [];

/** Adds the page of this night. */
export const addPage = (page, night) => remember(KEY, withPage(allPages(), page, night, new Date()));
