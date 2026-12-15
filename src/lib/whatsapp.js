import { validateRsvp } from './wedding.js';

export function whatsappRecipient({ enabled, phone }) {
  if (enabled !== true || typeof phone !== 'string') return null;
  const number = phone.trim().replace(/^\+/, '');
  return /^[1-9]\d{7,14}$/.test(number) ? number : null;
}

export function whatsappDraft(config, response) {
  const number = whatsappRecipient(config);
  const limit = config.maxGuests ?? Number.MAX_SAFE_INTEGER;
  if (!number || !Number.isSafeInteger(limit) || limit < 1) return null;
  const { value } = validateRsvp(response, limit);
  if (!value || /[\p{Cc}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(value.name)) return null;

  const message = [
    config[value.attendance],
    `${config.name}: ${value.name}`,
    `${config.count}: ${value.guests}`,
  ].join('\n');
  const draft = new URL('https://wa.me/' + number);
  draft.searchParams.set('text', message);
  return draft.href;
}
