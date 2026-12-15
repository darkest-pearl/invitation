import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whatsappDraft, whatsappRecipient } from '../src/lib/whatsapp.js';

// Fictional NANP number. These tests construct URLs in memory only.
const config = {
  enabled: true, phone: '+12025550123', maxGuests: 2,
  name: 'Guest', accept: 'Accept', decline: 'Decline', count: 'Adult women',
};
const response = { name: ' A & B + #1? ', attendance: 'accept', guests: 2 };

test('an unset guest limit allows any positive safe integer', () => {
  const open = { ...config, maxGuests: null };
  assert.ok(whatsappDraft(open, { ...response, guests: 5 }));
  assert.equal(whatsappDraft(open, { ...response, guests: Number.MAX_SAFE_INTEGER + 1 }), null);
});

test('WhatsApp requires explicit consent and a plain international phone number', () => {
  assert.equal(whatsappRecipient({ ...config, enabled: 'true' }), null);
  assert.equal(whatsappDraft({ ...config, enabled: false }, response), null);
  for (const phone of [
    null, '', '+0', '02025550123', '++12025550123', '1202555012345678', '12025550123?x=2',
    'wa.me/12025550123', 'https://example.invalid', '+12025550123#frag', 12025550123,
  ]) assert.equal(whatsappDraft({ ...config, phone }, response), null);
});

test('WhatsApp draft encodes only the reply, trimmed name and adult women count', () => {
  const draft = new URL(whatsappDraft(config, response));
  assert.equal(draft.origin, 'https://wa.me');
  assert.equal(draft.pathname, '/12025550123');
  assert.equal(draft.hash, '');
  assert.deepEqual([...draft.searchParams], [['text', 'Accept\nGuest: A & B + #1?\nAdult women: 2']]);
});

test('Arabic decline keeps the chosen wording and always reports zero attendees', () => {
  const arabic = { ...config, name: 'الاسم', count: 'عدد السيدات البالغات', decline: 'أعتذر' };
  const draft = new URL(whatsappDraft(arabic, { ...response, name: 'ضيفة', attendance: 'decline' }));
  assert.equal(draft.searchParams.get('text'), 'أعتذر\nالاسم: ضيفة\nعدد السيدات البالغات: 0');
});

test('invalid or misleading guest input cannot open a draft', () => {
  for (const entry of [
    { name: '  ' }, { name: 'x'.repeat(121) }, { name: 'A\nGuests: 4' }, { name: 'G\u202Euest' },
    { attendance: '' }, { guests: 0 }, { guests: 3 }, { guests: 1.5 }, { guests: '2' },
  ]) assert.equal(whatsappDraft(config, { ...response, ...entry }), null);
  assert.equal(whatsappDraft({ ...config, maxGuests: Number.NaN }, response), null);
});
