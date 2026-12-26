// One night with Aryan: read a page, close it, tell him the story, and look
// again at the one bit that got mixed up. When he falls asleep, the page becomes
// a patch in his quilt. The next evening he has forgotten that bit, and you
// remind him.

import { drawChild } from './child.js';
import { LANGUAGES, nameOf, OWN_NAMES, UNDERSTOOD, WRITTEN_ONLY } from './languages.js';
import { LINES } from './lines.js';
import { dueToday, keep, settle } from './memory.js';
import { IDGAH } from './pages.js';
import { allPatches, sewOn } from './patches.js';
import { layOutPhoto, shrink } from './photo.js';
import { drawQuilt, showPatches } from './quilt.js';
import { LONGEST, Recorder } from './recorder.js';
import { recall, remember } from './store.js';
import { Voice } from './voice.js';
import { WRITTEN } from './written.js';

/** After this many turns he falls asleep, however much is left. */
const TURNS = 5;

// Nobody can tell a language from one word: a Marathi "tongs" was heard as Hindi.
// So a short answer is taken to be in the language of the night.
const SHORT = { seconds: 4, words: 4 };

const TROUBLE = {
  no_mic: 'Aryan can’t hear you. Allow the microphone for this page, or type to him.',
  no_answer: 'The line to Aryan broke. Check your internet, then tell him again.',
  no_photo: 'That photo did not open. Try another one.',
  no_sound: 'Aryan could not hear that. Please tell him again.',
  no_page: 'That page is too long for one night. Take a photo of one or two pages.',
  too_many: 'Aryan needs a rest. Come back in an hour.',
  no_credit: 'Aryan has used up his Sarvam credit for now.',
  no_key: 'Aryan’s Sarvam key is missing or no longer works.',
};

const $ = (id) => document.getElementById(id);
const code = (lang) => lang.split('-')[0];
const child = drawChild($('behind'), $('hands'));
const voice = new Voice((loudness) => child.mouth(loudness));
const recorder = new Recorder();
recorder.plain = Boolean(recall('plain'));
drawQuilt($('quilt'));
showPatches($('quilt'), allPatches());
$('sky').insertAdjacentHTML(
  'beforeend',
  Array.from({ length: 46 }, () => {
    const [x, y, size, delay] = [100, 100, 2, 9].map((most) => (Math.random() * most).toFixed(1));
    return `<i class="star" style="left:${x}%;top:${y}%;--size:${1 + Number(size)}px;animation-delay:-${delay}s"></i>`;
  }).join(''),
);

let night = null;
let listening = false;

// Every tap starts a new step. Whatever was still talking or waiting for the
// network belongs to an older step, and gives way.
let step = 0;
function newStep() {
  step += 1;
  voice.stop();
  voice.unlock();
  return step;
}

/* What the screen shows */

function scene(name) {
  document.body.dataset.scene = name;
  $('home').hidden = name !== 'home';
  $('talk').hidden = name !== 'talk';
  $('sewn').hidden = name !== 'sew';
  $('end').hidden = name !== 'end';
  $('book').hidden = name !== 'read' && name !== 'look';
  $('leave').hidden = ['home', 'sew', 'end'].includes(name);
  fit();
}

function bubble(says, means = '', lang = 'en-IN') {
  $('bubble').className = says.length > 38 ? 'bubble long' : 'bubble';
  $('says').textContent = says;
  $('says').lang = code(lang);
  $('means').textContent = means;
  fit();
}

/** On a small screen, a line that would not fit above him gets smaller letters. */
function fit() {
  const says = $('says');
  says.style.fontSize = '';
  const crowded = () => $('bubble').getBoundingClientRect().top < 6 || covers($('leave')) || says.scrollWidth > says.clientWidth;
  for (let size = parseFloat(getComputedStyle(says).fontSize); size > 11 && crowded(); size -= 1) {
    says.style.fontSize = `${size - 1}px`;
  }
  $('title').classList.toggle('covered', covers($('title')));
}
function covers(element) {
  const bubble = $('bubble').getBoundingClientRect();
  const { left, right, bottom } = element.getBoundingClientRect();
  return bubble.top < bottom - 10 && bubble.right > left && bubble.left < right;
}
addEventListener('resize', fit);
document.fonts.addEventListener('loadingdone', fit);

