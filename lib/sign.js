// Aryan's voice costs money, and the link is public. So the server signs every
// line it writes, and only speaks lines that carry its own signature.

import { createHmac, timingSafeEqual } from 'node:crypto';

const digest = (lang, text) =>
  createHmac('sha256', process.env.SARVAM_API_KEY ?? '')
    .update(`aryan says\n${lang}\n${text}`)
    .digest('base64url');

export function isOurs(lang, text, signature) {
  const expected = Buffer.from(digest(lang, text));
  const given = Buffer.from(String(signature ?? ''));
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Adds the address where the browser can fetch this line as sound. If the line is
 * also written in a language he cannot speak, that is what the reader sees.
 */
export function withVoice({ written, ...line }) {
  const query = new URLSearchParams({ lang: line.lang, text: line.says, by: digest(line.lang, line.says) });
  return { ...line, ...written, voice: `/api/speak?${query}` };
}
