// Tells Aryan the pages in tests/tellings.json and prints how often he
// doubts a right telling or misses a wrong one. It calls Sarvam for real.
//
//   npm run tellings            24 tellings, the way people talk
//   npm run tellings first      50 plain ones
//   npm run tellings fresh      30 plain ones of other pages
//   npm run tellings ideas      8 about a page of philosophy
//   npm run tellings short      24 of one sentence each
//   npm run tellings answers    10 short answers to his own questions
//   npm run tellings written    48 tellings in the 12 languages he cannot speak
//   npm run tellings reminders  56 answers about something he has forgotten
//   npm run tellings fresh bus  one page only

import { readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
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
const pages = Object.fromEntries([...all.first, ...all.fresh, ...all.ideas].map(({ page, paragraphs }) => [page, paragraphs]));

/** Runs `work` on every job. Sarvam allows 60 chat calls a minute, so there is a `gap` between two starts. */
async function runAll(jobs, gap, work) {
  const times = [];
  const run = async (job, i) => {
    await wait(i * gap);
    const started = performance.now();
    const report = await work(job);
    times.push(performance.now() - started);
    console.log(report);
  };
  await Promise.all(jobs.map(run));
  times.sort((a, b) => a - b);
  console.log(`\nUsual time to decide: ${(times[Math.floor(times.length / 2)] / 1000).toFixed(1)} s`);
}

const mark = (ok) => (ok ? 'ok  ' : 'MISS');

async function tryTellings() {
  const jobs = chosen.flatMap(({ page, paragraphs = pages[page], tellings }) =>
    tellings.map((telling) => ({ page, paragraphs, ...telling })),
  );
  const score = { right: [0, 0], wrong: [0, 0] };

  await runAll(jobs, 3500, async ({ page, paragraphs, lang, kind, text, before, asked = '' }) => {
    const turns = [{ asked, said: text }];
    if (before) turns.unshift({ asked: '', said: before });
    const { look } = await listen({ paragraphs, turns, spoken: lang });

    const confused = look?.why === 'mixed_up';
    score[kind][0] += confused ? 1 : 0;
    score[kind][1] += 1;
    const report = `${mark((kind === 'wrong') === confused)} ${kind.padEnd(5)} ${page} ${lang}  ${text}`;
    if (!confused) return report;
    const { says, means } = { ...look.line, ...look.line.written };
    return `${report}\n       ${says}  ${means}\n       paragraph ${look.para + 1}: ${paragraphs[look.para]}`;
  });

  console.log(`Wrong tellings caught: ${score.wrong.join(' of ')}`);
  console.log(`Right tellings doubted: ${score.right.join(' of ')}`);
}

async function tryReminders() {
  const jobs = chosen.flatMap(({ page, asked, answers }) => answers.map((answer) => ({ page, asked, ...answer })));
  const score = [0, jobs.length];

  await runAll(jobs, 600, async ({ page, asked, kind, text }) => {
    const took = await reminded(pages[page], { asked, said: text });
    score[0] += took === kind ? 1 : 0;
    return `${mark(took === kind)} ${kind.padEnd(6)} ${page}  ${asked}  ${text}${took === kind ? '' : `  (he took it as ${took})`}`;
  });

  console.log(`Judged as expected: ${score.join(' of ')}`);
}

await (set === 'reminders' ? tryReminders() : tryTellings());
