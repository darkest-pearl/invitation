// Generic data only. A private review build supplies approved values at build time.
const settings = typeof document === 'undefined' ? {} :
  JSON.parse(document.getElementById('owner-settings')?.textContent || '{}');
const defaultLocale = settings.locale === 'en' ? 'en' : 'ar';

// Off in the public sample. The protected evaluation build opts in via owner settings.
const audio = {
  enabled: false, src: '/audio/silk.mp3', volume: 0.3, loop: true, fadeInMs: 1600,
  ...settings.audio,
};

// Each chapter owns its entrance and the corresponding return journey.
// Private overrides can adjust a single field, e.g. countdown.durationMs.
const transitions = {
  countdown: { type: 'vertical', durationMs: 1450, ...settings.transitions?.countdown },
  location: { type: 'crossfade', durationMs: 1500, ...settings.transitions?.location },
  rsvp: { type: 'horizontal', durationMs: 1300, ...settings.transitions?.rsvp },
  closing: { type: 'dissolve', durationMs: 1750, ...settings.transitions?.closing },
  program: { type: 'vertical', durationMs: 1450, ...settings.transitions?.program },
  gallery: { type: 'crossfade', durationMs: 1500, ...settings.transitions?.gallery },
};

const languages = {
  ar: {
    direction: 'rtl', title: 'دعوة زفاف', switchTo: 'English',
    couple: { bride: 'العروس', groom: 'العريس', and: 'و' },
    cover: {
      title: 'دعوة زفاف', subtitle: 'يسرّنا حضوركِ',
      action: 'اضغطي على الختم لعرض حركة فتح الظرف',
      animate: 'عرض حركة فتح الظرف', animateAll: 'تحريك الظرف والبطاقات', instant: 'فتح فوري دون حركة',
    },
    hero: {
      intro: 'تتشرف أسرة العروس بدعوتكِ لحفل زفاف', request: 'تكتمل فرحتنا بحضوركِ',
      datePending: 'سيُعلن الموعد قريبًا', venuePending: 'سيُعلن مكان الحفل قريبًا',
      zone: 'بتوقيت القاهرة', until: 'إلى',
      discover: 'تفاصيل الحفل',
    },
    notices: ['الحفل خاص بالسيدات فقط', 'جنة الأطفال منازلهم'],
    rsvp: {
      replyBy: 'يرجى الرد قبل', prompt: 'يُرجى تأكيد حضوركِ',
      preview: 'تأكيد الحضور غير متاح في المعاينة',
      name: 'الاسم الكامل', accept: 'سأحضر بكل سرور', decline: 'أعتذر عن الحضور',
      count: 'عدد السيدات البالغات بمن فيهنّ أنتِ', submit: 'المتابعة عبر واتساب',
      privacy: 'راجعي ردّكِ في واتساب واضغطي على إرسال لتأكيده.',
      invalid: 'راجعي الاسم واختيار الحضور وعدد السيدات.',
    },
    navigation: { navigation: 'أقسام الدعوة', previous: 'السابق', next: 'التالي', invitation: 'دعوة الزفاف' },
    details: {
      countdown: 'باقٍ على فرحتنا', units: { days: 'يوم', hours: 'ساعة', minutes: 'دقيقة', seconds: 'ثانية' },
      datePending: 'سيُعلن الموعد قريبًا', started: 'بدأ الاحتفال!',
      venue: 'مكان الحفل', directions: 'الاتجاهات على خرائط جوجل',
      program: 'فقرات الحفل', dress: 'الزيّ', rsvp: 'تأكيد الحضور', gallery: 'لحظاتنا',
      signOff: 'مع خالص الحب', closing: 'نتطلّع لمشاركتكِ فرحتنا', replay: 'العودة إلى الظرف',
      photo: 'فتح الصورة', album: 'معرض الصور', close: 'إغلاق المعرض', missing: 'الصورة غير متاحة',
    },
  },
  en: {
    direction: 'ltr', title: 'Wedding Invitation', switchTo: 'العربية',
    couple: { bride: 'Bride', groom: 'Groom', and: '&' },
    cover: {
      title: 'You’re Invited', subtitle: 'To our wedding',
      action: 'Tap the seal to play the opening animation', animate: 'Play opening animation',
      animateAll: 'Animate opening and slides', instant: 'Open without animation',
    },
    hero: {
      intro: 'The bride’s family invites you to the wedding of', request: 'Join us in celebration',
      datePending: 'Date and time to be announced', venuePending: 'Venue to be announced',
      zone: 'Cairo time', until: 'to',
      discover: 'Discover the celebration',
    },
    notices: ['Ladies-only celebration.', 'Kindly note that this is an adults-only occasion.'],
    rsvp: {
      replyBy: 'Kindly reply by', prompt: 'Please confirm your attendance',
      preview: 'Replies are unavailable in this preview',
      name: 'Full name', accept: 'Joyfully accept', decline: 'Regretfully decline',
      count: 'Adult women attending, including you', submit: 'Continue to WhatsApp',
      privacy: 'Review your reply in WhatsApp and tap Send to confirm.',
      invalid: 'Check your name, attendance and number of adult women.',
    },
    navigation: { navigation: 'Invitation sections', previous: 'Previous section', next: 'Next section', invitation: 'Invitation' },
    details: {
      countdown: 'Until we celebrate', units: { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' },
      datePending: 'Date to be announced', started: 'The celebration has begun!',
      venue: 'The venue', directions: 'Get directions', program: 'The celebration', dress: 'Dress code',
      rsvp: 'Kindly RSVP', gallery: 'Our moments', signOff: 'With love',
      closing: 'We look forward to celebrating with you.', replay: 'Return to envelope',
      photo: 'Open photo', album: 'Photo gallery', close: 'Close gallery', missing: 'Image unavailable',
    },
  },
};

function configuration(locale) {
  const copy = languages[locale];
  const personal = settings[locale] ?? {};
  return {
    ...copy, locale, audio, transitions, isPreview: true,
    couple: { ...copy.couple, ...personal.couple, initials: settings.initials ?? ['B', 'G'] },
    hero: { ...copy.hero, ...personal.hero },
    blessing: {
      arabic: 'بسم الله الرحمن الرحيم',
      english: 'In the name of Allah, the Most Compassionate, the Most Merciful',
    },
    timezone: settings.timezone ?? null,
    eventStart: settings.eventStart ?? null,
    eventEnd: settings.eventEnd ?? null,
    venue: { ...personal.venue, mapsUrl: settings.mapsUrl, mapsApproved: settings.mapsApproved === true },
    program: personal.program ?? [],
    gallery: personal.gallery ?? [],
    dressCode: null, dressPalette: [],
    rsvp: { ...copy.rsvp, enabled: false, maxGuests: null, ...settings.rsvp },
  };
}

export const wedding = configuration(defaultLocale);

export function localize(locale) {
  if (locale === wedding.locale) return wedding;
  const translated = configuration(locale);
  return {
    ...wedding, ...translated,
    rsvp: { ...wedding.rsvp, ...languages[locale].rsvp },
    gallery: translated.gallery.length ? translated.gallery : wedding.gallery,
    program: translated.program.length ? translated.program : wedding.program,
  };
}
