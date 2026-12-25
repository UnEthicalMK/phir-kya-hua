// Bittu has forgotten something from another night, and the reader reminds him.
//
// POST a form with
//   telling or typed, paragraphs, names, spoken  as in tell.js
//   asked                                        his question
//
// Returns what he heard, and in `took` how it fits the page: "right", "wrong",
// "forgot" or "aside".

import { answerIn } from '../lib/bittu.js';
import { langIn, pageIn, tellingIn, understand } from '../lib/form.js';
import { reminded } from '../lib/tomorrow.js';
import { allow } from '../lib/limits.js';
import { badRequest, failed, tooMany } from '../lib/trouble.js';

export async function POST(request) {
  if (!allow(request, 'tell', 60)) return tooMany();

  const form = await request.formData().catch(() => null);
  const telling = form && tellingIn(form);
  if (!telling) return badRequest('no_sound');
  const page = pageIn(form);
  if (!page) return badRequest('no_page');
  const asked = String(form.get('asked') ?? '').slice(0, 300);

  try {
    const { text, lang } = await understand(telling, page.names, langIn(form, 'spoken'));
    if (!text) return Response.json({ heard: '' });
    const took = await reminded(page.paragraphs, { asked, said: text });
    return Response.json({ heard: text, spoken: lang, lang: answerIn(lang), took });
  } catch (error) {
    return failed(error);
  }
}
