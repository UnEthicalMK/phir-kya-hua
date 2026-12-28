// What Aryan looks like: the drawing, and what every mood does to it.
//
// Every face is a small set of numbers. `attributes` turns them into the
// drawing. The app moves him with it, and the picture on top of the README
// keeps him in one mood.

const FACES = {
  waiting: { smile: 0.8, width: 17 },
  listening: { tilt: -5, rise: 9, brows: 7, wide: 0.12, smile: 0.4, width: 11, open: 0.1 },
  thinking: { tilt: 5, rise: 2, gazeX: 0.7, gazeY: -0.9, browLeft: 8, browRight: 2, smile: -0.05, width: 9 },
  confused: { tilt: 10, rise: 8, gazeX: -0.2, browLeft: 12, browRight: -3, slant: 6, smile: -0.5, width: 11, curl: 1 },
  happy: { tilt: -4, rise: 18, brows: 8, joy: 1, smile: 1, width: 27, open: 0.7 },
  sleepy: { tilt: 5, rise: -8, lid: 0.52, brows: 2, slant: 7, smile: 0.35, width: 8 },
  asleep: { tilt: 11, rise: -18, sleep: 1, brows: -2, smile: 0.4, width: 9 },
  dreaming: { tilt: 8, sleep: 1, brows: 4, smile: 0.1, width: 9 },
};

const REST = {
  tilt: 0, rise: 0, lid: 0, wide: 0, gazeX: 0, gazeY: 0, brows: 0, browLeft: 0, browRight: 0, slant: 0,
  smile: 0, width: 16, open: 0, curl: 0, joy: 0, sleep: 0,
};

/** The numbers for a mood: waiting, listening, thinking, confused, happy, sleepy, asleep, or dreaming if he talks in his sleep. */
export const face = (mood) => ({ ...REST, ...FACES[mood] });

const SKIN = '#c58450';
const SHADE = '#a5683a';
const HAIR = '#2b1f22';
const INK = '#2b1a17';

// The tuft of hair, lying down and standing up as a question mark. Both have
// the same number of points, so one can turn into the other.
const TUFT = [178, 88, 175, 76, 178, 66, 187, 60, 193, 56, 200, 54, 207, 54, 212, 54, 217, 52, 221, 48];
const QUESTION = [184, 48, 184, 37, 200, 34, 202, 22, 204, 8, 189, -1, 176, 5, 169, 8, 166, 14, 166, 21];

/**
 * The outline of the tuft. It follows three curves that share their ends, with
 * the points in one list. Lying down it runs out in a tip, like hair does. As a
 * question mark (`curl` is 1) it is equally thick all the way.
 */
