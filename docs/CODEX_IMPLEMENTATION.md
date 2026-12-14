# Codex implementation brief

## Goal
Build an original premium, mobile-first interactive wedding invitation. Reference for experience only: https://skillify-eg.pages.dev/templates/Template-08/ . Inspect all sections and swipe galleries in a real browser if available; do not copy source, exact layouts, photos or branding. The starter has generic placeholder content and rough CSS, not final artwork. The reference's exact animation timings were not verified.

## Design
Dark romantic black lace envelope, burgundy wax seal with a botanical monogram, reveal of embossed ivory stationery, antique gold #A18046, cream #F5F0E6, near-black #191612 and muted wine #641F31. Aim for tactile, editorial, refined—not a SaaS card dashboard. Large editorial serif, restrained script for names, readable Arabic type, no generic gradients as substitute for real textures. Use original self-hosted SVG lace, botanical line art, emboss textures, seals, paper and approved imagery. Keep design consistent across sections. Use placeholder initials, names and optional Islamic blessing (confirm wording before launch). No fabricated couple images. Audio is optional, off by default, with an accessible mute control and owner-approved content only.

## Phase 0 — Baseline
Check current main, create feature branch. Node 22; install dependencies, check supported versions and advisories, commit lockfile; run npm test and npm run build. Establish lint/type checks if appropriate, CI npm ci/test/build, and Playwright browser tests. Capture baseline screenshots at 375, 390, 430 and 1440px. Do not claim a passing browser test without actually running it.

## Phase 1 — Visual experience
1. Build full viewport opening envelope with accessible tap/Enter/Space activation. Animate seal release, flap lift and ivory card rise, then reveal content. Implement deterministic state (closed/opening/open), prevent double activation, manage focus, respect reduced motion and give instant fallback. Original CSS/SVG or approved custom artwork; use Motion only if justified, install a compatible version and commit lockfile.
2. Create invitation hero: botanical monogram, Arabic blessing and English optional translation, names, date, time, venue and scroll hint. Use real DOM text, responsive paper proportions, fine decorative border, subtle depth and emboss effects. No unconfirmed dates or venue.
3. Build a coherent sequence of swipeable full-width cards or cinematic scrolling scenes: invitation, countdown, venue with directions, program timeline, optional dress-code inspiration, RSVP, gallery, closing. Provide visible navigation, progress, previous/next controls and native scrolling; swipe must never trap vertical scrolling. Don't require swiping to reach content. Ensure smooth transitions and reduced-motion behavior.
4. Gallery: original or approved images only, 5+ configurable slots if supplied, thumbnails and full-screen accessible lightbox, previous/next, swipe, arrow keys, Esc, focus return, captions, responsive lazy-loaded WebP/AVIF and no metadata. Empty gallery is graceful; no hotlinks.
5. Countdown: explicit offset, verified event timezone, real current time, no negative values, celebration state after event, no per-second screen-reader spam. Maps link only if approved and valid. Program, dress code, photos and language configurable.

## Phase 2 — Optional bilingual support
Implement locale dictionaries for English and Arabic, correct dir/lang per locale, logical CSS properties and Arabic font fallbacks. Keep content editable in a single configuration. Add a language toggle if approved; check all sections at narrow widths. Do not infer required languages or final wording.

## Phase 3 — RSVP and private admin
Keep RSVP disabled by default until backend is configured, approved and tested. Prefer a server endpoint with Supabase Postgres, verified against current official docs. Require invitation-scoped random tokens (store hashes, avoid putting tokens into logs or analytics), rate limiting, server validation, guest cap per invitation, deadline checks, idempotent replies, secure update of an existing reply, generic errors, clear loading/success/failure state. Never fake success or store actual responses in localStorage. Collect only guest name, attendance and headcount; decline = 0. Design schema and versioned migrations; enable RLS, revoke direct anonymous read/write, test role boundaries and use server-only privileged credentials. Admin must use authenticated, explicitly authorized account with secure sessions; list responses, confirmed headcount, search/filter, CSV export with formula injection protection, and access logs without private data. Test unauthorized read/update, token guessing, duplicate requests, concurrency, malicious inputs, oversize guest count, deadline, and export. No guest records in repo; fixtures synthetic. No production resources or billing changes without approval.

## Phase 4 — Quality and deployment
Verify current hosting docs; Vercel preview only after approval. No real public deployment, domain or database until consent. Set noindex (not access control), implement proper invite authorization if private; avoid sharing personal data via social metadata. Use generic Open Graph until approved. Optimize first meaningful render, lazy load decorative art and gallery, prevent layout shifts. Aim for mobile Lighthouse performance/accessibility >=90 on a production build (report actual). Test Chrome Android and Safari iOS viewport behavior; keyboard, focus, touch, screen reader labels, reduced motion, slow network, 320px width and desktop. Add error/loading/empty states, check no console errors, no external asset hotlinks and no secrets in compiled output.

## Deliverables / PR sequence
PR 1: dependency lock, baseline CI, visual system and original assets.
PR 2: envelope and scene choreography, polished all-section layout, gallery swipe/lightbox, responsive and accessibility tests.
PR 3: optional bilingual/content system and final approved artwork integration.
PR 4: RSVP + admin behind disabled feature flag, migrations, security tests, setup docs.
PR 5: final QA and deployment readiness. Each PR must be independently reviewable, include screenshots, commands/results, assumptions, blockers and next steps. Don't merge or deploy without approval. Parallel agents can own isolated components with one integration owner; avoid conflicting shared files.

## Definition of done
A clean checkout installs, tests and builds; complete experience from envelope to closing; fully accessible tap/swipe/keyboard navigation; mobile no overflow; no unconfirmed info; real RSVP only with authorized backend; no unlicensed assets or exposed private info; actual test evidence and reproducible setup. If unavailable, report limitations and leave gated features disabled.

## Owner inputs needed before launch
Approved names and initials; event date, local time/timezone; venue/address/maps URL; invitation text and languages; schedule; dress code; RSVP deadline and guest limits; approved photos/artwork/audio (or none); visibility and invitation token strategy; authorized admin account and hosting choice. Keep private material out of public Git history.
