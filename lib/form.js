// Reads what the browser sends: the page, and what the reader said or typed.

import { LANGUAGES, nameOf, UNDERSTOOD } from '../public/languages.js';
import { chat, hear, judge, nameLanguage } from './sarvam.js';

const MOST_SOUND = 3_000_000; // 30 seconds of speech is well under 1 MB
const MOST_TYPED = 1000; // characters, about a minute of speech
const MOST_PAGE = 14_000; // characters, about four printed pages

/** A JSON list of strings. Returns null if it is anything else. */
function list(form, name, { most, size }) {
  try {
    const value = JSON.parse(form.get(name) ?? '[]');
    if (!Array.isArray(value) || value.length > most) return null;
    if (value.some((item) => typeof item !== 'string') || value.join('').length > size) return null;
    return value;
  } catch {
    return null;
  }
}

/** The page as { paragraphs, names }, or null. */
export function pageIn(form) {
  const paragraphs = list(form, 'paragraphs', { most: 60, size: MOST_PAGE });
  const names = list(form, 'names', { most: 50, size: 1500 });
  return paragraphs?.length && names ? { paragraphs, names } : null;
}

/** The night so far as [{ asked, said }], or null. The form has it as one list that takes turns. */
export function turnsIn(form) {
  const earlier = list(form, 'earlier', { most: 24, size: 12_000 });
  if (!earlier) return null;
  const turns = [];
  for (let i = 0; i + 1 < earlier.length; i += 2) turns.push({ asked: earlier[i], said: earlier[i + 1] });
  return turns;
}

/** A language code such as "ta-IN", or undefined. */
export function langIn(form, name) {
  const [lang] = String(form.get(name) ?? '').match(/^[a-z]{2,3}-IN$/) ?? [];
  return lang;
}

/** What the reader said, as { sound } or { typed }, or null if there is neither. */
export function tellingIn(form) {
  const typed = String(form.get('typed') ?? '').trim();
  if (typed) return { typed: typed.slice(0, MOST_TYPED) };
  const sound = form.get('telling');
  return sound instanceof Blob && sound.size > 0 && sound.size <= MOST_SOUND ? { sound } : null;
}

/** The telling in words, and its language. `spoken` is the language, if it is known already. */
export async function understand({ sound, typed }, names, spoken) {
  if (sound) return hear(sound, names, spoken);
  const lang = spoken ?? (await languageOf(typed));
  return { text: await inItsOwnScript(typed, lang, names), lang };
}

const inEnglishLetters = (typed) => !/[^\u0000-\u024f\u2000-\u206f]/.test(typed);

/** Sarvam's own language call is the surest for words in English letters, but it knows only 11 languages. */
async function languageOf(typed) {
  if (inEnglishLetters(typed)) return nameLanguage(typed);
  const options = Object.fromEntries(UNDERSTOOD.map((lang) => [lang, nameOf(lang)]));
  const { lang } = await judge({ text: typed }, { lang: { ask: 'Which language are these words in?', options } });
  return UNDERSTOOD.reduce((best, each) => (lang[each] > lang[best] ? each : best));
}

/**
 * Many people type Hindi or Tamil in English letters. Aryan has to use their
 * words when he asks back, and from "khilona" alone he once wrote "to feed".
 */
async function inItsOwnScript(typed, lang, names) {
  if (!inEnglishLetters(typed) || lang === 'en-IN' || !(lang in LANGUAGES)) return typed;
  const written = await chat({
    model: 'sarvam-105b-conversations',
    system: `This is ${LANGUAGES[lang]}, typed in English letters. Write the very same words in ${LANGUAGES[lang]} script. Change nothing else, and reply with the text only.${names.length ? ` It may have these names in it: ${names.join(', ')}.` : ''}`,
    user: typed,
    temperature: 0.1,
    maxTokens: 1500,
  });
  return written || typed;
}
