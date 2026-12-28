// One night with Aryan: read a page, close it, tell him about it, and look again
// at the one bit that got mixed up. When he falls asleep, the page becomes a
// patch in his quilt, and the patch keeps your words. In his sleep he still asks
// one thing that only the next page can answer. The next evening he has forgotten
// the bit that you mixed up, and you remind him.

import { drawChild } from './child.js';
import { LANGUAGES, nameOf, OWN_NAMES, UNDERSTOOD, WRITTEN_ONLY } from './languages.js';
import { LINES } from './lines.js';
import { dueToday, keep, settle } from './memory.js';
import { SAMPLES } from './pages.js';
import { allPatches, sewOn, titleOf } from './patches.js';
import { layOutPhoto, shrink } from './photo.js';
import { post } from './post.js';
import { drawQuilt, newest } from './quilt.js';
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
  no_answer: 'The line to Aryan broke. Check your internet, then try again.',
  no_photo: 'That is not a picture he can open. Try a JPG, a PNG or a screenshot.',
  no_room: 'The camera closed this page. Take the photo first, then add it here.',
  no_sound: 'Aryan could not hear that. Please tell him again.',
  no_page: 'That is too much for one night. One or two pages are enough.',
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
$('sky').insertAdjacentHTML(
  'beforeend',
  Array.from({ length: 26 }, () => {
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
  $('caption').hidden = name !== 'sew' && name !== 'quilt';
  $('end').hidden = name !== 'end';
  $('story').hidden = name !== 'story';
  $('book').hidden = name !== 'read' && name !== 'look';
  $('leave').hidden = ['home', 'sew', 'end'].includes(name);
  $('quilt').inert = name !== 'quilt';
  keepWay();
  fit();
  keepLight();
}

// The back button of a phone leads to the first screen, and not out of the app.
// For the browser, every other scene is one step away from it, and a page that
// he remembers is one step further.
const STEPS = { home: 0, story: 2 };
const stepsAway = () => STEPS[document.body.dataset.scene] ?? 1;
function keepWay() {
  const more = stepsAway() - (history.state ?? 0);
  if (more > 0) history.pushState(stepsAway(), '');
  else if (more < 0) history.go(more);
}
window.onpopstate = ({ state }) => {
  const steps = state ?? 0;
  // When a button has led back, the screen is there already.
  if (steps >= stepsAway()) return;
  if (steps) openQuilt();
  else leave();
};

// A phone goes dark after half a minute without a touch, and then it stops
// listening too. So the light stays on while you read, or talk to him.
let light = null;
async function keepLight() {
  if (!document.hidden && ['read', 'look', 'talk'].includes(document.body.dataset.scene)) {
    light ??= navigator.wakeLock?.request('screen').catch(() => null);
    return;
  }
  const on = light;
  light = null;
  (await on)?.release();
}

function bubble(says, means = '', lang = 'en-IN') {
  $('bubble').className = says.length > 38 ? 'bubble long' : 'bubble';
  $('says').textContent = says;
  $('says').lang = code(lang);
  $('means').textContent = means;
  fit();
}

/** On a small screen, a line that would not fit above him gets smaller letters. If they get too small, the translation goes. */
function fit() {
  const [says, means] = [$('says'), $('means')];
  says.style.fontSize = '';
  means.hidden = false;
  const crowded = () => $('bubble').getBoundingClientRect().top < 6 || touch($('bubble'), $('leave'), 4) || says.scrollWidth > says.clientWidth;
  let size = parseFloat(getComputedStyle(says).fontSize);
  while (size > 11 && crowded()) {
    if (size < 16 && !means.hidden) {
      means.hidden = true;
    } else {
      size -= 1;
      says.style.fontSize = `${size}px`;
    }
  }
  $('title').classList.toggle('covered', touch($('bubble'), $('title'), 2));
  $('moon').classList.toggle('covered', touch($('bubble'), $('moon')) || touch($('leave'), $('moon')));
}
/** Round corners and the space around letters make up for a small `overlap`. */
function touch(first, second, overlap = 10) {
  const [one, other] = [first, second].map((element) => element.getBoundingClientRect());
  return one.top < other.bottom - overlap && other.top < one.bottom - overlap && one.right > other.left && one.left < other.right;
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
  $('resend').hidden = !waiting || !night?.unheard;
  $('way').hidden = !waiting;
  $('enough').hidden = !waiting || !night?.turns;
  // On the very first night, people read the page easily and then did not know how to begin.
  $('begin').hidden = !waiting || Boolean(night?.turns) || allPatches().length > 0;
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

/** The first time he says who he is. After that he asks what he always asks. */
const greeting = () => fixed(allPatches().length ? 'ask_next' : 'hello');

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

/** Shows a line and says it, softly if he is dreaming. Returns false if the reader has moved on meanwhile. */
async function say(line, mood) {
  const mine = step;
  child.mood(mood);
  bubble(line.says, line.means, line.lang);
  try {
    await voice.play(line.voice, mood === 'dreaming' ? 0.5 : 1);
  } catch (error) {
    // The words are on the screen, so the night can go on without the sound.
    console.warn(error);
  }
  return mine === step;
}

/* Starting a night */

/** The language you picked for him. Otherwise the one you spoke last time, or that of your browser. */
const yourLang = () => $('lang').value || recall('lang') || navigator.language;

/** The same, but if you have not said anything yet, he prefers an Indian language. */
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
  night = { page, lang, spoken, question, reminding, told: [], turns: 0, lookBack: null, lookingBack: false, unheard: null };
  $('heard').hidden = true;
  $('words').value = '';
}

function startNight(page, lang) {
  newNight(page, lang);
  prepare(greeting(), fixed('thinking'));
}

/** Opens one of our own pages. They come in Hindi and in English. */
function openSample(name, lang = code(yourLang()) === 'hi' ? 'hi-IN' : 'en-IN') {
  newStep();
  const page = { ...SAMPLES[name][lang], lang: code(lang) };
  startNight(Promise.resolve(page), $('lang').value || lang);
  openBook(page);

  const [other, label] = lang === 'hi-IN' ? ['en-IN', 'Read it in English'] : ['hi-IN', 'हिन्दी में पढ़ें'];
  const change = { className: 'link', type: 'button', lang: code(other), textContent: label, onclick: () => openSample(name, other) };
  $('leaf').querySelector('.credit').after(Object.assign(document.createElement('button'), change));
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
  const answer = await post('/api/page', form, 70);
  return { ...photo, ...answer };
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
  // The paragraph to read again comes close to the top, so that even a long one can be read from its first line.
  $('leaf').scrollTop = (paragraphs[lit]?.offsetTop ?? 0) - 44;
}

function closeBook() {
  scene('talk');
  if (night.lookBack) {
    night.lookingBack = true;
    talkState('waiting', 'Tap and tell him that bit');
    ask(night.lookBack.line);
  } else {
    talkState('waiting', 'Tap and tell him what you read');
    say(greeting(), 'happy').then((still) => still && child.mood('waiting'));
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
  night.unheard = null;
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
  const recording = await recorder.stop();
  $('button').style.removeProperty('--loud');
  return recording;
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
  night.unheard = null;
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
  if (mine !== step) return;
  // What you typed is still in the box. What you said is kept here, so that you need not say it twice.
  if (result.trouble === 'no_answer' && telling.sound) night.unheard = telling;
  react(result);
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

/** You have told him the page, or he has listened for long enough. */
const isOver = ({ doing, ended }, turns) => doing === 'done' || turns >= TURNS || (ended && turns > 1);

async function react(result) {
  const { trouble, heard, spoken, lang, doing, clashes, look, next, took } = result;
  const again = () => talkState('waiting', night.question ? 'Tap and answer him' : 'Tap and tell him what you read');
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

const READ_ON = 'Read on, and tell him tomorrow.';

async function goToSleep() {
  const tonight = night;
  const { page: coming, lookBack, told } = night;
  const page = await coming;
  night.forgotten = forgetByTomorrow(night);
  const wonder = wonderAsleep(night);
  const lastWords = say(fixed('sleepy'), 'sleepy').then((still) => still && child.mood('asleep'));

  if (told.length) {
    const patches = sewOn(page, night);
    $('caption').textContent =
      patches.length > 1 ? `Your page is patch ${patches.length} in his quilt` : 'Your page is now a patch in his quilt';
    scene('sew');
    await Promise.all([drawQuilt($('quilt'), patches, true), lastWords]);
    if (night !== tonight) return;
  }
  endCard({
    recap: lookBack ? 'One bit sent you back to the page:' : 'He is still asking in his sleep.',
    kept: lookBack && page.paragraphs[lookBack.para],
    later: lookBack ? 'By tomorrow he will forget it.' : READ_ON,
    more: 'Read another page',
    days: 1,
    skip: true,
  });
  const mine = step;
  Promise.all([wonder, lastWords]).then(async ([line]) => {
    if (mine === step && (await say(line, 'dreaming'))) child.mood('asleep');
  });

  if ((await tonight.forgotten) || night !== tonight) return;
  $('later').textContent = READ_ON;
  $('skip').hidden = true;
}

/** What he asks in his sleep. He still wants to know it when you come back. */
async function wonderAsleep({ told, lang, spoken }) {
  if (!told.length) return fixed('ask_next', lang);
  const form = new FormData();
  form.append('earlier', JSON.stringify(told));
  form.append('lang', lang);
  form.append('spoken', spoken);
  const { line = null } = await post('/api/wonder', form);
  remember('wonder', line);
  return line ?? fixed('ask_next', lang);
}

/** What he still wants to know, or null if it is not in this language. */
function wonderIn(lang) {
  const line = recall('wonder');
  return line?.lang === lang ? line : null;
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

/** On the first screen he has forgotten something, or still wants to know something, or asks what he always asks. */
function greet() {
  const bit = dueToday();
  const lang = favouriteLang();
  const wonder = wonderIn(lang);
  const line = bit ? fixed('forgot_bit', $('lang').value || bit.line.lang) : (wonder ?? fixed('ask_next', lang));
  child.mood(bit ? 'confused' : 'waiting');
  bubble(line.says, line.means, line.lang);
  $('bubble').classList.toggle('big', !bit && !wonder);
  fit();
  return line;
}

async function leave() {
  newStep();
  if (listening) await stopRecording();
  goHome();
}

function goHome() {
  night = null;
  scene('home');
  const bit = dueToday();
  $('home').classList.toggle('due', Boolean(bit));
  const told = showPatches();
  $('again').hidden = !bit;
  $('onward').hidden = Boolean(bit) || !told;
  $('welcome').hidden = Boolean(bit) || told > 0;
  $('remind').onclick = () => remindHim(bit);
  $('see').hidden = !told;
  greet();
}

/* His quilt */

function showPatches() {
  const patches = allPatches();
  drawQuilt($('quilt'), patches);
  $('newest').innerHTML = newest(patches, 5);
  return patches.length;
}

function openQuilt() {
  newStep();
  bubble('');
  child.mood('happy');
  $('caption').textContent = 'Touch a patch to read what you told him';
  scene('quilt');
}

/** He remembers this page, the way you told it. */
function openPatch(patch) {
  newStep();
  // The patches of the first versions kept only a letter.
  const { told = [], spoken, lang, day } = patch;
  $('which').textContent = titleOf(patch);
  $('when').textContent = day
    ? `You told him on ${new Date(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`
    : 'You told him this one before he kept your words.';
  $('told').replaceChildren(
    ...told.map((words, i) => {
      const [className, tongue] = i % 2 ? ['you', spoken] : ['him', lang];
      const line = { className, dir: 'auto', lang: code(tongue ?? ''), textContent: words };
      return Object.assign(document.createElement('p'), line);
    }),
  );
  scene('story');
  $('told').scrollTop = 0;
  $('back').focus({ preventScroll: true });
  say(fixed('remembered', favouriteLang()), 'happy').then((still) => still && child.mood('waiting'));
}

function touchPatch({ target }) {
  const patch = target.closest('[data-nth]');
  if (patch) openPatch(allPatches()[patch.dataset.nth]);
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
  if (await say(fixed(line), 'happy')) say(wonderIn(night.lang) ?? fixed('ask_next'), 'waiting');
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

// If only pictures will do, Chrome on newer Android phones opens the gallery and
// leaves out the camera. One more type, even one that does not exist, brings it back.
if (navigator.userAgent.includes('Android')) $('photo').accept += ',android/camera';

// While you take the photo, a phone with little memory may close this page. Then
// `adding` is still there when the page opens again, and he tells you what to do.
$('photo').onclick = () => {
  voice.unlock();
  remember('adding', Date.now());
};
$('photo').oncancel = () => remember('adding', null);
$('photo').onchange = ({ target }) => {
  remember('adding', null);
  const [file] = target.files;
  target.value = '';
  if (file) openPhoto(file);
};

// On a computer, the picture can also be pasted or dropped on the first screen.
const atHome = () => document.body.dataset.scene === 'home';
const pictureIn = ({ files }) => [...files].find(({ type }) => type.startsWith('image/'));
const isDragged = ({ dataTransfer }) => dataTransfer.types.includes('Files');
const showDrop = (isOver) => document.body.classList.toggle('dropping', isOver);
document.onpaste = ({ clipboardData }) => {
  const picture = pictureIn(clipboardData);
  if (picture && atHome()) openPhoto(picture);
};
document.ondragover = (event) => {
  if (!isDragged(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = atHome() ? 'copy' : 'none';
  showDrop(atHome());
};
document.ondragleave = () => showDrop(false);
document.ondrop = (event) => {
  if (!isDragged(event)) return;
  event.preventDefault();
  showDrop(false);
  if (atHome()) openPhoto(pictureIn(event.dataTransfer));
};

$('close').onclick = () => {
  newStep();
  closeBook();
};
$('button').onclick = () => (listening ? finishTelling() : startRecording());
$('resend').onclick = () => takeIn(night.unheard);
$('typing').onsubmit = (event) => {
  event.preventDefault();
  const typed = $('words').value.trim();
  if (typed) takeIn({ typed });
};
$('words').onkeydown = (event) => {
  // While a word is still being composed, Enter belongs to the keyboard.
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  $('send').click();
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
$('see').onclick = $('back').onclick = openQuilt;
$('quilt').onclick = touchPatch;
$('quilt').onkeydown = (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  touchPatch(event);
};
$('more').onclick = $('leave').onclick = leave;

// Phones keep a page open for days. When you come back to it, he may have forgotten something.
document.onvisibilitychange = () => {
  keepLight();
  const news = Boolean(dueToday()) !== $('home').classList.contains('due');
  if (!document.hidden && atHome() && news) goHome();
};

window.onresize = showPatches;

talkBy('talk');
goHome();
if (Date.now() - recall('adding') < 10 * 60_000) explain('no_room');
remember('adding', null);
