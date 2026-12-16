# Wedding invitation

Arabic opens by default. Switch to English from the cover or the invitation. Tap the seal or the play button and the real card rises from the lace envelope, then guests can swipe, use arrow keys or jump between five scenes. The public build uses generic copy and disables replies.

[Earlier public sample](https://invitation-stationery-preview.vercel.app/) · [All screenshots and QA results](docs/REVIEW.md) · [Personalization checklist](docs/PERSONALIZATION.md)

## Local setup

Use Node 22.12 or newer in the 22.x line. No secrets or external services are required.

```sh
npm ci
npm run dev
```

## Verification

```sh
npm run lint
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
```

On Linux CI, install Playwright with `--with-deps`. Browser tests start the production preview at `http://127.0.0.1:4173`. Leave that port free. Rebuild before rerunning them after edits. The GitHub Actions workflow runs these checks for pull requests and pushes to main. It has no deployment step.

## Project structure

- [The central configuration](src/wedding.config.js) supplies both languages, names, times, venue and RSVP settings. The public defaults contain no event data. Keep personalized overrides outside this repository.
- [App](src/App.jsx) owns the opening and restores focus on replay. The normal seal and play button run the same 4.5-second opening with either motion preference. A separate control opens instantly. See [the timeline](src/lib/opening.js) and [device diagnostics](docs/REVIEW.md).
- [InvitationHero](src/components/InvitationHero.jsx) renders real text. [Details](src/components/Details.jsx) keeps all scenes mounted. [Navigation](src/components/SceneNavigation.jsx) moves or fades two cards together and keeps long cards vertically scrollable. Horizontal movement mirrors in Arabic. The wax seal and Play animation both opt into the full opening and all transitions. Open without animation skips both under either system preference. The choice survives language changes, mute and a return to the cover until another opening choice is made. Gallery items use local `src` and `alt` with optional `thumbnail` and `caption`. Keep the public gallery empty until approved assets are available.
- [Silk at Dusk](docs/SOUNDTRACK.md) is the optional original soundtrack. Only the protected review enables music. Tap the circular speaker to mute before opening or during playback.
- [Global CSS](src/styles.css) defines the palette, typography, paper and responsive backdrop. Component styles live beside each component. See [asset provenance](public/assets/README.md).

## Chapter transitions

Adjust `transitions` in [the central configuration](src/wedding.config.js), or supply individual chapter overrides in the private settings. Each entry accepts `type` and `durationMs`. A return trip uses the same style in reverse. Jumps between nonadjacent chapters use the later chapter's settings in both directions.

| Chapter | Type | Duration | Effect |
| --- | --- | ---: | --- |
| countdown | vertical | 1450 ms | The invitation lifts and the countdown rises from below. |
| location | crossfade | 1500 ms | The incoming paper scales from 96.5% to full size. |
| rsvp | horizontal | 1300 ms | The sheets travel together in reading order. |
| closing | dissolve | 1750 ms | The reply fades back to silk before the signature appears. |

## Boundaries

The repository is public. Keep guest data, private photos, credentials and unapproved event details out of Git and client bundles. The robots meta tag requests no indexing and provides no access control.

Attendance is assumed. Only a guest who cannot attend needs to respond. The single decline button opens a localized WhatsApp apology when the recipient is enabled and valid. The guest sends it from WhatsApp. No database, administration tools or server-side submission are used. Never put a real recipient into a public preview.

Before distribution, personalize the invitation with approved content, verify gestures and screen-reader behavior on real devices and obtain final owner approval.
