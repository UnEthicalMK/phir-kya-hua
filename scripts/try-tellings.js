// Tells Aryan the stories in tests/tellings.json and prints how often he
// doubts a right telling or misses a wrong one. It calls Sarvam for real.
//
//   npm run tellings            24 tellings, the way people talk
//   npm run tellings first      50 plain ones
//   npm run tellings fresh      30 plain ones of other pages
//   npm run tellings answers    10 short answers to his own questions
//   npm run tellings reminders  56 answers about something he has forgotten
//   npm run tellings fresh bus  one page only

import { readFile } from 'node:fs/promises';
import { listen } from '../lib/listen.js';
import { reminded } from '../lib/tomorrow.js';

try {
  process.loadEnvFile();
} catch {
  // No .env file. The key may already be in the environment.
}

const [set = 'talk', only] = process.argv.slice(2);
const all = JSON.parse(await readFile(new URL('../tests/tellings.json', import.meta.url), 'utf8'));
const chosen = all[set].filter(({ page }) => !only || page === only);

/** Runs `work` on every job, two at a time, because Sarvam allows 60 chat calls a minute. */
async function runAll(jobs, work) {
  const times = [];
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const started = performance.now();
      const report = await work(job);
      times.push(performance.now() - started);
      console.log(report);
    }
  };
  await Promise.all([worker(), worker()]);
  times.sort((a, b) => a - b);
  console.log(`\nUsual time to decide: ${(times[Math.floor(times.length / 2)] / 1000).toFixed(1)} s`);
}

const mark = (ok) => (ok ? 'ok  ' : 'MISS');

async function tryTellings() {
  const jobs = chosen.flatMap(({ page, paragraphs, tellings }) =>
    tellings.map((telling) => ({ page, paragraphs, ...telling })),
  );
  const score = { right: [0, 0], wrong: [0, 0] };

  await runAll(jobs, async ({ page, paragraphs, lang, kind, text, before, asked = '' }) => {
    const turns = [{ asked, said: text }];
    if (before) turns.unshift({ asked: '', said: before });
    const { look } = await listen({ paragraphs, turns, spoken: lang });

    const confused = look?.why === 'mixed_up';
    score[kind][0] += confused ? 1 : 0;
    score[kind][1] += 1;
    const report = `${mark((kind === 'wrong') === confused)} ${kind.padEnd(5)} ${page} ${lang}  ${text}`;
    if (!confused) return report;
    return `${report}\n       ${look.line.says}  ${look.line.means}\n       paragraph ${look.para + 1}: ${paragraphs[look.para]}`;
  });

  console.log(`Wrong tellings caught: ${score.wrong.join(' of ')}`);
  console.log(`Right tellings doubted: ${score.right.join(' of ')}`);
}

async function tryReminders() {
  const pages = Object.fromEntries(
    [...all.first, ...all.fresh].map(({ page, paragraphs }) => [page, paragraphs]),
  );
  const jobs = chosen.flatMap(({ page, asked, answers }) => answers.map((answer) => ({ page, asked, ...answer })));
  const score = [0, jobs.length];

  await runAll(jobs, async ({ page, asked, kind, text }) => {
    const took = await reminded(pages[page], { asked, said: text });
    score[0] += took === kind ? 1 : 0;
    return `${mark(took === kind)} ${kind.padEnd(6)} ${page}  ${asked}  ${text}${took === kind ? '' : `  (he took it as ${took})`}`;
  });

  console.log(`Judged as expected: ${score.join(' of ')}`);
}

await (set === 'reminders' ? tryReminders() : tryTellings());
