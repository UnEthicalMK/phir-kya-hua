// Aryan has fallen asleep. What does he still ask in his sleep?
//
// POST a form with
//   earlier  tonight, as in tell.js
//   lang     the language he talked in
//   spoken   the language the reader told him in
//
// Returns { line }. It is null if no question fits what he heard.

import { answerIn } from '../public/languages.js';
import { sleepyQuestion } from '../lib/child.js';
import { langIn, turnsIn } from '../lib/form.js';
import { withVoice } from '../lib/sign.js';
import { allow } from '../lib/limits.js';
import { badRequest, failed, tooMany } from '../lib/trouble.js';

export async function POST(request) {
  if (!allow(request, 'wonder', 30)) return tooMany();

  const form = await request.formData().catch(() => null);
  const turns = form && turnsIn(form);
  if (!turns?.length) return badRequest('no_page');
  const lang = answerIn(langIn(form, 'lang'));

  try {
    const line = await sleepyQuestion(lang, answerIn(langIn(form, 'spoken') ?? lang), turns);
    return Response.json({ line: line && withVoice(line) });
  } catch (error) {
    return failed(error);
  }
}
