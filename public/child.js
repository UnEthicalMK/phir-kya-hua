// Puts Aryan on the screen and moves his face.
//
// Changing the mood changes the numbers of his face, and springs carry the
// drawing there, so his hair and head overshoot a little, the way a
// six-year-old does everything.

import { attributes, face, HEAD, view } from './face.js';

/** Draws Aryan into this element. It cuts his picture to a circle. */
export function drawChild(element) {
  element.innerHTML = `<svg aria-hidden="true" focusable="false">${HEAD}</svg>`;
  const drawing = element.firstChild;
  const parts = {};
  for (const part of drawing.querySelectorAll('[data-part]')) (parts[part.dataset.part] ??= []).push(part);

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let target = face('waiting');
  const now = { ...target };
  const speed = Object.fromEntries(Object.keys(now).map((key) => [key, 0]));
  let voice = 0;
  let spoken = 0;
  let nextBlink = 2000;
  let last = 0;

  function paint(time) {
    const blinkAge = time - nextBlink;
    if (blinkAge > 170) nextBlink = time + 1800 + Math.random() * 3800;
    const blink = blinkAge > 0 && !calm.matches ? Math.sin((Math.min(blinkAge, 170) / 170) * Math.PI) : 0;
    const breath = calm.matches ? 0 : Math.sin(time / 900) * 1.6;
    spoken += (voice - spoken) * 0.45;

    drawing.setAttribute('viewBox', view(now.curl));
    for (const [name, looks] of Object.entries(attributes(now, { blink, spoken, breath }))) {
      parts[name].forEach((element, i) => {
        for (const [key, value] of Object.entries(looks[i] ?? looks)) element.setAttribute(key, value);
      });
    }
  }

  function frame(time) {
    const step = Math.min(2, (time - last) / 16.7);
    last = time;
    for (const key of Object.keys(now)) {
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
    mood(name) {
      target = face(name);
    },
    /** How loud he is right now, from 0 to 1. It opens his mouth. */
    mouth(level) {
      voice = level;
    },
  };
}
