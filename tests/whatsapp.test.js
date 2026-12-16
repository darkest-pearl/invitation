import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whatsappDraft, whatsappRecipient } from '../src/lib/whatsapp.js';
import { localize } from '../src/wedding.config.js';

// Fictional NANP number. These tests construct URLs in memory only.
const config = { enabled: true, phone: '+12025550123', apology: 'Thank you & congratulations!' };

test('WhatsApp requires explicit consent and a plain international phone number', () => {
  assert.equal(whatsappRecipient({ ...config, enabled: 'true' }), null);
  assert.equal(whatsappRecipient(config), '12025550123');
  assert.equal(whatsappDraft({ ...config, enabled: false }), null);
  for (const phone of [
    null, '', '+0', '02025550123', '++12025550123', '1202555012345678', '12025550123?x=2',
    'wa.me/12025550123', 'https://example.invalid', '+12025550123#frag', 12025550123,
  ]) assert.equal(whatsappDraft({ ...config, phone }), null);
});

for (const [locale, label] of [['ar', 'الاعتذار عن الحضور'], ['en', 'Regretfully decline']]) {
  test(locale + ' decline includes only the localized WhatsApp apology', () => {
    const copy = localize(locale).rsvp;
    assert.equal(copy.decline, label);
    assert.equal(whatsappDraft(copy), null);
    const draft = new URL(whatsappDraft({ ...copy, enabled: true, phone: config.phone }));
    assert.equal(draft.origin, 'https://wa.me');
    assert.equal(draft.pathname, '/12025550123');
    assert.equal(draft.hash, '');
    assert.deepEqual([...draft.searchParams], [['text', copy.apology]]);
  });
}

test('punctuation remains in the message instead of creating extra parameters', () => {
  const apology = '  Thank you & congratulations! + #1?  ';
  const draft = new URL(whatsappDraft({ ...config, apology }));
  assert.deepEqual([...draft.searchParams], [['text', apology.trim()]]);
});

test('missing or empty apology text cannot open a draft', () => {
  for (const apology of [null, undefined, 1, '', '   ']) {
    assert.equal(whatsappDraft({ ...config, apology }), null);
  }
});
