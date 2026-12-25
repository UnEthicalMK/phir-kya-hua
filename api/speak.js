// Bittu says one line out loud.
//
// GET ?lang=hi-IN&text=...            one of his fixed lines
// GET ?lang=hi-IN&text=...&by=...     a line this server wrote and signed

import { LINES } from '../public/lines.js';
import { speak } from '../lib/sarvam.js';
import { isOurs } from '../lib/sign.js';
import { allow } from '../lib/limits.js';
import { badRequest, failed, tooMany } from '../lib/trouble.js';

export async function GET(request) {
  const { searchParams } = new URL(request.url, 'http://localhost');
  const lang = searchParams.get('lang') ?? '';
  const text = searchParams.get('text') ?? '';
  const fixed = Object.values(LINES).some((line) => line[lang] === text);
  if (!fixed && !isOurs(lang, text, searchParams.get('by'))) return badRequest('not_our_line');
  if (!allow(request, 'speak', 200)) return tooMany();

  try {
    return new Response(await speak(text, lang), {
      headers: {
        'content-type': 'audio/mpeg',
        // The browser and Vercel both keep the sound, so nobody pays for a line twice.
        'cache-control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch (error) {
    return failed(error);
  }
}
