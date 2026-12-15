# Bilingual invitation review

[Open the generic preview](https://invitation-stationery-preview.vercel.app/) · [Personalization and phone checks](PERSONALIZATION.md)

The public sample has five chapters, no personal settings and no active recipient. The private review uses the same bundled JavaScript and CSS. Its settings, screenshots and recordings are outside Git.

## Mobile screenshots

Both rows were captured from the deployed generic sample in Chromium at 390 × 844 with reduced motion. Each row shows the cover, invitation, countdown, venue, RSVP and closing.

![Arabic and English mobile screens](screenshots/bilingual-sample.jpg)

## Opening and deployment checks

- Source revision `7c03ac90d24f34293670f047a128182b5d2d2edb`. Vercel preview `dpl_7zqcmMYfkMvMDfk2ue38BLXhH91C` serves the public sample. The site has no automatic Git deployment.
- Compared the live homepage and a new query URL against the staged HTML. Confirmed identical JavaScript and CSS hashes on the public and authenticated versions. The stable alias resolves to the generic deployment. Requests without sign-in to the private HTML and bundles redirected to authentication.
- With default motion, Chromium and WebKit observed the same sheet throughout the 2.6-second animation. The envelope pocket moved below the viewport before navigation appeared. With reduced motion the seal skips animation. The optional play button shows it once. Unsupported clipping or disabled animations also skip motion.
- Checked localized copy, RTL gestures, keyboard activation, replay and focus. Checked personalized card clearance at eight viewport sizes from 320 × 568 to 1440 × 900. Confirmed five sections in both languages. The dress code is absent and program and gallery have no approved items.
- On the protected preview, checked the timer against the expected instant in a different browser timezone. Intercepted Arabic and English WhatsApp acceptance and decline drafts before transmission. Verified the recipient and count including zero for declines. No messages were sent.
- Passed lint, the production build, 14 unit tests and 34 Playwright tests locally. See the repository README for commands.

## Remaining checks

Check both languages on physical phones, including screen readers, venue entrance, WhatsApp handoff and recipient. There is no database or administration dashboard. No personalized public release without owner approval.