function talkState(state, hint) {
  const waiting = state === 'waiting';
  $('talk').className = `talk ${state}`;
  $('button').disabled = $('words').disabled = $('send').disabled = state === 'busy';
  $('action').textContent = state === 'listening' ? 'Stop' : 'Tell him';
  $('hint').textContent = hint;
  $('words').placeholder = hint.replace(/^Tap and (.)/, (_, letter) => letter.toUpperCase());
  $('send').textContent = state === 'busy' ? hint : 'Tell him';
  $('way').hidden = !waiting;
  $('enough').hidden = !waiting || !night?.turns;
  if (waiting) {
    sew(0);
    if (typing()) $('words').focus({ preventScroll: true });
  }
}

/** You can type to him instead, in a quiet room or without a microphone. */
const typing = () => document.body.dataset.way === 'type';
function talkBy(way) {
  document.body.dataset.way = way;
  $('way').textContent = typing() ? 'Talk instead' : 'Type instead';
  $('heard').hidden = true;
}

function explain(trouble) {
  child.mood('waiting');
  bubble(TROUBLE[trouble] ?? TROUBLE.no_answer);
  $('bubble').classList.add('trouble');
}

// One stitch for every second he can listen.
$('stitches').innerHTML = Array.from(
  { length: LONGEST },
  (_, i) => `<rect x="-4.6" y="-75" width="9.2" height="4.2" rx="2.1" transform="rotate(${(i * 360) / LONGEST})"/>`,
).join('');
const stitches = [...$('stitches').children];
const sew = (seconds) => stitches.forEach((stitch, i) => stitch.classList.toggle('sewn', i < seconds));

/* The language he talks in */

const option = (lang) => {
  const [own, name] = [OWN_NAMES[lang], nameOf(lang)];
  return `<option value="${lang}">${own === name ? name : `${own} (${name})`}</option>`;
};
const group = (label, langs) => `<optgroup label="${label}">${Object.keys(langs).map(option).join('')}</optgroup>`;
$('lang').insertAdjacentHTML(
  'beforeend',
  group('He speaks', LANGUAGES) + group('He speaks Hindi, and you read', WRITTEN_ONLY),
);
$('lang').value = recall('picked') ?? '';

/* What Aryan says */

/** One of his fixed lines. If he cannot speak your language, he says it in Hindi. */
function fixed(name, lang = night.lang) {
  const line = LINES[name];
  const aloud = lang in line ? lang : 'hi-IN';
  return {
    lang,
    says: line[lang] ?? WRITTEN[lang][name],
    means: lang === 'en-IN' ? '' : line['en-IN'],
    voice: `/api/speak?${new URLSearchParams({ lang: aloud, text: line[aloud] })}`,
  };
}

/** Fetches the sound of these lines ahead of time. If that fails, say() tries again. */
const prepare = (...lines) => lines.forEach((line) => voice.load(line.voice).catch(() => {}));

/** Shows a line and says it. Returns false if the reader has moved on meanwhile. */
async function say(line, mood) {
  const mine = step;
  child.mood(mood);
  bubble(line.says, line.means, line.lang);
  try {
    await voice.play(line.voice);
  } catch (error) {
    // The words are on the screen, so the night can go on without the sound.
    console.warn(error);
  }
  return mine === step;
}

/* Starting a night */

/** The language you picked for him. Otherwise the one you spoke last time, or the first Indian one of your browser. */
function favouriteLang() {
  const known = (lang) => UNDERSTOOD.includes(lang);
  const last = $('lang').value || recall('lang');
  if (known(last)) return last;
  const wanted = navigator.languages.map((lang) => `${code(lang)}-IN`);
  return wanted.find((lang) => known(lang) && lang !== 'en-IN') ?? 'hi-IN';
}

/** `reminding` is the bit he has forgotten since another night, if that is what this is about. */
function newNight(page, lang, { spoken = $('lang').value || null, question = null, reminding = null } = {}) {
  // `told` takes turns: what he asked, what you said, what he asked, ...
  night = { page, lang, spoken, question, reminding, told: [], turns: 0, lookBack: null, lookingBack: false };
  $('heard').hidden = true;
  $('words').value = '';
}

