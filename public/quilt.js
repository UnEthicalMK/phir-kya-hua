// Aryan's quilt. It is plain cloth at first, held together with running stitches.
// Every page you tell him adds a patch, so it is your reading that colours it.

import { titleOf } from './patches.js';

const SEAM = '#e0cfaa';
const MADDER = '#b1402e';
const THREAD = '#fff6e3';

const many = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const grid = (step, draw) =>
  many(100 / step, (row) => many(100 / step, (col) => draw((col + 0.5) * step, (row + 0.5) * step, row, col)));

// Block prints. Each one fills a square of 100 by 100, in the colour of the thread.
const sprig = grid(50, (x, y) =>
  `<g transform="translate(${x} ${y + 2})" stroke-width="2.6"><path d="M0 15V-4" fill="none"/><circle cy="-11" r="5.2" stroke="none"/><path d="M0 9Q-12 7-12-3Q-2-1 0 9ZM0 9Q12 7 12-3Q2-1 0 9Z" stroke="none"/></g>`);

const bandhani = grid(20, (x, y, row, col) => `<circle cx="${x}" cy="${y}" r="${(row + col) % 2 ? 2.4 : 4.6}" stroke="none"/>`);

const flower = `<g transform="translate(50 50)" stroke="none">${many(8, (i) => `<ellipse cy="-31" rx="9" ry="16" transform="rotate(${i * 45})"/>`)}</g>`;

const waves = `<g fill="none" stroke-width="5">${many(6, (i) => `<path d="M-5 ${i * 20 - 2}L20 ${i * 20 + 10}L45 ${i * 20 - 2}L70 ${i * 20 + 10}L105 ${i * 20 - 4}"/>`)}</g>`;

const kairi = grid(50, (x, y) =>
  `<path transform="translate(${x} ${y + 2}) rotate(-14) scale(0.58)" d="M-2 32C-28 32-32 4-14-10C0-21 14-22 11-38C32-26 34 4 22 20C16 28 8 32-2 32Z" stroke="none"/>`);

const jaali = `<g fill="none" stroke-width="3">${grid(50, (x, y) => `<path d="M${x} ${y - 22}L${x + 22} ${y}L${x} ${y + 22}L${x - 22} ${y}Z"/>`)}</g>`;

const kantha = `<g fill="none" stroke-width="3" stroke-dasharray="7 8">${many(6, (i) => `<path d="M8 ${i * 16 + 10}H94" stroke-dashoffset="${i % 2 ? 7 : 0}"/>`)}</g>`;

const LOOKS = [
  ['#2f4a7c', sprig],
  ['#c77f1c', kairi],
  ['#7a2c48', bandhani],
  ['#4c7a57', jaali],
  ['#b1402e', waves],
  ['#2f7c86', flower],
  ['#c96a55', kantha],
];

/* The cloth */

// Room above the patches for the hem, and below them for a line of text.
const HEM = 58;
const FOOT = 66;

// Patches get smaller as the quilt fills up, down to what a finger can still touch.
const SIZES = [104, 88, 76, 64, 54, 46];

/**
 * The squares for this many patches, from the middle outwards, in pixels.
 * All of them have the same size, the biggest one that leaves room for every patch.
 */
export function squares(count, width, height) {
  const room = { wide: Math.min(width - 24, 900), tall: height - HEM - FOOT };
  const fits = (size) => ({ size, cols: Math.floor(room.wide / size), rows: Math.max(1, Math.floor(room.tall / size)) });
  const grids = SIZES.map(fits);
  const { size, cols, rows } = grids.find((grid) => grid.cols * grid.rows >= count) ?? grids.at(-1);
  const left = (width - cols * size) / 2;
  const top = HEM + (room.tall - rows * size) / 2;

  const found = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const away = Math.hypot(col - (cols - 1) / 2, row - (rows - 1) / 2);
      found.push({ x: left + col * size, y: top + row * size, size, away, look: LOOKS[(col * 5 + row * 3) % LOOKS.length] });
    }
  }
  return found.sort((a, b) => a.away - b.away);
}

/** The upper edge of the quilt: over Aryan it lies a little higher than at the sides. */
const edge = (width, low) => `M-20 ${low}C${width * 0.22} ${low} ${width * 0.35} 0 ${width / 2} 0S${width * 0.78} ${low} ${width + 20} ${low}`;

/** A printed piece of cloth with the first letter of the page. */
function cloth([colour, print], letter) {
  const latin = /\p{Script=Latin}/u.test(letter);
  const size = latin ? 64 : [...letter].length > 2 ? 46 : 58;
  return `
    <rect width="100" height="100" fill="${colour}"/>
    <g fill="${THREAD}" stroke="${THREAD}" stroke-linecap="round" opacity="0.16">${print}</g>
    <text class="${latin ? 'latin' : 'indian'}" x="50" y="54" fill="${THREAD}" stroke="${THREAD}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${letter}</text>`;
}

