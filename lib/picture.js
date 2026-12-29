// The picture on top of the README. Aryan blinks, and asks his question in every
// Indian language that he speaks. The code of the app draws him, so he looks the
// same in both places.

import { attributes, face, HEAD, view } from '../public/face.js';
import { LINES } from '../public/lines.js';

const QUESTIONS = Object.entries(LINES.ask_next).filter(([lang]) => lang !== 'en-IN');
const SECONDS = 3; // for each of them

const STYLE = `
  text { font-family: 'Anek Latin', 'Nirmala UI', system-ui, sans-serif; }
  .ask { opacity: 0; animation: ask ${QUESTIONS.length * SECONDS}s calc((var(--nth) - ${QUESTIONS.length}) * ${SECONDS}s) infinite; }
  .ask:first-of-type { opacity: 1; }
  [data-part='eye'] { animation: blink 4.6s infinite; }
  @keyframes ask { 0%, ${95 / QUESTIONS.length}% { opacity: 1; } ${100 / QUESTIONS.length}%, 99% { opacity: 0; } to { opacity: 1; } }
  @keyframes blink { 0%, 96%, to { transform: none; } 98% { transform: scaleY(0.09); } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }`;

/** Aryan in one mood. */
function still(mood) {
  const looks = attributes(face(mood));
  const drawn = {};
  return HEAD.replace(/data-part="(\w+)"/g, (part, name) => {
    drawn[name] = (drawn[name] ?? -1) + 1;
    const look = looks[name][drawn[name]] ?? looks[name];
    return `${part} ${Object.entries(look).map(([key, value]) => `${key}="${value}"`).join(' ')}`;
  });
}

const questions = QUESTIONS.map(
  ([lang, says], i) => `<text class="ask" style="--nth:${i}" lang="${lang}" x="520" y="188" font-size="62" font-weight="700" fill="#17181c">${says}</text>`,
);

export const PICTURE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360" role="img" aria-label="Aryan asks: Phir kya hua?">
  <style>${STYLE}</style>
  <clipPath id="round"><circle cx="340" cy="180" r="120"/></clipPath>
  <rect x="1" y="1" width="1198" height="358" rx="20" fill="#fff" stroke="#dfe1e6" stroke-width="2"/>
  <g clip-path="url(#round)">
    <rect x="220" y="60" width="240" height="240" fill="#e4e8f0"/>
    <svg x="220" y="60" width="240" height="240" viewBox="${view()}">${still('waiting')}</svg>
  </g>
  ${questions.join('')}
  <text x="520" y="238" font-size="28" fill="#5d6068">Then what happened?</text>
</svg>`;
