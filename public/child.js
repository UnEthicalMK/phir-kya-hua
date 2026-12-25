// Draws Aryan and moves his face.
//
// Every face is a small set of numbers. Changing the mood changes the targets,
// and springs carry the drawing there, so his hair and head overshoot a little,
// the way a six-year-old does everything.

const FACES = {
  waiting: { smile: 0.85, width: 20 },
  listening: { tilt: -5, rise: 9, brows: 7, smile: 0.35, width: 13, open: 0.1 },
  thinking: { tilt: 5, rise: 2, gazeX: 0.55, gazeY: -0.75, browLeft: 9, browRight: 1, smile: -0.1, width: 10 },
  confused: { tilt: 10, rise: 8, browLeft: 15, browRight: -5, slant: 5, smile: -0.55, width: 13, curl: 1 },
  happy: { tilt: -4, rise: 20, brows: 10, joy: 1, smile: 1, width: 30, open: 0.72 },
  sleepy: { tilt: 5, rise: -8, lid: 0.58, brows: 4, smile: 0.1, width: 9 },
  asleep: { tilt: 11, rise: -20, sleep: 1, brows: -2, smile: 0.3, width: 11 },
};

const REST = {
  tilt: 0, rise: 0, lid: 0, gazeX: 0, gazeY: 0, brows: 0, browLeft: 0, browRight: 0, slant: 0,
  smile: 0, width: 16, open: 0, curl: 0, joy: 0, sleep: 0,
};

// The tuft of hair, lying down and standing up as a question mark. Both have
// the same number of points, so one can turn into the other.
const TUFT = [182, 92, 180, 80, 184, 70, 194, 64, 201, 60, 210, 60, 217, 65, 219, 67, 220, 69, 221, 72];
const QUESTION = [184, 64, 184, 50, 203, 47, 206, 32, 209, 15, 190, 5, 175, 11, 166, 15, 162, 22, 162, 31];

