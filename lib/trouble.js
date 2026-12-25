// Turns anything that goes wrong into a short code the page can explain.

const answer = (status, trouble) => Response.json({ trouble }, { status });

export const badRequest = (trouble) => answer(400, trouble);
export const tooMany = () => answer(429, 'too_many');

export function failed(error) {
  console.error(error);
  if (error.status === 415) return answer(415, 'odd_sound');
  if (error.status === 402) return answer(503, 'no_credit');
  if (error.status === 401 || error.status === 403) return answer(503, 'no_key');
  return answer(502, 'no_answer');
}
