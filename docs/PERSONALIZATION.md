# Personalization checklist

Use [src/wedding.config.js](../src/wedding.config.js) as the single content source. The repository and current preview are public. Keep unapproved material in a private local working copy. Never commit private photographs, guest records or secrets. All values in the client bundle are readable by visitors.

| Setting | Owner input and behavior |
| --- | --- |
| `couple` | Exact display names, spelling, order and two separate initials for the seal and crest. Check long names at 320px. |
| `cover`, `hero`, `details`, `navigation` | Confirm all wording. Keep the visible hint in the button's accessible name. |
| `blessing` | Approve the Arabic and English separately. Either line can be omitted. Set the whole value to `null` to hide it. |
| `locale`, `direction` | Confirm language and text direction. These set document semantics and date formatting. They do not translate copy. |
| `eventStart`, `timezone` | Use ISO 8601 with an explicit UTC offset and an IANA zone. Confirm both against the local ceremony time. Missing, impossible or mismatched values leave the date pending. The invitation and countdown use the same instant. |
| `venue` | Set name, address and an HTTPS Google Maps link. Open it on a phone and verify the entrance and pin before setting `mapsApproved` to true. Prefer a Maps directions link with `api=1` and `destination`. A short link requires a manual destination check. |
| `program` | Ordered entries with `time`, `title` and optional `description`. Confirm the local time labels. |
| `dressCode`, `dressPalette` | Set the wording or use `null` to omit the scene. Optional swatches use a descriptive `name` and a six-digit `hex` color including the leading #. |
| `gallery` | Leave empty unless cleared for sharing. Each item needs a local `src` and meaningful `alt`. Add optional `caption` and `thumbnail`. For responsive loading supply `variants` and `thumbnailVariants`, each an array of local `src` and intrinsic pixel `width` pairs for AVIF or WebP versions. Strip metadata before use. |
| `rsvp` | The fieldset remains disabled even if the config flag changes. Resolve whether to omit it before distribution or approve a separate secure implementation. |

After personalization, review the full experience locally and update preview-specific test assertions and screenshots for the approved content. Check the phone layout, swipe and scroll, enlarged text, screen readers, replay, and lightbox. Verify no private material entered the diff. The generic preview is independent of Git. Obtain final approval before distributing the personalized invitation.
