// How Bittu finds what got mixed up, without doubting somebody who told it right.
//
//   1. Two Sarvam models read the page and the telling, and each proposes up to
//      two places that may be mixed up. They propose places even for a right
//      telling, so nothing happens on their word alone.
//   2. Prism weighs each place with four separate questions, half of them about
//      the page and half about the telling.
//   3. A place counts only if all four agree. The clearest one wins.
//
// Meanwhile Prism also looks at the telling as a whole (see noticeManner in
// bittu.js). Bittu gets confused only if it finds something impossible there too.
//
// The words are checked as they were spoken, never in translation.
// `npm run tellings` tries this on the tellings in tests/ and prints the score.

import { chat, judge } from './sarvam.js';
import { numbered } from './text.js';

// Each model misses mix-ups that the other one finds. The first one sometimes
// breaks its JSON, so it gets more than one try.
const FINDERS = [
  { model: 'sarvam-105b', temperatures: [0.1, 0.5, 0.5] },
  { model: 'sarvam-105b-conversations', temperatures: [0.1] },
];

const FIND = `You help a small child who listens to somebody retell a page from memory. The retelling may be in any Indian language or English. Look for places where something the reader SAID cannot be true if the page is true: a different person did it, a different thing, place, reason or ending, or things happened the other way round. Never list something the reader left out or did not mention. A shorter version, harmless extra detail, a slip that the reader corrects, or a different word for the same thing are not mix-ups. Give up to 2 places, the most serious first, even if you are not sure, because somebody else will check them. For each write in simple English: q = one short neutral question about that place, which takes nothing for granted from either version; page = the answer according to the page, one full sentence of at most 12 words; reader = what the reader said about it, one full sentence of at most 12 words, translated faithfully; para = the number of the paragraph that gives the answer. Reply with JSON only: {"places":[{"q":"Who found the ring?","page":"The maid found the ring.","reader":"The prince found the ring.","para":4}]} or {"places":[]}.`;

const LEFT_OUT = /not (mention|say|specif)|retelling|no mention|unmentioned/i;

/** Reads the finder's reply. Returns null if it is not the JSON that was asked for. */
export function parsePlaces(reply) {
  let places;
  try {
    ({ places } = JSON.parse(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1)));
  } catch {
    return null;
  }
  if (!Array.isArray(places)) return null;
  const filled = (value) => typeof value === 'string' && value.trim() !== '';
  return places
    .filter((place) => filled(place?.q) && filled(place.page) && filled(place.reader) && !LEFT_OUT.test(place.reader))
    .slice(0, 2)
    .map(({ q, page, reader, para }) => ({ q, page, reader, para }));
}

/** Step 1: up to four places that may be mixed up, the likeliest first. */
export async function findPlaces(paragraphs, telling) {
  const user = `THE PAGE\n${numbered(paragraphs)}\n\nTHE RETELLING\n${telling}`;
  const found = await Promise.all(
    FINDERS.map(async ({ model, temperatures }) => {
      for (const temperature of temperatures) {
        const places = parsePlaces(await chat({ model, system: FIND, user, temperature, maxTokens: 500 }));
        if (places) return places;
      }
      return [];
    }),
  );
  return found.flat();
}

/** Step 2: four numbers from 0 to 1 for each place. A real mix-up is high in all of them. */
export async function weighPlaces(paragraphs, telling, places) {
  if (!places.length) return [];
  const aboutPage = {};
  const aboutTelling = {};

  places.forEach(({ q, page, reader }, i) => {
    const answer = {
      ask: `According to this text, which may be in any Indian language: ${q}`,
      options: { a: page, b: reader, none: 'It does not say, or says something else.' },
    };
    aboutPage[`answer${i}`] = answer;
    aboutTelling[`answer${i}`] = answer;
    aboutPage[`agrees${i}`] = {
      ask: `Somebody who read this whole text says: "${reader}" Does the text agree?`,
      options: {
        yes: 'Yes. Somewhere the text says this or something close to it.',
        no: 'No. The text tells it differently, so this cannot be true.',
        silent: 'The text says nothing about it.',
      },
    };
    aboutTelling[`both${i}`] = {
      ask: `Two answers to the question "${q}" are: (1) ${page} (2) ${reader} Can both be true at once?`,
      options: {
        yes: 'Yes. They say the same thing, or one just says less or adds something.',
        no: 'No. If one is true, the other is false.',
      },
    };
  });

  const [page, told] = await Promise.all([
    judge({ text: paragraphs.join('\n') }, aboutPage),
    judge({ text: telling }, aboutTelling),
  ]);

  return places.map((_, i) => ({
    page: page[`answer${i}`].a,
    reader: told[`answer${i}`].b,
    against: page[`agrees${i}`].no,
    both: told[`both${i}`].no,
  }));
}

/** Step 3: the index of the clearest mix-up, or -1 if Bittu should believe the reader. */
export function pickMixUp(weights) {
  // The weakest of the four numbers decides.
  const sure = weights.map(({ page, reader, against, both }) => Math.min(page, reader, against, both));
  const best = sure.indexOf(Math.max(...sure));
  return sure[best] > 0.5 ? best : -1;
}

async function pickParagraph(paragraphs, ask, more = {}) {
  const { where } = await judge(
    { page: numbered(paragraphs) },
    { where: { ask, options: { ...Object.fromEntries(paragraphs.map((text, i) => [i + 1, text.slice(0, 400)])), ...more } } },
  );
  const [top] = Object.entries(where).sort((a, b) => b[1] - a[1]);
  return Number(top[0]) - 1;
}

/** The index of the one paragraph that settles a mix-up. */
export const paragraphFor = (paragraphs, { q, page }) =>
  pickParagraph(
    paragraphs,
    `A reader needs to reread the one paragraph that answers this: ${q} The answer is: ${page} Which paragraph says so most directly?`,
  );

/** The index of the paragraph that answers Bittu's question, or -1 if the page does not say. */
export const paragraphAnswering = (paragraphs, question) =>
  pickParagraph(
    paragraphs,
    `A child asked a reader this question about the page, and the reader has forgotten the answer: "${question}" Which paragraph gives the answer most directly?`,
    { 0: 'None of them. The page does not answer it.' },
  );
