import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countdown, eventTime, validateRsvp, safeDirections } from '../src/lib/wedding.js';

const now = Date.parse('2027-03-01T00:00:00Z');

test('countdown uses elapsed time from a verified local event instant', () => {
  const end = eventTime('2027-03-02T03:01:02+02:00', 'Europe/Helsinki');
  assert.deepEqual(countdown(end, now), { days: 1, hours: 1, minutes: 1, seconds: 2 });
  assert.equal(eventTime('2027-03-01T00:00Z', 'UTC'), now);
  assert.equal(eventTime('2027-03-01T05:45:00.123+05:45', 'Asia/Kathmandu'), now + 123);
  assert.equal(eventTime('2027-02-28T20:30-03:30', 'America/St_Johns'), now);
  assert.equal(eventTime('2028-02-29T00:00+00:00', 'UTC'), Date.UTC(2028, 1, 29));
});

test('countdown rounds up through the final millisecond and never goes negative', () => {
  assert.equal(countdown(now + 1, now).seconds, 1);
  assert.equal(countdown(now + 1001, now).seconds, 2);
  for (const end of [now, now - 1, now - 86400000]) {
    assert.deepEqual(countdown(end, now), { days: 0, hours: 0, minutes: 0, seconds: 0 });
  }
  assert.equal(countdown(null, now), null);
  assert.equal(countdown(now, NaN), null);
});

test('unconfirmed, malformed and impossible times remain pending', () => {
  for (const target of [
    null, 'invalid', '2027-03-01', '2027-03-01T12:00:00', '2027-03-01T12:00-00:00',
    '2027-02-29T12:00Z', '2027-04-31T12:00Z', '2027-03-01T24:00Z', '2027-03-01T00:00+00:60',
  ]) assert.equal(eventTime(target, 'UTC'), null, String(target));
  for (const zone of [null, undefined, '', 'Unknown/City', '+00:00', 'Asia/Dubai']) {
    assert.equal(eventTime('2027-03-01T00:00Z', zone), null, String(zone));
  }
});

test('DST gaps fail and explicit offsets disambiguate repeated local times', () => {
  const zone = 'America/New_York';
  assert.equal(eventTime('2024-03-10T02:30-05:00', zone), null);
  assert.equal(eventTime('2024-03-10T02:30-04:00', zone), null);
  const earlier = eventTime('2024-11-03T01:30-04:00', zone);
  const later = eventTime('2024-11-03T01:30-05:00', zone);
  assert.equal(later - earlier, 3600000);
});

test('RSVP accepts valid name and count', () => assert.deepEqual(validateRsvp({name:'  Example Guest ',attendance:'accept',guests:2}),{value:{name:'Example Guest',attendance:'accept',guests:2}}));
test('declines normalize headcount to zero', () => assert.equal(validateRsvp({name:'Guest',attendance:'decline',guests:4}).value.guests,0));
test('invalid attendance, name or count is rejected', () => { for (const entry of [{name:'',attendance:'accept',guests:1},{name:'Guest',attendance:'maybe',guests:1},{name:'Guest',attendance:'accept',guests:0},{name:'Guest',attendance:'accept',guests:5},{name:'Guest',attendance:'accept',guests:1.5}]) assert.ok(validateRsvp(entry).error); });

test('only explicitly approved directions and Maps share links are displayed', () => {
  for (const url of [
    'https://www.google.com/maps/dir/?api=1&destination=0%2C0',
    'https://www.google.com/maps/search/?api=1&query=Example',
    'https://www.google.com/maps/place/Example/@0,0,14z',
    'https://maps.google.com/?q=Example',
    'https://maps.app.goo.gl/example',
    'https://maps.app.goo.gl/example?g_st=ic',
  ]) {
    assert.equal(safeDirections(url), null);
    assert.equal(safeDirections(url, false), null);
    assert.equal(safeDirections(url, 'true'), null);
    assert.equal(safeDirections(url, true), url);
  }
});

test('approval does not bypass map host, path or destination validation', () => {
  for (const url of [
    null, 'invalid', 'javascript:alert(1)', 'http://maps.google.com/?q=Example',
    'https://maps.google.com.evil.test/?q=Example', 'https://user@maps.google.com/?q=Example',
    'https://maps.google.com:8080/?q=Example', 'https://www.google.com/',
    'https://www.google.com/url?q=https://example.test', 'https://www.google.com/maps/place/',
    'https://www.google.com/maps/place/+++/', 'https://www.google.com/maps/place/https%3A%2F%2Fexample.test',
    'https://www.google.com/maps/dir/?api=1&destination=%20',
    'https://www.google.com/maps/dir/?api=1&api=0&destination=Example',
    'https://www.google.com/maps/dir/?api=1&destination=A&destination=B',
    'https://www.google.com/maps/dir/?destination=Example',
    'https://maps.google.com/?q=https://example.test',
    'https://maps.app.goo.gl/', 'https://maps.app.goo.gl/example/other',
    'https://maps.app.goo.gl/example?url=https://example.test',
  ]) assert.equal(safeDirections(url, true), null, String(url));
});
