# Protected opening review

**The owner confirmed full seal playback on the affected device. Production still requires separate approval.** Use the new unique protected URL supplied privately. The public generic sample is an earlier build. Private settings and recordings stay outside Git.

## Chapter motion after build ced266d

In ced266d the seal set the opt-in flag to false. With reduced motion enabled, navigation skipped every transition after that full opening. Conversely, Open without animation could still animate the cards on a device without reduced motion. A single explicit motion mode now governs the entire invitation. The seal and Play animation both select cinematic playback. Open without animation selects instant playback, including progress and other CSS effects. Reduced motion keeps incidental effects off and emphasizes the instant choice. A return to the cover retains the last mode until the guest makes another choice.

Use `?diagnostics=1` for system preference, selected mode, scene IDs, the running or last completed transition, its configured and measured elapsed time, and any skip reason. The panel uses technical IDs only. With reduced motion enabled, open from the seal and use the next arrow four times. Repeat in English, with Play animation, and with the instant option. The instant option should report zero actual milliseconds for each chapter.

## Why the earlier opening could appear instant

| Previous condition | Previous result | Current behavior |
| --- | --- | --- |
| Reduced motion active at seal click | Jumped to open. Only the separate opt-in requested movement. | Seal and play always start the timeline. A separate instant option is available under either preference. |
| CSS polygon support was missing or reported false | Both seal and play skipped the animation. | A flat hinge and cropped pocket run the full timeline. Missing 3D support also selects this path. |
| First computed animation duration was missing, zero or unparsable | The layout effect immediately completed the opening. A very short duration could also trigger a premature completion. | CSS animation durations do not drive playback. |
| Motion preference changed during playback | The media-query listener ended playback on either change. | No preference listener can end the sequence. |
| Early animation-end event or missing event | The sheet event opened the invitation, or a timeout did so after the parsed duration plus 350 ms. The timeout by itself was not an instant skip at normal duration. | No CSS event or completion timeout. The frame clock ends only after its full duration. |

The earlier tests proved geometry by seeking animations. They could not identify the owner's trigger. The new tests use ordinary clicks, unmodified time and consecutive rendered frames. Only explicit instant activation or an unrecoverable setup or playback error can bypass the sequence. A missing frame API uses timer-driven frames. Hidden tabs do not advance the timeline and a single late frame advances at most 100 ms.

## Real-time checks

The observer reports click-to-open wall time, the longest frame gap and the sum of frame intervals capped at 100 ms each. This separates an overly fast or slow sequence from a stalled browser. Tests require 4.35–5.0 seconds of delivered frames and at least 4.45 seconds of wall time. The 12-second observation limit is a failure guard for CI stalls, never a target duration.

Source `43446697ebf87377f47c87c1c3f8cf6050920062`. The seal releases at 0–0.7 s, the flap opens at 0.7–1.7 s, the live sheet rises at 1.7–3.2 s, the sleeve drops offscreen at 3.2–4.1 s and the sheet settles by 4.5 s. Navigation appears after landing.

![Generic mobile opening observed in real time](screenshots/opening-realtime.jpg)

- Local lint and build succeeded. 14 unit and 46 browser tests passed. Run `npm run test:e2e -- tests/browser/extraction.spec.js` after the production build to repeat the focused tests.
- Repeated the 18 opening checks against the authenticated deployment using the same test body and origin-scoped authorization. Verified the build identifier on each page. Both Chromium and WebKit saw five ordered stages, changing card geometry, the same DOM sheet and the pocket fully below the viewport before controls appeared. No animation was paused, sought, accelerated or manually completed.
- Normal seal to navigation took 4.561 s in Chromium and 4.607 s in WebKit. With reduced motion the times were 4.565 s and 4.617 s. Also tested explicit play, instant opening, clipping and 3D capability failures separately and together, and CSS animations disabled.
- Compared the protected HTML at the plain URL and a new query string, JavaScript and CSS against the staged files by SHA-256. Unauthenticated requests redirected to sign-in.

## Owner device check

Append `?diagnostics=1` to the new protected link. Confirm the build starts with `4344669`. Tap the normal wax seal and watch for seal, flap, lift, exit, settle and open. The readout contains only build, motion preference, capabilities, timing and fallback status. It does not send telemetry. If the problem recurs, report only the panel text and browser/device. The mode can be turned off by removing the query parameter.

[Personalization and phone checks](PERSONALIZATION.md)