const HEAD = `
  <g class="pillow">
    <path d="M58 118 C110 96 250 96 302 118 C330 130 338 176 330 222 C326 262 318 300 300 330 L60 330 C42 300 34 262 30 222 C22 176 30 130 58 118Z" fill="#dccba6"/>
    <path d="M70 132 C118 112 242 112 290 132 C314 142 320 180 314 220 M70 132 C46 142 40 180 46 220" fill="none" stroke="#b5402f" stroke-width="3" stroke-dasharray="9 8" stroke-linecap="round" opacity=".55"/>
  </g>
  <g data-part="body">
    <path d="M96 340 C98 288 132 262 180 262 C228 262 262 288 264 340Z" fill="#e8a628"/>
    <path d="M152 268 Q180 296 208 268" fill="none" stroke="#b5402f" stroke-width="6" stroke-linecap="round"/>
    <g data-part="head">
      <g fill="#b0733f"><circle cx="91" cy="198" r="20"/><circle cx="269" cy="198" r="20"/></g>
      <g fill="#94592c"><circle cx="92" cy="199" r="10"/><circle cx="268" cy="199" r="10"/></g>
      <path d="M180 102 C234 102 267 138 268 184 C269 234 233 276 180 276 C127 276 91 234 92 184 C93 138 126 102 180 102Z" fill="#c4874f"/>
      <g fill="#d4614a" opacity=".32"><ellipse cx="119" cy="229" rx="16" ry="10"/><ellipse cx="241" cy="229" rx="16" ry="10"/></g>
      <path d="M173 215 Q180 222 187 215" fill="none" stroke="#94592c" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="250" cy="208" r="4" fill="#1c1517"/>
      <g data-part="eyes">
        ${[148, 212].map((x) => `
        <g transform="translate(${x} 193)">
          <g data-part="eye">
            <clipPath id="eye${x}"><ellipse rx="21" ry="23"/></clipPath>
            <ellipse rx="21" ry="23" fill="#fff8ea"/>
            <g clip-path="url(#eye${x})">
              <g data-part="iris"><circle r="16" fill="#3a2114"/><circle r="9" fill="#150c09"/><circle cx="-5" cy="-6" r="4.8" fill="#fff"/><circle cx="5" cy="5" r="2.2" fill="#fff" opacity=".8"/></g>
              <g data-part="lid"><rect x="-24" y="-52" width="48" height="52" fill="#b87a44"/><path d="M-24 0H24" stroke="#1c1517" stroke-width="5"/></g>
            </g>
            <path d="M-21 -3 C-20 -30 20 -30 21 -3" fill="none" stroke="#1c1517" stroke-width="5" stroke-linecap="round"/>
          </g>
          <path data-part="joy" d="M-18 6 Q0 -20 18 6" fill="none" stroke="#1c1517" stroke-width="6.5" stroke-linecap="round"/>
          <path data-part="sleep" d="M-18 0 Q0 15 18 0" fill="none" stroke="#1c1517" stroke-width="6" stroke-linecap="round"/>
        </g>`).join('')}
      </g>
      <path d="M86 192 C74 122 120 80 184 82 C248 80 288 124 274 192 C270 172 264 158 254 148 C246 157 233 155 227 143 C215 157 197 157 189 141 C177 157 155 157 147 143 C135 157 118 157 109 151 C98 162 90 176 86 192Z" fill="#231a1d"/>
      <path d="M118 122 Q138 100 168 97 M232 104 Q250 114 258 130" fill="none" stroke="#4a3a3d" stroke-width="5" stroke-linecap="round"/>
      <g fill="none" stroke="#231a1d" stroke-linecap="round" stroke-linejoin="round">
        <path d="M164 88 Q156 72 146 70" stroke-width="9"/>
        <path d="M206 88 Q216 76 228 80" stroke-width="8"/>
        <path data-part="tuft" stroke-width="13"/>
      </g>
      <circle data-part="dot" cx="184" cy="78" r="7.5" fill="#231a1d"/>
      <g fill="none" stroke="#231a1d" stroke-width="8.5" stroke-linecap="round">
        <path data-part="browLeft" d="M129 164 Q146 154 164 161"/>
        <path data-part="browRight" d="M196 161 Q214 154 231 164"/>
      </g>
      <clipPath id="mouth"><path data-part="mouthClip"/></clipPath>
      <path data-part="mouth" fill="#5c1a1c" stroke="#6b2a20" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <g clip-path="url(#mouth)">
        <ellipse data-part="tongue" cx="180" rx="15" ry="10" fill="#d4614a"/>
        <g data-part="teeth" fill="#fff8ea"><rect x="161" y="-4" width="14" height="11" rx="3.5"/><rect x="187" y="-4" width="12" height="10" rx="3.5"/></g>
      </g>
    </g>
  </g>`;

const HANDS = [84, 276]
  .map(
    (x, side) => `
  <g transform="translate(${x} 262) rotate(${side ? 5 : -5})">
    <g fill="#c4874f" stroke="#94592c" stroke-width="2.5">
      ${[-24, -9, 6, 21].map((dx, i) => `<rect x="${dx - 7.5}" y="${i === 0 || i === 3 ? -11 : -14}" width="15" height="${i === 0 || i === 3 ? 27 : 32}" rx="7.5"/>`).join('')}
    </g>
  </g>`,
  )
  .join('');

const svg = (inside) => `<svg viewBox="0 0 360 340" aria-hidden="true" focusable="false">${inside}</svg>`;

/**
 * Puts Aryan into two layers: his head goes behind the quilt or the book, and
 * his hands hold its edge from the front. The edge is at 262 of 340 from the top.
 */
