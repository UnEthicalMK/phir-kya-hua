// Sends a form to the server and brings back the answer.

// A phone loses its line for a moment when it changes networks. If that happens,
// the form goes out again after these pauses.
const PAUSES = [1000, 3000];

/** Returns { trouble: 'no_answer' } if there is no answer within so many seconds. An old browser has no such timer, and waits. */
export async function post(address, form, seconds = 30) {
  for (const pause of [...PAUSES, null]) {
    try {
      const response = await fetch(address, { method: 'POST', body: form, signal: AbortSignal.timeout?.(seconds * 1000) });
      return await response.json();
    } catch (error) {
      console.warn(error);
      // A TypeError means that the line broke. Anything else would only fail once more.
      if (!pause || !(error instanceof TypeError)) break;
      await new Promise((done) => setTimeout(done, pause));
    }
  }
  return { trouble: 'no_answer' };
}