function startNight(page, lang) {
  newNight(page, lang);
  prepare(fixed('hello'), fixed('thinking'));
}

function openSample(lang) {
  newStep();
  startNight(Promise.resolve(IDGAH[lang]), $('lang').value || lang);
  openBook(IDGAH[lang]);
  say(fixed('read_first'), 'happy').then((still) => still && child.mood('waiting'));
}

async function openPhoto(file) {
  const mine = newStep();
  let photo;
  try {
    photo = await shrink(file);
  } catch {
    explain('no_photo');
    return;
  }
  // He says hello while the page is being read, so nobody has to wait for it.
  const page = readPhoto(photo);
  startNight(page, favouriteLang());
  closeBook();

  const { trouble, paragraphs } = await page;
  if (night?.page !== page || (!trouble && paragraphs.length)) return;
  if (mine !== step) await stopRecording();
  newStep();
  goHome();
  if (trouble) explain(trouble);
  else say(fixed('blurry_photo', favouriteLang()), 'confused');
}

async function readPhoto(photo) {
  const form = new FormData();
  form.append('photo', photo.file);
  const answer = await post('/api/page', form);
  return { ...photo, ...answer };
}

async function post(address, form) {
  try {
    const response = await fetch(address, { method: 'POST', body: form });
    return await response.json();
  } catch (error) {
    console.warn(error);
    return { trouble: 'no_answer' };
  }
}

/* The page */

function openBook(page, lit = -1) {
  const looking = lit >= 0;
  scene(looking ? 'look' : 'read');
  $('book').classList.toggle('dark', looking);
  $('close').textContent = looking ? 'Close it and tell him again' : 'I’ve read it. Close the book';

  if (page.photo) {
    layOutPhoto($('leaf'), page, page.boxes[lit]);
    return;
  }
  const title = Object.assign(document.createElement('h2'), { textContent: page.title ?? '' });
  const credit = Object.assign(document.createElement('p'), { className: 'credit', textContent: page.credit ?? '' });
  const paragraphs = page.paragraphs.map((text, i) =>
    Object.assign(document.createElement('p'), { className: i === lit ? 'para lit' : 'para', textContent: text }),
  );
  $('leaf').lang = page.lang ?? '';
  $('leaf').replaceChildren(title, credit, ...paragraphs);
  $('leaf').scrollTop = 0;
  paragraphs[lit]?.scrollIntoView({ block: 'center' });
}

function closeBook() {
  scene('talk');
  if (night.lookBack) {
    night.lookingBack = true;
    talkState('waiting', 'Tap and tell him that bit');
    ask(night.lookBack.line);
  } else {
    talkState('waiting', 'Tap and tell him the story');
    say(fixed('hello'), 'happy').then((still) => still && child.mood('waiting'));
  }
  $(typing() ? 'words' : 'button').focus({ preventScroll: true });
}

/** He asks something, and waits for the answer. */
function ask(line) {
  night.question = line;
  return say(line, 'waiting');
}

/* Telling him */

async function startRecording() {
  const mine = newStep();
  sew(0);
  child.mood('listening');
  // The browser may be asking for the microphone now. A second tap must not start twice.
  $('button').disabled = true;
  try {
    await recorder.start({
      onSound(loudness, seconds) {
        $('button').style.setProperty('--loud', loudness.toFixed(2));
        sew(seconds);
      },
      onFull: finishTelling,
    });
  } catch (error) {
    console.warn(error);
    $('button').disabled = false;
    if (mine !== step) return;
    talkBy('type');
    explain('no_mic');
    return;
  }
  if (mine !== step) {
    recorder.stop();
    return;
  }
  listening = true;
  $('heard').hidden = true;
  talkState('listening', 'Tap when you stop');
}

async function stopRecording() {
  listening = false;
  $('button').style.removeProperty('--loud');
  return recorder.stop();
}

async function finishTelling() {
  newStep();
  const recording = await stopRecording();
  if (recording) takeIn(recording);
  else react({ heard: '' });
}

