// The reader has told Aryan something.
//
// POST a form with
//   telling     the recording, up to 30 seconds, or
//   typed       the same in writing
//   paragraphs  the page, as a JSON list of strings
//   names       people and places on the page, as a JSON list (helps the hearing)
//   earlier     tonight so far, as a JSON list that takes turns: what Aryan asked, what the reader said, ...
//   asked       the question that this telling answers, if there was one
//   lookedBack  "yes" if the reader has already looked at the page again tonight
//   spoken      the language, if the telling is too short to tell it from
//   chosen      the language the reader picked for Aryan, or nothing if he should answer in theirs

import { langIn, pageIn, tellingIn, turnsIn, understand } from '../lib/form.js';
import { listen } from '../lib/listen.js';
import { withVoice } from '../lib/sign.js';
import { allow } from '../lib/limits.js';
import { badRequest, failed, tooMany } from '../lib/trouble.js';

export async function POST(request) {
  if (!allow(request, 'tell', 60)) return tooMany();

  const form = await request.formData().catch(() => null);
  const telling = form && tellingIn(form);
  if (!telling) return badRequest('no_sound');
  const page = pageIn(form);
  const turns = turnsIn(form);
  if (!page || !turns) return badRequest('no_page');
  const { paragraphs, names } = page;
  const asked = String(form.get('asked') ?? '').slice(0, 300);
  const lookedBack = form.get('lookedBack') === 'yes';

  try {
    const { text, lang: spoken } = await understand(telling, names, langIn(form, 'spoken'));
    if (!text) return Response.json({ heard: '' });

    turns.push({ asked, said: text });
    const { look, next, ...rest } = await listen({
      paragraphs,
      turns,
      spoken,
      chosen: langIn(form, 'chosen'),
      lookedBack,
    });
    if (look?.line) look.line = withVoice(look.line);
    return Response.json({ heard: text, spoken, ...rest, look, next: withVoice(next) });
  } catch (error) {
    return failed(error);
  }
}
