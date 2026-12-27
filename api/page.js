// The reader has added a photo or a screenshot of the page.
//
// POST a form with `photo`, a JPEG of one page or of two facing pages. Returns
// the paragraphs, where each one is in the picture, and the names on the page.

import { chat, readPhoto } from '../lib/sarvam.js';
import { toParagraphs } from '../lib/page.js';
import { allow } from '../lib/limits.js';
import { badRequest, failed, tooMany } from '../lib/trouble.js';

const MOST_PHOTO = 4_000_000; // Vercel takes 4.5 MB at most, and the browser shrinks pictures to about 1 MB
const MOST_TEXT = 12_000;
const LEAST_TEXT = 120; // less than this is a cover, a wall or a blur, not a page

/** The names help Sarvam hear them right. Aryan can manage without them. */
async function namesOn(text) {
  const reply = await chat({
    model: 'sarvam-105b-conversations',
    system: 'List the names of people and places in this text, exactly as they are written there. At most 20. Reply with a JSON list of strings only, such as ["Hamid","Lucknow"], or [] if there are none.',
    user: text,
    temperature: 0.1,
    maxTokens: 300,
  }).catch(() => '[]');
  try {
    const names = JSON.parse(reply.slice(reply.indexOf('['), reply.lastIndexOf(']') + 1));
    return names.filter((name) => typeof name === 'string' && name && name.length <= 40).slice(0, 20);
  } catch {
    return [];
  }
}

export async function POST(request) {
  if (!allow(request, 'page', 20)) return tooMany();

  const form = await request.formData().catch(() => null);
  const photo = form?.get('photo');
  if (!(photo instanceof Blob) || !photo.type.startsWith('image/') || photo.size > MOST_PHOTO) {
    return badRequest('no_photo');
  }

  try {
    const found = toParagraphs(await readPhoto(photo));
    const paragraphs = found.map(({ text }) => text);
    const text = paragraphs.join('\n');
    if (text.length < LEAST_TEXT) return Response.json({ paragraphs: [] });
    if (text.length > MOST_TEXT) return badRequest('no_page');
    return Response.json({
      paragraphs,
      boxes: found.map(({ box }) => box),
      names: await namesOn(text),
    });
  } catch (error) {
    return failed(error);
  }
}