/** He takes in what you said or typed, thinks about it, and reacts. */
async function takeIn(telling) {
  const mine = newStep();
  talkState('busy', 'Aryan is thinking');
  const answer = tell(telling);

  // He hums while Sarvam works, and his next line is fetched meanwhile.
  const hum = say(fixed(night.turns ? 'oh_really' : 'thinking'), 'thinking').then((still) => {
    if (still) $('bubble').classList.add('dots');
  });
  answer.then((result) => {
    if (mine !== step) return;
    const { look, next } = result;
    const line = look ? look.line : !isOver(result, night.turns + 1) && next;
    if (line) prepare(line);
  });
  await hum;
  const result = await answer;
  if (mine === step) react(result);
}

async function tell({ sound, seconds, typed }) {
  const { page: coming, spoken, told, question, lookBack, reminding } = night;
  const page = await coming;
  if (page.trouble) return page;
  const form = pageForm(page);
  if (typed) form.append('typed', typed);
  else form.append('telling', sound);
  form.append('asked', question?.says ?? '');
  const short = typed ? typed.split(/\s+/).length < SHORT.words : seconds < SHORT.seconds;
  if (short && spoken) form.append('spoken', spoken);
  form.append('chosen', $('lang').value);
  if (reminding) return hearing('/api/remind', form);

  form.append('earlier', JSON.stringify(told));
  if (lookBack) form.append('lookedBack', 'yes');
  return hearing('/api/tell', form);
}

/**
 * If Sarvam cannot read what this browser records, he has not heard it and asks
 * you to say it again. From then on he gets the plain sound.
 */
async function hearing(address, form) {
  const answer = await post(address, form);
  if (answer.trouble !== 'odd_sound') return answer;
  recorder.plain = true;
  remember('plain', true);
  return { heard: '' };
}

function pageForm({ paragraphs, names }) {
  const form = new FormData();
  form.append('paragraphs', JSON.stringify(paragraphs));
  form.append('names', JSON.stringify(names));
  return form;
}

/* How he takes it */

/** The story has been told, or he has listened for long enough. */
const isOver = ({ doing, ended }, turns) => doing === 'done' || turns >= TURNS || (ended && turns > 1);

async function react(result) {
  const { trouble, heard, spoken, lang, doing, clashes, look, next, took } = result;
  const again = () => talkState('waiting', night.question ? 'Tap and answer him' : 'Tap and tell him the story');
  if (trouble) {
    again();
    explain(trouble);
    return;
  }
  if (!heard) {
    again();
    say(fixed('cant_hear'), 'waiting');
    return;
  }

  night.lang = lang;
  night.spoken = spoken;
  remember('lang', lang);
  const words = Object.assign(document.createElement('bdi'), { lang: spoken ? code(spoken) : '', textContent: heard });
  $('heard').replaceChildren('He heard: “', words, '”');
  $('heard').hidden = typing();
  $('words').value = '';
  if (night.reminding) {
    takeReminder(took);
    return;
  }

  if (doing === 'not_read' || (doing === 'forgot' && !night.question)) {
    readFirst();
    return;
  }
  if (doing === 'away' || doing === 'unfit') {
    again();
    say(fixed('skip_scene'), 'waiting');
    return;
  }

  night.turns += 1;
  prepare(fixed('oh_really'), fixed('sleepy'));
  if (look) {
    lookAgain(look);
    return;
  }

  if (doing === 'telling') night.told.push(night.question?.says ?? '', heard);
  if (night.lookingBack) {
    night.lookingBack = false;
    if (doing === 'telling' && !clashes && !(await say(fixed('understood'), 'happy'))) return;
  }
  if (isOver(result, night.turns)) {
    goToSleep();
    return;
  }
  talkState('waiting', 'Tap and answer him');
  ask(doing === 'forgot' ? fixed('skip_scene') : next);
}

/** You have not read it yet, or nothing of it stayed. */
async function readFirst() {
  talkState('waiting', 'Read it, then tell him');
  const page = await night.page;
  if (!page.photo) openBook(page);
  say(fixed('not_read'), 'waiting');
}

