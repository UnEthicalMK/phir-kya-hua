// One turn: the reader has told Aryan something, and he has to react.

import { answerIn } from '../public/languages.js';
import { confusedLine, nextQuestion, noticeManner } from './child.js';
import { findPlaces, paragraphAnswering, paragraphFor, pickMixUp, weighPlaces } from './check.js';
import { onlySaid, script } from './text.js';

/**
 * @param {string[]} paragraphs  the page, one string per paragraph
 * @param {{asked: string, said: string}[]} turns  tonight so far: what Aryan
 *   asked and what the reader said, as it was spoken. The last one is new.
 * @param {string} spoken  the language Sarvam heard, such as "ta-IN"
 * @param {string} [chosen]  the language the reader picked for him. Without it, he answers in theirs.
 * @param {boolean} lookedBack  the reader has already looked at the page again
 *   tonight. Once is enough, so Aryan does not send them back any more.
 */
export async function listen({ paragraphs, turns, spoken, chosen = spoken, lookedBack = false }) {
  const told = answerIn(spoken);
  const lang = answerIn(chosen);
  const { asked } = turns.at(-1);

  // Finding the mix-up takes the longest, so it starts before anybody knows if
  // there is one. Most tellings are right, and then nobody waits for it.
  const mixUp = lookedBack ? null : findMixUp(paragraphs, script(turns), lang, told);
  mixUp?.catch(() => {});

  const [{ doing, clashes, ended }, next] = await Promise.all([
    noticeManner(paragraphs, turns),
    nextQuestion(lang, told, turns),
  ]);

  let look = null;
  if (!lookedBack && doing === 'telling' && clashes) look = await mixUp;
  if (!lookedBack && doing === 'forgot' && asked) {
    const para = await paragraphAnswering(paragraphs, asked);
    if (para >= 0) look = { why: 'forgot', para, line: null };
  }
  return { lang, doing, clashes, ended, look, next };
}

/** The clearest mix-up: the paragraph to reread, his confused line, and what it was about. Or null. */
async function findMixUp(paragraphs, telling, lang, told) {
  const places = await findPlaces(paragraphs, telling);
  if (!places.length) return null;

  const prepare = async (place) => {
    const [para, line] = await Promise.all([
      paragraphFor(paragraphs, place),
      confusedLine(lang, told, telling, { q: place.q, reader: place.reader, bit: onlySaid(place) }),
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
