// What Bittu has forgotten by tomorrow, and whether you can remind him.
//
// Bringing a story back to mind after a night, three days and a week is what
// makes it stay. So he does not forget at random. If one bit sent you back to
// the page, that is the one. Otherwise it is something you told him that the
// story would make no sense without.

import { askIn } from './bittu.js';
import { paragraphFor } from './check.js';
import { chat, judge } from './sarvam.js';
import { numbered, script } from './text.js';

const FACTS = `You help a small child who listened to somebody retell a page from memory. The retelling may be in any Indian language or English. Tomorrow the child will have forgotten one thing that he was told, and will ask about it. Choose the 2 things that the reader SAID and the page confirms, and that matter most: what somebody did, who did it, or why. The most important first. For each write in simple English: q = one short question about it, which names the people and things it is about and does not give its answer away; a = the answer, at most 8 words. Reply with JSON only: {"facts":[{"q":"Why did the prince give the ring back?","a":"Because it belonged to the maid."}]}`;

/** Reads the list of facts out of a reply. A broken reply counts as an empty list. */
export function parseFacts(reply) {
  try {
    const { facts } = JSON.parse(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1));
    const filled = (value) => typeof value === 'string' && value.trim() !== '';
    return facts
      .filter((fact) => filled(fact?.q) && filled(fact.a))
      .slice(0, 2)
      .map(({ q, a }) => ({ q, a }));
  } catch {
    return [];
  }
}

/** What the reader told him that matters most, if the page says so too. */
async function toldAndTrue(paragraphs, telling) {
  const reply = await chat({
    model: 'sarvam-105b-conversations',
    system: FACTS,
    user: `THE PAGE\n${numbered(paragraphs)}\n\nTHE RETELLING\n${telling}`,
    temperature: 0.1,
    maxTokens: 300,
  });
  const facts = parseFacts(reply);
  if (!facts.length) return null;

  const questions = Object.fromEntries(
    facts.map(({ q, a }, i) => [
      i,
      {
        ask: `According to this text, which may be in any Indian language: ${q}`,
        options: { this: a, none: 'It does not say, or says something else.' },
      },
    ]),
  );
  const [page, told] = await Promise.all([
    judge({ text: paragraphs.join('\n') }, questions),
    judge({ text: telling }, questions),
  ]);
  const onPage = facts.filter((_, i) => page[i].this > 0.5);
  return onPage.find((fact) => told[facts.indexOf(fact)].this > 0.5) ?? onPage[0] ?? null;
}

/**
 * The bit he will ask about again, or null if there is nothing worth asking.
 * @param {{q: string, a: string}} [about]  what sent the reader back to the page tonight
 * @returns {Promise<{para: number, line: object} | null>}
 */
export async function forget({ paragraphs, names, turns, lang, about }) {
  const bit = about ?? (await toldAndTrue(paragraphs, script(turns)));
  if (!bit) return null;
  const [para, line] = await Promise.all([
    paragraphFor(paragraphs, { q: bit.q, page: bit.a }),
    askIn(lang, bit.q, names),
  ]);
  return line && { para, line };
}

/**
 * How the reader's reminder fits the page:
 *   right, wrong
 *   forgot   they do not remember it either
 *   aside    they talk about something else
 */
export async function reminded(paragraphs, { asked, said }) {
  const { took } = await judge(
    { page: numbered(paragraphs), child_asked: asked, speaker_says: said },
    {
      took: {
        ask: 'A small child has forgotten something about this page and asks the speaker. How does speaker_says answer the question?',
        options: {
          right: 'The way the page does, even if it is short, partial or in other words.',
          wrong: 'With another person, thing, place or reason than the page gives.',
          forgot: 'It only says that the speaker does not remember or does not know.',
          aside: 'It does not answer the question. It is about something else.',
        },
      },
    },
  );
  // When he is not sure, he believes you.
  if (took.wrong > 0.6) return 'wrong';
  if (took.forgot > 0.5) return 'forgot';
  if (took.aside > 0.5) return 'aside';
  return 'right';
}
