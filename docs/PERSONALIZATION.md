# Private owner review

The public sample is Arabic-first with an English switch. It has no event data, public contact or active RSVP. The five chapters are the invitation, countdown, venue, RSVP and closing. Optional program and gallery content remain empty. Dress code is removed.

## Packaging

1. Build the generic site using `npm run build`. Keep `dist` generic. Work from a separate copy outside the checkout for the owner review.
2. In the private copy only, provide a JSON data block in the document head with `type="application/json"` and `id="owner-settings"`. Escape every less-than sign in the serialized data as `\u003c`. Include a separate `invitation-build` meta tag to identify the source revision and content variant.
3. [wedding.config.js](../src/wedding.config.js) reads this block once. Use `ar` and `en` records, each with `couple.bride`, `couple.groom`, `venue.name`, `venue.address` and optional `hero` overrides. Set top-level `initials` in monogram order, `locale`, `timezone`, `eventStart`, `eventEnd`, `mapsUrl`, `mapsApproved` and `rsvp`. Both times require an explicit offset consistent with the IANA event zone.
4. WhatsApp needs `rsvp.enabled` and `rsvp.phone` with international digits. A null `maxGuests` means no invitation-specific limit. Accepts use a positive whole count of adult women, including the respondent. Declines use zero. No submission happens on this site. The guest must press Send in WhatsApp.
5. Deploy the private copy only to an authenticated Preview. Check unauthenticated requests are blocked and the public alias remains generic. Anyone who can load the private HTML can read the event settings and phone. Do not publish the owner copy or its screenshots to Git. A guest release requires separate owner approval.

## Phone checks

- On iPhone Safari and Android Chrome, open the protected URL while signed into the authorized account. Check both languages and the placement of the invitation after the flap opens. Check a fresh tab as well as a reload.
- With reduced motion enabled, check that the seal and play button still show all five stages. Use “فتح فوري دون حركة” or “Open without animation” for an immediate opening. Replay from the final card. Append `?diagnostics=1` to the protected URL to see the build, capabilities, phase, duration and fallback reason. Confirm playback on the affected device before approval.
- Check the venue pin and entrance. Test the proposed WhatsApp recipient and message without pressing Send. Verify the name, decision and adult women count. Check both an acceptance and a decline.
- Verify zoom, vertical scrolling, horizontal gestures in both languages and VoiceOver or TalkBack navigation.
