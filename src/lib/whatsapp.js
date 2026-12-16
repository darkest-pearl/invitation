export function whatsappRecipient({ enabled, phone }) {
  if (enabled !== true || typeof phone !== 'string') return null;
  const number = phone.trim().replace(/^\+/, '');
  return /^[1-9]\d{7,14}$/.test(number) ? number : null;
}

export function whatsappDraft(config) {
  const number = whatsappRecipient(config);
  if (!number || typeof config.apology !== 'string' || !config.apology.trim()) return null;
  const draft = new URL('https://wa.me/' + number);
  draft.searchParams.set('text', config.apology.trim());
  return draft.href;
}
