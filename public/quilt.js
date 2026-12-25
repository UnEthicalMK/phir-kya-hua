// Bittu's godhri: a patchwork quilt of block prints, held together with running
// stitches.

const INDIGO = '#23395b';
const MADDER = '#a63d2f';
const TURMERIC = '#dc9a26';
const KHADI = '#ead9b8';
const LEAF = '#4b6e50';
const ROSE = '#c67a66';
const WINE = '#64233a';

const many = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const grid = (step, draw) =>
  many(100 / step, (row) => many(100 / step, (col) => draw((col + 0.5) * step, (row + 0.5) * step, row, col)));

// Each print fills a square of 100 by 100.
const sprig = (ink) =>
  grid(50, (x, y) =>
    `<g transform="translate(${x} ${y + 2})" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" fill="${ink}"><path d="M0 15V-4" fill="none"/><circle cy="-11" r="5.2" stroke="none"/><path d="M0 9Q-12 7-12-3Q-2-1 0 9ZM0 9Q12 7 12-3Q2-1 0 9Z" stroke="none"/></g>`);

const bandhani = (ink) =>
  grid(20, (x, y, row, col) => `<circle cx="${x}" cy="${y}" r="${(row + col) % 2 ? 2.4 : 4.6}" fill="${ink}"/>`);

const flower = (ink, heart) =>
  `<g transform="translate(50 50)" fill="${ink}">${many(8, (i) => `<ellipse cy="-25" rx="8" ry="14" transform="rotate(${i * 45})"/>`)}<circle r="8" fill="${heart}"/></g>${[[8, 8], [92, 8], [8, 92], [92, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${ink}"/>`).join('')}`;

const waves = (ink) =>
  `<g fill="none" stroke="${ink}" stroke-width="5">${many(6, (i) => `<path d="M-5 ${i * 20 - 2}L20 ${i * 20 + 10}L45 ${i * 20 - 2}L70 ${i * 20 + 10}L105 ${i * 20 - 4}"/>`)}</g>`;

const kairi = (ink, heart) =>
  `<g transform="translate(50 54) rotate(-14)"><path d="M-2 32C-28 32-32 4-14-10C0-21 14-22 11-38C32-26 34 4 22 20C16 28 8 32-2 32Z" fill="${ink}"/><path d="M-2 21C-16 21-18 5-8-1C0-6 9-7 13-14C20-4 19 8 13 14C9 19 4 21-2 21Z" fill="none" stroke="${heart}" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/></g>`;

const jaali = (ink) =>
  `<g fill="none" stroke="${ink}" stroke-width="3">${grid(50, (x, y) => `<path d="M${x} ${y - 22}L${x + 22} ${y}L${x} ${y + 22}L${x - 22} ${y}Z"/><circle cx="${x}" cy="${y}" r="5" fill="${ink}" stroke="none"/>`)}</g>`;

const kantha = (ink) =>
  `<g stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 8">${many(6, (i) => `<path d="M8 ${i * 16 + 10}H94" stroke-dashoffset="${i % 2 ? 7 : 0}"/>`)}</g>`;

const PATCHES = [
  [INDIGO, sprig(KHADI)],
  [TURMERIC, kairi(MADDER, KHADI)],
  [WINE, bandhani(TURMERIC)],
  [LEAF, jaali(KHADI)],
  [KHADI, flower(MADDER, TURMERIC)],
  [ROSE, kantha(KHADI)],
  [MADDER, waves(KHADI)],
];

const EDGE = 'M-20 44 C260 44 420 6 600 6 C780 6 940 44 1220 44';

export function drawQuilt(element) {
  const patches = many(7, (row) =>
    many(13, (col) => {
      const [cloth, print] = PATCHES[(col * 5 + row * 3) % PATCHES.length];
      return `<g transform="translate(${col * 100 - 50} ${row * 100 + 34})"><rect width="100.5" height="100.5" fill="${cloth}"/><g opacity=".8">${print}</g><rect x="5" y="5" width="90" height="90" rx="3" fill="none" stroke="#fff4dc" stroke-width="2.2" stroke-dasharray="8 6" stroke-linecap="round" opacity=".65"/></g>`;
    }),
  );
  element.innerHTML = `
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="cloth"><path d="${EDGE} V720 H-20Z"/></clipPath>
        <linearGradient id="night" x2="0" y2="1"><stop offset=".08" stop-color="#101a30" stop-opacity=".12"/><stop offset=".75" stop-color="#101a30" stop-opacity=".62"/></linearGradient>
      </defs>
      <g clip-path="url(#cloth)">
        ${patches}
        <rect width="1240" height="720" x="-20" fill="url(#night)"/>
        <path d="${EDGE}" fill="none" stroke="#101a30" stroke-width="96" opacity=".28"/>
        <path d="${EDGE}" fill="none" stroke="${KHADI}" stroke-width="84"/>
        <path d="${EDGE}" transform="translate(0 32)" fill="none" stroke="${MADDER}" stroke-width="3.4" stroke-dasharray="12 9" stroke-linecap="round"/>
        <path d="${EDGE}" transform="translate(0 10)" fill="none" stroke="${INDIGO}" stroke-width="2.4" stroke-dasharray="2 9" stroke-linecap="round" opacity=".6"/>
      </g>
    </svg>`;
}
