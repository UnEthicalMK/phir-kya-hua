// Keeps one visitor from using up the Sarvam credit for everybody. The counts
// live in memory, so each server instance keeps its own. That is enough to stop
// a script or a stuck button.

const HOUR = 60 * 60 * 1000;
const visits = new Map();

export function allow(request, what, mostPerHour) {
  const from =
    request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
  const key = `${what} ${from}`;
  const now = Date.now();
  const recent = (visits.get(key) ?? []).filter((time) => now - time < HOUR);
  if (recent.length >= mostPerHour) return false;
  if (visits.size > 5000) visits.clear();
  visits.set(key, [...recent, now]);
  return true;
}
