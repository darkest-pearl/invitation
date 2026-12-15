// Public preview only. Keep private details, photos and guest information out of Git.
export const wedding = {
  isPreview: true,
  locale: 'en',
  direction: 'ltr',
  couple: { groom: 'Groom', bride: 'Bride', initials: ['G', 'B'] },
  cover: {
    title: 'You’re Invited',
    subtitle: 'To our wedding',
    hint: 'Tap the seal to open',
    action: 'Tap the seal to open wedding invitation',
  },
  blessing: {
    arabic: 'بسم الله الرحمن الرحيم',
    english: 'In the name of Allah, the Most Compassionate, the Most Merciful',
  },
  hero: {
    intro: 'Together with their families',
    request: 'Request the pleasure of your company',
    occasion: 'at the celebration of their wedding',
    datePending: 'Date and time to be announced',
    venuePending: 'Venue to be announced',
    discover: 'Discover the celebration',
  },
  // Use an IANA zone and ISO 8601 timestamp with a matching explicit offset.
  // The invitation formats these in the event zone, even for overseas guests.
  timezone: null,
  eventStart: null,
  venue: { name: null, address: null, mapsUrl: null, mapsApproved: false },
  program: [], // Ordered entries of { time, title, description? }.
  dressCode: '', // null hides the section. Empty text shows a pending note.
  dressPalette: [], // Optional { name, hex } swatches for an approved dress code.
  rsvp: {
    enabled: false,
    deadline: null,
    maxGuests: 4,
    replyBy: 'Kindly reply by',
    prompt: 'Your response will help us prepare.',
    preview: 'RSVP preview — not accepting submissions',
    accept: 'Joyfully accept',
    decline: 'Regretfully decline',
    privacy: 'No guest information is collected or transmitted by this preview.',
    name: 'Full name',
    count: 'Number of guests',
    submit: 'Send RSVP',
  },
  gallery: [], // Approved local artwork only. See docs/PERSONALIZATION.md.
  audio: null,
  navigation: {
    navigation: 'Invitation sections',
    previous: 'Previous section',
    next: 'Next section',
    invitation: 'Invitation',
  },
  details: {
    countdown: 'Until we celebrate',
    units: { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' },
    datePending: 'Date to be announced',
    started: 'The celebration has begun!',
    venue: 'The venue',
    directions: 'Get directions',
    program: 'The celebration',
    programPending: 'Program to be announced',
    dress: 'Dress code',
    dressPending: 'Details to be confirmed',
    rsvp: 'Kindly RSVP',
    gallery: 'Our moments',
    galleryPending: 'Photographs to follow',
    signOff: 'With love',
    closing: 'We look forward to celebrating with you.',
    replay: 'Return to envelope',
  },
};
