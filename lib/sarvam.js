// Every call to Sarvam goes through this file, one function per skill.
//
//   hear          saaras:v4                  speech to text, 23 languages
//   nameLanguage  text-lid                   the language of words typed in English letters
//   chat          sarvam-105b                looks for a possible mix-up
//                 sarvam-105b-conversations  writes what Aryan says
//   judge         sarvam-prism               picks one option and says how sure it is
//   speak         bulbul:v3                  Aryan's voice
//   readPhoto     Sarvam Vision (doc-ai)     a picture of a page to blocks of text

const HOST = 'https://api.sarvam.ai';

// Aryan's voice. The browser also plays it 1.12 times faster without keeping
// the pitch, which is what makes it sound like a small child.
const VOICE = {
  model: 'bulbul:v3',
  speaker: 'pooja',
  pitch: 0.1,
  pace: 0.95,
  speech_sample_rate: 24000,
  output_audio_codec: 'mp3',
};

export class SarvamError extends Error {
  constructor(status, detail) {
    super(`Sarvam answered ${status}: ${detail}`);
    this.name = 'SarvamError';
    this.status = status;
  }
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function call(path, { json, form, timeout = 20_000 } = {}) {
  const request = { method: 'GET', headers: { 'api-subscription-key': process.env.SARVAM_API_KEY ?? '' } };
  if (json) {
    request.method = 'POST';
    request.headers['content-type'] = 'application/json';
    request.body = JSON.stringify(json);
  } else if (form) {
    request.method = 'POST';
    request.body = form;
  }

  // A busy model (503) or a rate limit (429) usually clears within a few seconds.
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(HOST + path, { ...request, signal: AbortSignal.timeout(timeout) });
    if (response.ok) return response;
    const busy = response.status === 429 || response.status === 503;
    if (!busy || attempt === 5) throw new SarvamError(response.status, (await response.text()).slice(0, 300));
    await wait(300 * 2 ** (attempt - 1));
  }
}

/** Turns a recording of up to 30 seconds into the words that were spoken. */
export async function hear(recording, names = [], spoken = 'unknown') {
  const form = new FormData();
  form.append('file', recording, recording.name || 'telling.webm');
  form.append('model', 'saaras:v4');
  // "translate" would lose the words that matter: tongs once came back as "a pan".
  form.append('mode', 'transcribe');
  form.append('language_code', spoken);
  if (names.length) form.append('keyterms', JSON.stringify(names));
  const response = await call('/speech-to-text', { form }).catch((error) => {
    // It cannot read this kind of recording. The page then sends another kind.
    if (error.status === 400 || error.status === 422) error.status = 415;
    throw error;
  });
  const { transcript, language_code: lang } = await response.json();
  return { text: (transcript ?? '').trim(), lang: lang ?? null };
}

/** Names the language of words that may be typed in English letters. It knows the 11 that Aryan speaks. */
export async function nameLanguage(text) {
  const response = await call('/text-lid', { json: { input: text.slice(0, 1000) } });
  const { language_code: lang } = await response.json();
  return lang ?? null;
}

/** Asks a chat model for a short answer and returns its text. */
export async function chat({ model, system, user, temperature, maxTokens }) {
  const json = {
    model,
    temperature,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  };
  // With reasoning on, sarvam-105b can use up all its tokens before it answers.
  if (model === 'sarvam-105b') json.reasoning_effort = 'none';
  const response = await call('/v2/chat/completions', { json });
  const { choices } = await response.json();
  return (choices?.[0]?.message?.content ?? '').trim();
}

/**
 * Asks Prism multiple-choice questions about a text.
 * `questions` is { id: { ask, options: { key: text } } }.
 * Returns { id: { key: probability } }.
 */
export async function judge(state, questions) {
  const json = {
    model: 'sarvam-prism',
    state,
    questions: Object.fromEntries(
      Object.entries(questions).map(([id, { ask, options }]) => [
        id,
        { type: 'choice', instructions: ask, criteria: options },
      ]),
    ),
  };
  const response = await call('/v2/systemone', { json });
  const { answers } = await response.json();
  return Object.fromEntries(Object.entries(answers).map(([id, answer]) => [id, answer.probabilities]));
}

/** Speaks one line as Aryan and returns the MP3 as a stream, so it can start playing early. */
export async function speak(text, lang) {
  const response = await call('/text-to-speech/stream', { json: { text, language_code: lang, ...VOICE } });
  return response.body;
}

/** Reads a picture of one page, or of two facing pages, and returns its blocks of text in reading order. */
export async function readPhoto(photo) {
  const form = new FormData();
  form.append('file', photo, photo.name || 'page.jpg');
  form.append('output_format', 'json');
  const { job_id: job } = await (await call('/doc-ai/v1/job/parse', { form })).json();

  const giveUp = Date.now() + 40_000;
  for (let pause = 500; ; pause = Math.min(pause + 150, 1500)) {
    await wait(pause);
    const { status } = await (await call(`/doc-ai/v1/job/${job}/status`)).json();
    const state = String(status).toLowerCase();
    if (state === 'completed' || state === 'partially_completed') break;
    if (state === 'failed' || state === 'rejected') throw new SarvamError(422, `the photo was ${state}`);
    if (Date.now() > giveUp) throw new SarvamError(504, 'the photo took too long');
  }

  const result = await (await call(`/doc-ai/v1/job/${job}/results`)).json();
  const pages = result.documents?.[0]?.pages ?? [];
  return pages
    .flatMap((page) => page.blocks ?? [])
    .sort((a, b) => a.reading_order - b.reading_order);
}
