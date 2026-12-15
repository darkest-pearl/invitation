# Wedding invitation

The invitation opens with a black lace envelope and continues through eight illustrated stationery scenes. Guests can scroll, swipe horizontally, use arrow keys or select a section on the progress line. The current review uses placeholders. RSVP is disabled and there is no backend.

[Open the owner preview](https://invitation-stationery-preview.vercel.app/) · [All screenshots and QA results](docs/REVIEW.md) · [Personalization checklist](docs/PERSONALIZATION.md)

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

- Edit public wedding content only in [src/wedding.config.js](src/wedding.config.js). Supply two initials separately. A null blessing hides both lines. Use an explicit UTC offset in any future event start and verify the event timezone. The English preview includes the starter Arabic blessing for review. Language and direction are explicit.
- [App](src/App.jsx) switches between the cover and the invitation and restores focus on replay. [Envelope](src/components/Envelope.jsx) owns the opening animation, blocks double activation and bypasses movement when reduced motion is requested. CSS handles the seal, hinge and insert. A timeout guards against missing animation events.
- [InvitationHero](src/components/InvitationHero.jsx) renders real text. [Details](src/components/Details.jsx) keeps the other sections accessible by scrolling. Gallery items use local `src` and `alt` with optional `thumbnail` and `caption`. Keep the public gallery empty until approved assets are available.
- [Global CSS](src/styles.css) defines the palette, typography, paper and responsive backdrop. Component styles live beside each component. See [asset provenance](public/assets/README.md).

## Boundaries

The repository is public. Keep guest data, private photos, credentials and unapproved event details out of Git and client bundles. The robots meta tag requests no indexing and provides no access control.

The RSVP fieldset is unconditionally disabled. Client validation is only a preview. The future invitation-scoped server endpoint, private admin, database policies and required security tests are described in [the implementation brief](docs/CODEX_IMPLEMENTATION.md). Obtain approval before enabling submissions or deploying.

Before distribution, personalize the invitation with approved content, verify gestures and screen-reader behavior on real devices and obtain final owner approval.