export function drawChild(behind, front) {
  behind.innerHTML = svg(HEAD);
  front.innerHTML = svg(HANDS);
  const part = Object.fromEntries(
    [...behind.querySelectorAll('[data-part]')].map((element) => [element.dataset.part, element]),
  );
  const all = (name) => behind.querySelectorAll(`[data-part="${name}"]`);
  const eyes = { open: all('eye'), iris: all('iris'), lid: all('lid'), joy: all('joy'), sleep: all('sleep') };

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let target = { ...REST, ...FACES.waiting };
  const now = { ...target };
  const speed = Object.fromEntries(Object.keys(REST).map((key) => [key, 0]));
  let voice = 0;
  let spoken = 0;
  let nextBlink = 2000;
  let last = 0;

  function paint(time) {
    const blinkAge = time - nextBlink;
    if (blinkAge > 170) nextBlink = time + 1800 + Math.random() * 3800;
    const blink = blinkAge > 0 && !calm.matches ? Math.sin((Math.min(blinkAge, 170) / 170) * Math.PI) : 0;

    spoken += (voice - spoken) * 0.45;
    const breath = calm.matches ? 0 : Math.sin(time / 900) * 1.6;
    const { tilt, rise, curl, smile, width } = now;
    part.body.setAttribute('transform', `translate(0 ${-(rise + breath + spoken * 4)})`);
    part.head.setAttribute('transform', `rotate(${tilt} 180 262)`);

    const shut = Math.max(now.joy, now.sleep);
    eyes.open.forEach((eye) => {
      eye.setAttribute('transform', `scale(1 ${Math.max(0.02, 1 - shut * 1.1)})`);
      eye.setAttribute('opacity', shut > 0.8 ? 0 : 1);
    });
    eyes.joy.forEach((arc) => arc.setAttribute('opacity', now.joy > 0.7 ? 1 : 0));
    eyes.sleep.forEach((arc) => arc.setAttribute('opacity', now.sleep > 0.7 ? 1 : 0));
    eyes.iris.forEach((iris) => iris.setAttribute('transform', `translate(${now.gazeX * 9} ${now.gazeY * 10 + 1})`));
    eyes.lid.forEach((lid) =>
      lid.setAttribute('transform', `translate(0 ${-26 + 50 * Math.min(1, Math.max(now.lid, blink))})`),
    );

    part.browLeft.setAttribute('transform', `translate(0 ${-(now.brows + now.browLeft)}) rotate(${-now.slant} 146 160)`);
    part.browRight.setAttribute('transform', `translate(0 ${-(now.brows + now.browRight)}) rotate(${now.slant} 214 160)`);

    const p = TUFT.map((point, i) => (point + (QUESTION[i] - point) * curl).toFixed(1));
    part.tuft.setAttribute(
      'd',
      `M${p[0]} ${p[1]} C${p.slice(2, 8).join(' ')} C${p.slice(8, 14).join(' ')} C${p.slice(14, 20).join(' ')}`,
    );
    part.dot.setAttribute('opacity', Math.min(1, Math.max(0, curl * 2 - 0.8)));

    const open = Math.max(now.open, spoken);
    const half = width * (1 - spoken * 0.25);
    const corner = 240 - smile * 5;
    const upper = 240 + smile * 9 - open * 5;
    const lower = 240 + smile * 9 + open * 46;
    const lips = `M${180 - half} ${corner} Q180 ${upper} ${180 + half} ${corner} Q180 ${lower} ${180 - half} ${corner}Z`;
    part.mouth.setAttribute('d', lips);
    part.mouthClip.setAttribute('d', lips);
    part.tongue.setAttribute('cy', 247 + open * 16);
    part.teeth.setAttribute('transform', `translate(0 ${(corner + upper) / 2})`);
    part.teeth.setAttribute('opacity', smile > 0.6 && open > 0.3 ? 1 : 0);
  }

  function frame(time) {
    const step = Math.min(2, (time - last) / 16.7);
    last = time;
    for (const key of Object.keys(REST)) {
      if (calm.matches) {
        now[key] = target[key];
      } else {
        speed[key] = (speed[key] + (target[key] - now[key]) * 0.055 * step) * 0.76 ** step;
        now[key] += speed[key] * step;
      }
    }
    paint(time);
    requestAnimationFrame(frame);
  }
  paint(0);
  requestAnimationFrame(frame);

  return {
    /** waiting, listening, thinking, confused, happy, sleepy or asleep */
    mood(name) {
      target = { ...REST, ...FACES[name] };
      behind.dataset.mood = name;
    },
    /** How loud he is right now, from 0 to 1. It opens his mouth. */
    mouth(level) {
      voice = level;
    },
  };
}
