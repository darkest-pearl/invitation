// The configured wall clock and UTC offset must both describe the event zone.
// A round trip also catches normalized dates and nonexistent spring-forward times.
export function eventTime(target, timezone) {
  if (typeof target !== 'string' || typeof timezone !== 'string' || !/^[A-Za-z]/.test(timezone)) {
    return null;
  }
  const timestamp = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;
  const match = timestamp.exec(target);
  if (!match || match[4] === '-00:00') return null;
  const end = Date.parse(target);
  if (!Number.isFinite(end)) return null;
  try {
    const format = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const parts = Object.fromEntries(format.formatToParts(end).map(({ type, value }) => [type, value]));
    const date = `${parts.year}-${parts.month}-${parts.day}`;
    const time = `${parts.hour}:${parts.minute}`;
    return date === match[1] && time === match[2] && parts.second === (match[3] ?? '00') ? end : null;
  } catch {
    return null;
  }
}

export function countdown(end, now = Date.now()) {
  if (!Number.isFinite(end) || !Number.isFinite(now)) return null;
  // Keep the last second visible until the actual event instant.
  const seconds = Math.max(0, Math.ceil((end - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}

export function validateRsvp({ name, attendance, guests }, maxGuests = 4) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName || cleanName.length > 120) return { error: 'Enter a name between 1 and 120 characters.' };
  if (!['accept', 'decline'].includes(attendance)) return { error: 'Choose whether you will attend.' };
  if (attendance === 'accept' && (!Number.isInteger(guests) || guests < 1 || guests > maxGuests)) return { error: 'Invalid guest count.' };
  return { value: { name: cleanName, attendance, guests: attendance === 'decline' ? 0 : guests } };
}

function isDestination(value) {
  const text = value.trim();
  return text.length > 0 && !/^(?:[\w+.-]+:|\/\/)/.test(text);
}

export function safeDirections(url, approved = false) {
  if (approved !== true || typeof url !== 'string' || !/^https:\/\//i.test(url)) return null;
  try {
    const parsed = new URL(url);
    const { hostname, pathname, searchParams } = parsed;
    if (parsed.username || parsed.password || parsed.port || parsed.hash) return null;

    // The owner must check a short link's final destination before approving it.
    if (hostname === 'maps.app.goo.gl') {
      return /^\/[a-zA-Z0-9_-]+\/?$/.test(pathname) &&
        [...searchParams.keys()].every(key => key === 'g_st') ? parsed.href : null;
    }
    if (hostname !== 'www.google.com' && hostname !== 'maps.google.com') return null;

    function hasDestination(key) {
      const values = searchParams.getAll(key);
      return values.length === 1 && isDestination(values[0]);
    }
    const api = searchParams.getAll('api');
    if (api.length === 1 && api[0] === '1') {
      if (/^\/maps\/dir\/?$/.test(pathname) && hasDestination('destination')) return parsed.href;
      if (/^\/maps\/search\/?$/.test(pathname) && hasDestination('query')) return parsed.href;
    }
    const place = /^\/maps\/place\/([^/]+)/.exec(pathname);
    if (place && isDestination(decodeURIComponent(place[1].replaceAll('+', ' ')))) return parsed.href;
    const mapRoot = /^\/maps\/?$/.test(pathname) || (hostname === 'maps.google.com' && pathname === '/');
    return mapRoot && hasDestination('q') ? parsed.href : null;
  } catch {
    return null;
  }
}
