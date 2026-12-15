# December 15 owner review

[Open the generic preview](https://invitation-stationery-preview.vercel.app/). It is visible to anyone with the URL. The project has no Git integration, guest records, RSVP endpoint or production invitation.

Tap the wax seal or press Enter or Space. Scroll naturally, swipe horizontally, use the keyboard arrows, or select a chapter on the progress line. The last scene returns to the envelope. Reduced motion skips the opening sequence.

## Continuous opening

[Watch or download the MP4](screenshots/transition/opening.mp4?raw=true) · [Chromium mobile](screenshots/transition/mobile.jpg) · [WebKit mobile](screenshots/transition/webkit.jpg) · [Chromium desktop](screenshots/transition/desktop.jpg)

The real-time recording shows the signed-out preview in Chromium at 390 × 844, including a pause before and after the 2.6-second extraction. The frame studies below use the same deployment with the animations paused at specific times. The last frame shows the settled invitation with navigation.

| [Sealed](screenshots/transition/opening-0000.jpg) | [Release, 0.28 s](screenshots/transition/opening-0280.jpg) | [Hinge, 0.665 s](screenshots/transition/opening-0665.jpg) | [Inside the pocket, 1.17 s](screenshots/transition/opening-1170.jpg) |
| --- | --- | --- | --- |
| ![Sealed envelope](screenshots/transition/opening-0000.jpg) | ![Seal lifting](screenshots/transition/opening-0280.jpg) | ![Flap turning](screenshots/transition/opening-0665.jpg) | ![Invitation behind the pocket](screenshots/transition/opening-1170.jpg) |
| [Rising, 1.47 s](screenshots/transition/opening-1470.jpg) | [Envelope dropping, 1.74 s](screenshots/transition/opening-1740.jpg) | [Expanding, 2.2 s](screenshots/transition/opening-2200.jpg) | [Settled, 2.9 s](screenshots/transition/opening-2900.jpg) |
| ![Invitation rising](screenshots/transition/opening-1470.jpg) | ![Pocket sliding down](screenshots/transition/opening-1740.jpg) | ![Invitation expanding](screenshots/transition/opening-2200.jpg) | ![Settled invitation with navigation](screenshots/transition/opening-2900.jpg) |

The live sheet stays mounted and inert behind the front pocket until its motion ends. Its size and starting position come from the actual cover and localized sheet at activation. The opening tests check element identity, delayed navigation, pocket exit, keyboard replay and Arabic language and direction attributes. The site retains the configured language. It does not translate the wording.

## Screenshots

These Chromium screenshots show the eight scenes and envelope with placeholders and reduced motion.

| Scene | 390 × 844 | 1440 × 900 |
| --- | --- | --- |
| Envelope | [Mobile](screenshots/milestone-2/cover-390.jpg) | [Desktop](screenshots/milestone-2/cover-1440.jpg) |
| Invitation | [Mobile](screenshots/milestone-2/invitation-390.jpg) | [Desktop](screenshots/milestone-2/invitation-1440.jpg) |
| Countdown | [Mobile](screenshots/milestone-2/countdown-390.jpg) | [Desktop](screenshots/milestone-2/countdown-1440.jpg) |
| Venue | [Mobile](screenshots/milestone-2/location-390.jpg) | [Desktop](screenshots/milestone-2/location-1440.jpg) |
| Program | [Mobile](screenshots/milestone-2/program-390.jpg) | [Desktop](screenshots/milestone-2/program-1440.jpg) |
| Dress code | [Mobile](screenshots/milestone-2/dress-390.jpg) | [Desktop](screenshots/milestone-2/dress-1440.jpg) |
| RSVP preview | [Mobile](screenshots/milestone-2/rsvp-390.jpg) | [Desktop](screenshots/milestone-2/rsvp-1440.jpg) |
| Gallery | [Mobile](screenshots/milestone-2/gallery-390.jpg) | [Desktop](screenshots/milestone-2/gallery-1440.jpg) |
| Closing | [Mobile](screenshots/milestone-2/closing-390.jpg) | [Desktop](screenshots/milestone-2/closing-1440.jpg) |

## What was verified

- A clean install on Node 22.19.0 and npm 10.9.3 reported zero known vulnerabilities. Lint, nine unit tests, the production build and 26 Playwright checks passed on Windows.
- Checked 320, 375, 390, 430 and 1440 CSS pixels. Inspected the typography, art placement, card margins, reserved space for navigation and closing signature. Reframed the short-screen invitation and RSVP card to clear the fixed controls. Kept the four-unit display readable when the date is missing.
- Chromium and WebKit opened the signed-out review link, visited all eight scenes, decoded their artwork and returned to the envelope without page errors, console errors or failed HTTP requests in the final walkthrough. Chromium also navigated via a touch swipe and native vertical scroll.
- Before the continuous opening update, mobile Lighthouse 12.8.2 on the deployed opening screen measured performance 96 and accessibility 100. First contentful paint was 1.2 s, largest contentful paint 2.7 s, total blocking time 0 ms and cumulative layout shift 0. This is a single lab run.
- In-memory fixtures tested a five-image gallery with responsive sources, decoding errors, navigation, Escape and focus restoration. Additional fixtures covered event timing, Maps approval, program entries, palette swatches, RTL and omitted sections. These fixtures never ship.

## Before distribution

Use the [personalization checklist](PERSONALIZATION.md) for December 16. Verify the actual venue link, event timezone and copy. Check the approved content on physical iOS Safari and Android Chrome with VoiceOver and TalkBack. The program, countdown and gallery in the current owner review deliberately show pending states. No photos have been supplied. There is no language switcher. RSVP remains unavailable pending a secure backend and authorization. Release requires separate owner approval.