/** Opens the page at one paragraph, because it got mixed up or was forgotten. */
async function lookAgain({ why, para, line, about }) {
  talkState('busy', 'Aryan is confused');
  // If you mixed something up, `line` is his confused question. Otherwise he still waits for the last answer.
  const question = line ?? night.question;
  const please = fixed(why === 'forgot' ? 'dont_remember' : 'look_again');
  prepare(please, fixed('understood'));
  night.lookBack = { para, line: question, about, from: night.told.length };
  const page = await night.page;
  if (line && !(await say(line, 'confused'))) return;
  openBook(page, para);
  // His question stays on the screen while you look for the answer.
  if (await say(please, 'confused')) {
    bubble(question.says, question.means, question.lang);
  }
}

/* The end of the night */

async function goToSleep() {
  const tonight = night;
  const { page: coming, lookBack, told } = night;
  const page = await coming;
  night.forgotten = forgetByTomorrow(night);
  const lastWords = say(fixed('sleepy'), 'sleepy').then((still) => still && child.mood('asleep'));

  if (told.length) {
    const patches = sewOn(page);
    $('sewn').textContent =
      patches.length > 1 ? `Your page is patch ${patches.length} in his quilt` : 'Your page is now a patch in his quilt';
    scene('sew');
    await Promise.all([showPatches($('quilt'), patches, true), lastWords]);
    if (night !== tonight) return;
  }
  endCard({
    recap: lookBack ? 'One bit sent you back to the page:' : 'He fell asleep listening to your story.',
    kept: lookBack && page.paragraphs[lookBack.para],
    later: 'By tomorrow he will forget a bit.',
    more: 'Read another page',
    days: 1,
    skip: true,
  });

  if ((await tonight.forgotten) || night !== tonight) return;
  $('later').textContent = '';
  $('calendar').hidden = true;
  $('skip').hidden = true;
}

/** `days` until he asks about it again, or null if he will not. */
function endCard({ recap, kept, later, more, days, skip = false }) {
  scene('end');
  $('recap').textContent = recap;
  $('kept').textContent = kept ?? '';
  $('kept').hidden = !kept;
  $('later').textContent = later;
  $('more').textContent = more;
  $('calendar').hidden = !days;
  if (days) {
    const at = new Date();
    at.setDate(at.getDate() + days);
    $('calendar').href = `/api/calendar?at=${at.toISOString()}`;
    $('calendar').textContent = days === 1 ? 'Remind me tomorrow' : `Remind me in ${days} days`;
  }
  $('skip').hidden = !skip;
}

/** On the first screen he asks the question he is known for, or he has forgotten something. */
function greet() {
  const bit = dueToday();
  const line = bit ? fixed('forgot_bit', $('lang').value || bit.line.lang) : fixed('ask_next', favouriteLang());
  child.mood(bit ? 'confused' : 'waiting');
  bubble(line.says, line.means, line.lang);
  $('bubble').classList.toggle('big', !bit);
  fit();
  return line;
}

function goHome() {
  night = null;
  scene('home');
  const bit = dueToday();
  $('home').classList.toggle('due', Boolean(bit));
  const { length } = allPatches();
  if (length) $('note').textContent = `${length} ${length > 1 ? 'pages' : 'page'} sewn into his quilt so far.`;
  $('remind').onclick = () => remindHim(bit);
  $('again').hidden = !bit;
  $('welcome').hidden = Boolean(bit);
  greet();
}

/* The next evening */

/** Finds out what he will ask about tomorrow, and keeps it in this browser. Null if there is nothing. */
async function forgetByTomorrow({ page: coming, lang, spoken, told, lookBack }) {
  const page = await coming;
  // If you had forgotten something, he asks about what you told him after looking it up.
  const lookedUp = lookBack && !lookBack.about ? told.slice(lookBack.from, lookBack.from + 2) : [];
  const form = pageForm(page);
  form.append('earlier', JSON.stringify(lookedUp.length ? lookedUp : told));
  form.append('lang', lang);
  if (lookBack?.about) form.append('about', JSON.stringify(lookBack.about));
  const { bit } = await post('/api/tomorrow', form);
  if (!bit) return null;
  const { title, credit, lang: written, paragraphs, names } = page;
  return keep({ ...bit, spoken, page: { title, credit, lang: written, paragraphs, names } });
}

