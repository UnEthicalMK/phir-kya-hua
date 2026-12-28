// The picture on top of the README. Aryan looks over his quilt at night, blinks,
// and asks his question in every Indian language that he speaks. The code of the
// app draws him, so he looks the same in both places.

import { attributes, face, HANDS, HEAD } from '../public/face.js';
import { LINES } from '../public/lines.js';
import { patch, quilt, squares } from '../public/quilt.js';

const WIDTH = 1200;
const HEIGHT = 536;

// Where the quilt starts. His hands hold it there.
const EDGE = 354;
const ARYAN = `translate(${WIDTH / 2 - 171} ${EDGE - 262 * 0.95}) scale(0.95)`;

const QUESTIONS = Object.entries(LINES.ask_next).filter(([lang]) => lang !== 'en-IN');
const SECONDS = 3; // for each of them

// The first letters of eight pages.
const LETTERS = ['ह', 'அ', 'গ', 'T', 'మ', 'ക', 'ਸ', 'ಚ'];

const STYLE = `
  .cloth { fill: #f5ead6; }
  .indian { font-family: 'Baloo 2', 'Nirmala UI', system-ui, sans-serif; font-weight: 700; stroke: none; }
  .latin { font-family: Georgia, serif; stroke-width: 1.6px; }
  .bubble { font-family: 'Baloo 2', 'Nirmala UI', system-ui, sans-serif; text-anchor: middle; }
  .star { animation: twinkle 5s calc(var(--nth) * -0.7s) infinite alternate ease-in-out; }
  .ask { opacity: 0; animation: ask ${QUESTIONS.length * SECONDS}s calc((var(--nth) - ${QUESTIONS.length}) * ${SECONDS}s) infinite; }
  .ask:first-of-type { opacity: 1; }
  [data-part='eye'] { animation: blink 4.6s infinite; }
  [data-part='body'] { animation: breathe 2.8s infinite alternate ease-in-out; }
  @keyframes twinkle { 60% { opacity: 0.6; } to { opacity: 0.15; } }
  @keyframes ask { 0%, ${95 / QUESTIONS.length}% { opacity: 1; } ${100 / QUESTIONS.length}%, 99% { opacity: 0; } to { opacity: 1; } }
  @keyframes blink { 0%, 96%, to { transform: none; } 98% { transform: scaleY(0.09); } }
  @keyframes breathe { from { transform: translateY(1.6px); } to { transform: translateY(-1.6px); } }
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

// These numbers spread the stars well, and leave room for the moon.
const stars = Array.from({ length: 36 }, (_, i) => {
  const [x, y] = [(i * 611) % WIDTH, (i * i * 83 + i * 235) % (EDGE - 20)];
  return `<circle class="star" style="--nth:${i}" cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.5}" fill="#fff3d6" opacity="0.6"/>`;
});

const questions = QUESTIONS.map(
  ([lang, says], i) => `<text class="ask" style="--nth:${i}" lang="${lang}" x="600" y="78" font-size="46" font-weight="700" fill="#2b1f22">${says}</text>`,
);

const places = squares(LETTERS.length, WIDTH, 228);
const patches = places.map(({ x, y, size, look }, i) => patch({ letter: LETTERS[i], look }, `x="${x}" y="${y}" width="${size}" height="${size}"`));

export const PICTURE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="Aryan looks over his quilt at night and asks: Phir kya hua?">
  <style>${STYLE}</style>
  <defs>
    <radialGradient id="night" cx="0.5" cy="0.4" r="0.7"><stop stop-color="#3c5189"/><stop offset="1" stop-color="#1a2442"/></radialGradient>
    <clipPath id="frame"><rect width="${WIDTH}" height="${HEIGHT}" rx="28"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${WIDTH}" height="${EDGE + 60}" fill="url(#night)"/>
    ${stars.join('')}
    <path d="M1036 58A42 42 0 1 0 1082 112A38 38 0 0 1 1036 58Z" fill="#ffe3a1"/>
    <g transform="${ARYAN}">${still('waiting')}</g>
    <g class="bubble">
      <path d="M425 22H775A30 30 0 0 1 805 52V102A30 30 0 0 1 775 132H682C670 136 664 145 665 158C655 151 650 142 648 132H425A30 30 0 0 1 395 102V52A30 30 0 0 1 425 22Z" fill="#fffaf0"/>
      ${questions.join('')}
      <text x="600" y="115" font-size="20" fill="#6e5f59">Then what happened?</text>
    </g>
    <g transform="translate(0 ${EDGE})">${quilt(WIDTH, HEIGHT - EDGE, places[0], patches.join(''))}</g>
    <g transform="${ARYAN}">${HANDS}</g>
  </g>
</svg>`;