function tuftOutline(points, curl) {
  const STEPS = 8; // on each curve
  const LAST = 3 * STEPS;
  const [left, right] = [[], []];
  for (let i = 0; i <= LAST; i += 1) {
    const curve = Math.min(2, Math.floor(i / STEPS));
    const t = i / STEPS - curve;
    const [x0, y0, x1, y1, x2, y2, x3, y3] = points.slice(curve * 6, curve * 6 + 8);
    const at = (a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
    const ahead = (a, b, c, d) => (1 - t) ** 2 * (b - a) + 2 * (1 - t) * t * (c - b) + t ** 2 * (d - c);
    const [x, y] = [at(x0, x1, x2, x3), at(y0, y1, y2, y3)];
    const [dx, dy] = [ahead(x0, x1, x2, x3), ahead(y0, y1, y2, y3)];
    const hair = 8.5 * (1 - (i / LAST) ** 1.6);
    const half = Math.max(0.2, hair + (5.2 - hair) * curl) / Math.hypot(dx, dy);
    left.push(`${(x - dy * half).toFixed(1)} ${(y + dx * half).toFixed(1)}`);
    right.unshift(`${(x + dy * half).toFixed(1)} ${(y - dx * half).toFixed(1)}`);
  }
  return `M${[...left, ...right].join('L')}Z`;
}

/** His head and body, behind the quilt or the book. Everything that moves is a part with a name. */
export const HEAD = `
  <path d="M34 142 C28 112 52 96 84 102 C142 112 218 112 276 102 C308 96 332 112 326 142 C318 184 320 236 330 300 L30 300 C40 236 42 184 34 142Z" fill="#e9dec7"/>
  <g data-part="body">
    <path d="M92 340 C94 290 132 260 180 260 C228 260 266 290 268 340Z" fill="#e8a628"/>
    <g data-part="head">
      <g fill="${SKIN}"><circle cx="88" cy="206" r="18"/><circle cx="272" cy="206" r="18"/></g>
      <g fill="${SHADE}" opacity="0.55"><circle cx="87" cy="207" r="8.5"/><circle cx="273" cy="207" r="8.5"/></g>
      <path d="M180 96 C238 96 270 136 272 190 C274 244 234 278 180 278 C126 278 86 244 88 190 C90 136 122 96 180 96Z" fill="${SKIN}"/>
      <g fill="#e2694e" opacity="0.3"><ellipse cx="119" cy="236" rx="16" ry="10.5"/><ellipse cx="241" cy="236" rx="16" ry="10.5"/></g>
      <path d="M173.5 222 Q180 228 186.5 222" fill="none" stroke="${SHADE}" stroke-width="4.5" stroke-linecap="round"/>
      ${[146, 214].map((x) => `
      <g transform="translate(${x} 207)">
        <g data-part="eye">
          <clipPath id="lid${x}"><path data-part="lid"/></clipPath>
          <g clip-path="url(#lid${x})"><ellipse rx="12.5" ry="15.5" fill="${INK}"/><circle cx="4" cy="-6" r="4.6" fill="#fff"/></g>
        </g>
        <path data-part="joy" d="M-14 5 Q0 -15 14 5" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <path data-part="sleep" d="M-14 -1 Q0 12 14 -1" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
      </g>`).join('')}
      <path d="M92 196 C88 206 79 204 78 193 C70 122 114 74 181 74 C250 74 290 122 282 193 C281 204 272 206 268 196 C264 172 254 158 240 147 C231 140 225 133 221 124 C206 146 170 160 130 157 C110 162 97 176 92 196Z" fill="${HAIR}"/>
      <path data-part="tuft" fill="${HAIR}" stroke="${HAIR}" stroke-width="3" stroke-linejoin="round"/>
      <circle data-part="dot" cx="184" cy="63" r="6.5" fill="${HAIR}"/>
      <g fill="none" stroke="${HAIR}" stroke-width="6.5" stroke-linecap="round">
        <path data-part="browLeft" d="M132 181 Q145 174 158 179"/>
        <path data-part="browRight" d="M202 179 Q215 174 228 181"/>
      </g>
      <clipPath id="mouth"><path data-part="mouthClip"/></clipPath>
      <path data-part="mouth" fill="#6b2323" stroke="#6b2323" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <g clip-path="url(#mouth)">
        <ellipse data-part="tongue" cx="180" rx="15" ry="10" fill="#e2694e"/>
        <g data-part="teeth" fill="#fff8ea"><rect x="150" y="-6" width="25" height="12" rx="2.5"/><rect x="186" y="-6" width="26" height="12" rx="2.5"/></g>
      </g>
    </g>
  </g>`;

/** His hands, which hold the edge from the front. It is at 262 of 340 from the top. */
export const HANDS = [84, 276]
  .map(
    (x, side) => `
  <g transform="translate(${x} 262) rotate(${side ? 5 : -5})">
    <g fill="${SKIN}">${[-21, -7, 7, 21].map((dx, i) => `<rect x="${dx - 8}" y="${i % 3 ? -14 : -11}" width="16" height="${i % 3 ? 30 : 25}" rx="8"/>`).join('')}</g>
    <path d="M-14 -2V8M0 -4V10M14 -2V8" fill="none" stroke="${SHADE}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
  </g>`,
  )
  .join('');

/**
 * What a face does to every part of the drawing. Parts that he has twice, and
 * that differ, have a list with the left one first.
 *
 * @param blink   1 with his eyes shut
 * @param spoken  how loud he is right now, from 0 to 1
 * @param breath  how much higher he is than at rest
 */
export function attributes(numbers, { blink = 0, spoken = 0, breath = 0 } = {}) {
  const { tilt, rise, wide, gazeX, gazeY, lid, brows, browLeft, browRight, slant, curl, smile, width, joy, sleep } = numbers;

  const shut = Math.max(joy, sleep);
  const size = 1 + wide;
  const tall = size * Math.max(0.09, 1 - blink - shut * 1.1);

  // The outer corners hang lower. The other way round he would look cross.
  const lidEdge = -17 + 34 * lid;
  const lids = [9, -9].map((droop) => ({ d: `M-20 ${lidEdge + droop * lid}L20 ${lidEdge - droop * lid}V20H-20Z` }));

  const open = Math.max(numbers.open, spoken);
  const half = width * (1 - spoken * 0.25);
  const corner = 243 - smile * 4;
  const upper = 243 + smile * 8 - open * 6;
  const lower = 243 + smile * 8 + open * 40;
  const lips = `M${180 - half} ${corner} Q180 ${upper} ${180 + half} ${corner} Q180 ${lower} ${180 - half} ${corner}Z`;

  return {
    body: { transform: `translate(0 ${-(rise + breath + spoken * 4)})` },
    head: { transform: `rotate(${tilt} 180 262)` },
    eye: { transform: `translate(${gazeX * 7} ${gazeY * 7}) scale(${size} ${tall})`, opacity: shut > 0.8 ? 0 : 1 },
    lid: lids,
    joy: { opacity: joy > 0.7 ? 1 : 0 },
    sleep: { opacity: sleep > 0.7 ? 1 : 0 },
    browLeft: { transform: `translate(0 ${-(brows + browLeft)}) rotate(${-slant} 145 178)` },
    browRight: { transform: `translate(0 ${-(brows + browRight)}) rotate(${slant} 215 178)` },
    tuft: { d: tuftOutline(TUFT.map((point, i) => point + (QUESTION[i] - point) * curl), curl) },
    dot: { opacity: Math.min(1, Math.max(0, curl * 2 - 0.8)) },
    mouth: { d: lips },
    mouthClip: { d: lips },
    tongue: { cy: 250 + open * 15 },
    teeth: { transform: `translate(0 ${(corner + upper) / 2})`, opacity: smile > 0.6 && open > 0.3 ? 1 : 0 },
  };
}