const STITCHES = `<rect x="6" y="6" width="88" height="88" rx="3" fill="none" stroke="${THREAD}" stroke-width="2.2" stroke-dasharray="8 6" stroke-linecap="round" opacity="0.8"/>`;

/** One patch as a drawing of its own. `at` says where, if it is part of a bigger one. */
export const patch = ({ letter, look }, at = '') =>
  `<svg ${at} viewBox="0 0 100 100" aria-hidden="true">${cloth(look, letter)}${STITCHES}</svg>`;

/** Six stitches on each side, one after the other, and the needle that makes them. */
const SEWING = `
  <g fill="none" stroke="${THREAD}" stroke-width="2.6" stroke-linecap="round">
    ${many(24, (i) => `<path class="stitch" style="--nth:${i}" d="M${8.5 + (i % 6) * 15} 6h8" transform="rotate(${Math.floor(i / 6) * 90} 50 50)"/>`)}
  </g>
  <g class="needle" fill="none" stroke-linecap="round">
    <path d="M-4 1Q-20 18-38 6" stroke="${MADDER}" stroke-width="1.8"/>
    <path d="M-4 1L38-7" stroke="#2b1f22" stroke-width="7" opacity="0.35"/>
    <path d="M-4 1L38-7" stroke="#f4f7fb" stroke-width="4"/>
  </g>`;

/** The whole quilt: its cloth, its hem, the seams between the squares, and what is sewn on them. */
export function quilt(width, height, { x, y, size }, sewn) {
  const outline = edge(width, Math.min(16 + width * 0.02, 40));
  const seams = many(Math.ceil(height / size) + 1, (i) => `M0 ${(y % size) + i * size}H${width}`)
    + many(Math.ceil(width / size) + 1, (i) => `M${(x % size) + i * size} 0V${height}`);
  return `
    <clipPath id="cloth"><path d="${outline}V${height}H-20Z"/></clipPath>
    <g clip-path="url(#cloth)">
      <rect class="cloth" width="${width}" height="${height}"/>
      <path class="seams" d="${seams}" fill="none" stroke="${SEAM}" stroke-width="1.4" stroke-dasharray="5 5" stroke-linecap="round"/>
      <path class="hem" d="${outline}" transform="translate(0 14)" fill="none" stroke="${MADDER}" stroke-width="2" stroke-dasharray="7 6" stroke-linecap="round"/>
      <g class="yours">${sewn}</g>
    </g>`;
}

/** Puts every patch on a square. When all squares are taken, a new patch goes over the oldest one. */
function layOut(patches) {
  const places = squares(patches.length, innerWidth, innerHeight * 0.6);
  const first = Math.max(0, patches.length - places.length);
  const yours = patches.slice(first).map(({ letter }, i) => ({ letter, nth: first + i, ...places[(first + i) % places.length] }));
  return { yours, corner: places[0] };
}

/**
 * Draws the quilt with your patches on it. If he is sewing, the newest one is
 * sewn on while you watch, and the promise resolves when that is done.
 */
export async function drawQuilt(element, patches, isSewing = false) {
  // It is as long as the screen, so that it never ends while it slides up or down.
  const [width, height] = [innerWidth, innerHeight];
  const { yours, corner } = layOut(patches);

  const sewn = yours.map(({ letter, nth, x, y, size, look }) => {
    const fresh = isSewing && nth === patches.length - 1;
    // A fresh patch comes out of his hands.
    const from = fresh ? ` class="fresh" style="--x:${((width / 2 - x) * 100) / size - 50}px;--y:${(-y * 100) / size}px"` : '';
    return `
      <g data-nth="${nth}" role="button" tabindex="0" transform="translate(${x} ${y}) scale(${size / 100})">
        <g${from}><g clip-path="url(#square)">${cloth(look, letter)}</g>${fresh ? SEWING : STITCHES}</g>
      </g>`;
  });

  element.innerHTML = `
    <svg width="${width}" height="${height}">
      <clipPath id="square"><path d="M0 0H100V100H0Z"/></clipPath>
      ${quilt(width, height, corner, sewn.join(''))}
    </svg>`;
  element.querySelectorAll('[data-nth]').forEach((patch) => patch.setAttribute('aria-label', titleOf(patches[patch.dataset.nth])));
  await Promise.allSettled(element.getAnimations({ subtree: true }).map(({ finished }) => finished));
}

/** The newest patches, small, for the first screen. */
export const newest = (patches, most) =>
  layOut(patches)
    .yours.slice(-most)
    .map((one) => patch(one))
    .join('');
