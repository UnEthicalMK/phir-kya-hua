// Aryan has fallen asleep. What will he have forgotten by tomorrow?
//
// POST a form with
//   paragraphs, names, earlier  as in tell.js
//   lang                        the language he talked in tonight
//   about                       what sent the reader back to the page, as JSON {"q", "a"}, if anything did
//
// Returns { bit: { para, line } }: his question, and the paragraph that answers
// it. The browser keeps it until tomorrow. `bit` is null if there is nothing to ask.

import { answerIn } from '../public/languages.js';
import { langIn, pageIn, turnsIn } from '../lib/form.js';
import { forget, parseFacts } from '../lib/tomorrow.js';
import { withVoice } from '../lib/sign.js';
import { allow } from '../lib/limits.js';
import { badRequest, failed, tooMany } from '../lib/trouble.js';

export async function POST(request) {
  if (!allow(request, 'tomorrow', 30)) return tooMany();

  const form = await request.formData().catch(() => null);
  const page = form && pageIn(form);
  const turns = form && turnsIn(form);
  if (!page || !turns) return badRequest('no_page');
  const [about] = parseFacts(`{"facts":[${String(form.get('about') ?? '').slice(0, 600)}]}`);
  const lang = answerIn(langIn(form, 'lang'));

  try {
    const bit = await forget({ ...page, turns, lang, about });
    return Response.json({ bit: bit && { ...bit, line: withVoice(bit.line) } });
  } catch (error) {
    return failed(error);
  }
}
