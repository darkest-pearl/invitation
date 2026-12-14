export function countdown(target, now = Date.now()) {
  if (typeof target !== 'string' || !/(?:Z|[+-]\d{2}:\d{2})$/i.test(target)) return null;
  const end = Date.parse(target);
  if (!Number.isFinite(end) || !Number.isFinite(now)) return null;
  const seconds = Math.max(0, Math.floor((end - now) / 1000));
  return { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
}
export function validateRsvp({ name, attendance, guests }, maxGuests = 4) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName || cleanName.length > 120) return { error: 'Enter a name between 1 and 120 characters.' };
  if (!['accept', 'decline'].includes(attendance)) return { error: 'Choose whether you will attend.' };
  if (attendance === 'accept' && (!Number.isInteger(guests) || guests < 1 || guests > maxGuests)) return { error: 'Invalid guest count.' };
  return { value: { name: cleanName, attendance, guests: attendance === 'decline' ? 0 : guests } };
}
export function safeDirections(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ['www.google.com', 'maps.google.com', 'maps.app.goo.gl'].includes(parsed.hostname) && !parsed.username && !parsed.password ? parsed.href : null;
  } catch { return null; }
}
