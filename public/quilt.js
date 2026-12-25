// Aryan's godhri: a patchwork quilt of block prints, held together with running
// stitches. Every page you tell him adds a patch of your own.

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

// The quilt in its own units. It is scaled to fill the screen below Aryan, and
// hangs over the bottom by a few pixels.
const [WIDTH, HEIGHT] = [1200, 700];
const [COLS, ROWS] = [13, 7];
const OVERHANG = 60;
const EDGE = 'M-20 44 C260 44 420 6 600 6 C780 6 940 44 1220 44';

const squareAt = (col, row) => ({ x: col * 100 - 50, y: row * 100 + 34, look: PATCHES[(col * 5 + row * 3) % PATCHES.length] });

const cloth = ([colour, print]) =>
  `<g clip-path="url(#square)"><rect width="100.5" height="100.5" fill="${colour}"/><g opacity=".8">${print}</g></g>`;

const stitches = (thread, opacity) =>
  `<rect x="5" y="5" width="90" height="90" rx="3" fill="none" stroke="${thread}" stroke-width="2.2" stroke-dasharray="8 6" stroke-linecap="round" opacity="${opacity}"/>`;

export function drawQuilt(element) {
  const squares = many(ROWS, (row) =>
    many(COLS, (col) => {
      const { x, y, look } = squareAt(col, row);
      return `<g transform="translate(${x} ${y})">${cloth(look)}${stitches('#fff4dc', 0.65)}</g>`;
    }),
  );
  element.innerHTML = `
    <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="cloth"><path d="${EDGE} V720 H-20Z"/></clipPath>
        <clipPath id="square"><path d="M0 0H100.5V100.5H0Z"/></clipPath>
        <linearGradient id="night" x2="0" y2="1"><stop offset=".08" stop-color="#101a30" stop-opacity=".12"/><stop offset=".75" stop-color="#101a30" stop-opacity=".62"/></linearGradient>
      </defs>
      <g clip-path="url(#cloth)">
        ${squares}
        <rect width="1240" height="720" x="-20" fill="url(#night)"/>
        <g class="yours"></g>
        <path d="${EDGE}" fill="none" stroke="#101a30" stroke-width="96" opacity=".28"/>
        <path d="${EDGE}" fill="none" stroke="${KHADI}" stroke-width="84"/>
        <path d="${EDGE}" transform="translate(0 32)" fill="none" stroke="${MADDER}" stroke-width="3.4" stroke-dasharray="12 9" stroke-linecap="round"/>
        <path d="${EDGE}" transform="translate(0 10)" fill="none" stroke="${INDIGO}" stroke-width="2.4" stroke-dasharray="2 9" stroke-linecap="round" opacity=".6"/>
      </g>
    </svg>`;
}

/* Your own patches */

/**
 * The squares for your patches, in the order in which they fill up. It starts
 * next to the round button, where you can see them while you talk to him.
 */
export function places(width, height) {
  // The quilt covers the lower half of the screen.
  const scale = Math.max(width / WIDTH, (height / 2 + OVERHANG) / HEIGHT);
  const button = { y: 137 / scale, radius: 80 / scale };

  const found = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const square = squareAt(col, row);
      const aside = square.x + 50 - WIDTH / 2;
      if (Math.abs(aside) + 50 > width / scale / 2 || square.y + 100 > height / scale / 2) continue;
      const away = Math.hypot(aside, square.y + 50 - button.y);
      // His hands lie on the first row, and the button covers what is behind it.
      const covered = row === 0 || away < button.radius + 35;
      found.push({ ...square, away: covered ? away + WIDTH : away });
    }
  }
  return found.sort((a, b) => a.away - b.away);
}

/** A round piece of cloth with a wavy rim, and the first letter of the page. */
function badge(letter, piece, thread) {
  const size = [...letter].length > 2 ? 30 : 37;
  return `
    <g transform="translate(50 50)">
      <g fill="${piece}">${many(12, (i) => `<circle cy="-28" r="8.6" transform="rotate(${i * 30})"/>`)}<circle r="30"/></g>
      <circle r="28.5" fill="none" stroke="${thread}" stroke-width="1.8" stroke-dasharray="4 3.46" stroke-linecap="round" opacity=".75"/>
      <text y="2" fill="${thread}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${letter}</text>
    </g>`;
}

/** Six stitches on each side, one after the other, and the needle that makes them. */
const sewing = (thread) => `
  <g fill="none" stroke="${thread}" stroke-width="2.8" stroke-linecap="round">
    ${many(24, (i) => `<path class="stitch" style="--nth:${i}" d="M${8.5 + (i % 6) * 15} 5h8" transform="rotate(${Math.floor(i / 6) * 90} 50 50)"/>`)}
  </g>
  <g class="needle" fill="none" stroke-linecap="round">
    <path d="M-4 1Q-20 18-38 6" stroke="${thread}" stroke-width="1.8"/>
    <path d="M-4 1L38-7" stroke="#101a30" stroke-width="7" opacity=".45"/>
    <path d="M-4 1L38-7" stroke="#f4f7fb" stroke-width="4"/>
  </g>`;

/**
 * Puts your patches on the quilt. If he is sewing, the newest one is sewn on
 * while you watch, and the promise resolves when that is done.
 */
export async function showPatches(element, patches, isSewing = false) {
  const squares = places(innerWidth, innerHeight);
  // When every square is taken, a new patch goes over the oldest one.
  const first = Math.max(0, patches.length - squares.length);
  element.querySelector('.yours').innerHTML = patches
    .slice(first)
    .map(({ letter }, i) => {
      const { x, y, look } = squares[(first + i) % squares.length];
      const plain = look[0] === KHADI;
      const thread = plain ? MADDER : '#fff4dc';
      const fresh = isSewing && first + i === patches.length - 1;
      // A fresh patch comes out of his hands.
      const from = fresh ? ` class="fresh" style="--x:${WIDTH / 2 - x - 50}px;--y:${-y}px"` : '';
      return `
        <g transform="translate(${x} ${y})"><g${from}>
          ${cloth(look)}
          ${plain ? badge(letter, INDIGO, KHADI) : badge(letter, KHADI, MADDER)}
          ${fresh ? sewing(thread) : stitches(thread, 1)}
        </g></g>`;
    })
    .join('');
  await Promise.allSettled(element.getAnimations({ subtree: true }).map(({ finished }) => finished));
}
