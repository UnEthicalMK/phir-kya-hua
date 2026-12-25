// One turn: the reader has told Bittu something, and he has to react.

import { answerIn, confusedLine, nextQuestion, noticeManner } from './bittu.js';
import { findPlaces, paragraphAnswering, paragraphFor, pickMixUp, weighPlaces } from './check.js';
import { onlySaid, script } from './text.js';

/**
 * @param {string[]} paragraphs  the page, one string per paragraph
 * @param {{asked: string, said: string}[]} turns  tonight so far: what Bittu
 *   asked and what the reader said, as it was spoken. The last one is new.
 * @param {string} lang  the language Sarvam heard, such as "ta-IN"
 * @param {boolean} lookedBack  the reader has already looked at the page again
 *   tonight. Once is enough, so Bittu does not send them back any more.
 */
export async function listen({ paragraphs, turns, lang, lookedBack = false }) {
  const speaks = answerIn(lang);
  const { asked } = turns.at(-1);

  // Finding the mix-up takes the longest, so it starts before anybody knows if
  // there is one. Most tellings are right, and then nobody waits for it.
  const mixUp = lookedBack ? null : findMixUp(paragraphs, script(turns), speaks);
  mixUp?.catch(() => {});

  const [{ doing, clashes, ended }, next] = await Promise.all([
    noticeManner(paragraphs, turns),
    nextQuestion(speaks, turns),
  ]);

  let look = null;
  if (!lookedBack && doing === 'telling' && clashes) look = await mixUp;
  if (!lookedBack && doing === 'forgot' && asked) {
    const para = await paragraphAnswering(paragraphs, asked);
    if (para >= 0) look = { why: 'forgot', para, line: null };
  }
  return { lang: speaks, doing, clashes, ended, look, next };
}

/** The clearest mix-up: the paragraph to reread, his confused line, and what it was about. Or null. */
async function findMixUp(paragraphs, telling, lang) {
  const places = await findPlaces(paragraphs, telling);
  if (!places.length) return null;

  const prepare = async (place) => {
    const [para, line] = await Promise.all([
      paragraphFor(paragraphs, place),
      confusedLine(lang, telling, { q: place.q, reader: place.reader, bit: onlySaid(place) }),
    ]);
    return { why: 'mixed_up', para, line, about: { q: place.q, a: place.page } };
  };

  // The first place is nearly always the one, so its paragraph and line are
  // prepared while Prism is still weighing. That saves half a second.
  const [weights, first] = await Promise.all([weighPlaces(paragraphs, telling, places), prepare(places[0])]);
  const i = pickMixUp(weights);
  if (i < 0) return null;
  return i === 0 ? first : prepare(places[i]);
}