async function skipToTomorrow() {
  const mine = newStep();
  const { page, forgotten } = night;
  scene('sleep');
  const dayGoesBy = $('day').getAnimations().map(({ finished }) => finished);
  forgotten.then((bit) => bit && prepare(fixed('forgot_bit', bit.line.lang), bit.line));
  const [{ value: bit }] = await Promise.allSettled([forgotten, ...dayGoesBy]);
  if (mine !== step) return;
  if (bit) remindHim({ ...bit, page: await page });
  else goHome();
}

/** He asks about something you told him another night. */
async function remindHim(bit) {
  const mine = newStep();
  const lang = $('lang').value || bit.line.lang;
  newNight(Promise.resolve(bit.page), lang, { spoken: bit.spoken, question: bit.line, reminding: bit });
  const question = inLanguage(lang, bit);
  question.then((line) => prepare(line, fixed('remembered', lang), fixed('thinking', lang)));
  scene('talk');
  talkState('waiting', 'Tap and remind him');
  if (!(await say(fixed('forgot_bit'), 'confused'))) return;
  const line = await question;
  if (mine === step) ask(line);
}

/** His question, in another language if you have picked one since that night. */
async function inLanguage(lang, { line, para, page }) {
  if (line.lang === lang) return line;
  const form = pageForm(page);
  form.append('lang', lang);
  form.append('about', JSON.stringify({ q: line.means || line.says, a: page.paragraphs[para].slice(0, 200) }));
  const { bit } = await post('/api/tomorrow', form);
  return bit?.line ?? line;
}

/** `took` says how your reminder fits the page: "right", "wrong", "forgot" or "aside". */
async function takeReminder(took) {
  const { reminding: bit, lookBack } = night;
  if (took === 'aside') {
    talkState('waiting', 'Tap and remind him');
    ask(night.question);
    return;
  }
  const right = took === 'right';
  if (!right && !lookBack) {
    lookAgain({ why: took, para: bit.para });
    return;
  }

  const remembered = right && !lookBack;
  const days = settle(bit, remembered);
  const later = days === 1 ? 'He will ask you again tomorrow.' : `He will ask you again in ${days} days.`;
  endCard({
    recap: remembered ? 'You still knew it.' : 'Now you both know it again.',
    kept: bit.page.paragraphs[bit.para],
    later: days ? later : 'You know this one for good now.',
    more: 'Tell him a new page',
    days,
  });
  const line = remembered ? 'remembered' : right ? 'understood' : 'oh_really';
  if (await say(fixed(line), 'happy')) say(fixed('ask_next'), 'waiting');
}

/* Taps */

$('lang').onchange = ({ target }) => {
  newStep();
  remember('picked', target.value);
  voice.play(greet().voice).catch(console.warn);
};
document.querySelectorAll('[data-sample]').forEach((button) => {
  button.onclick = () => openSample(button.dataset.sample);
});
$('photo').onclick = () => voice.unlock();
$('photo').onchange = ({ target }) => {
  const [file] = target.files;
  target.value = '';
  if (file) openPhoto(file);
};
$('close').onclick = () => {
  newStep();
  closeBook();
};
$('button').onclick = () => (listening ? finishTelling() : startRecording());
$('typing').onsubmit = (event) => {
  event.preventDefault();
  const typed = $('words').value.trim();
  if (typed) takeIn({ typed });
};
$('words').onkeydown = (event) => {
  // While a word is still being composed, Enter belongs to the keyboard.
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  $('typing').requestSubmit();
};
$('way').onclick = () => {
  talkBy(typing() ? 'talk' : 'type');
  $(typing() ? 'words' : 'button').focus({ preventScroll: true });
};
$('enough').onclick = () => {
  newStep();
  goToSleep();
};
$('skip').onclick = skipToTomorrow;
$('more').onclick = $('leave').onclick = async () => {
  newStep();
  if (listening) await stopRecording();
  goHome();
};

// Phones keep a page open for days. When you come back to it, he may have forgotten something.
document.onvisibilitychange = () => {
  if (!document.hidden && !night) goHome();
};

window.onresize = () => showPatches($('quilt'), allPatches());

talkBy('talk');
goHome();
