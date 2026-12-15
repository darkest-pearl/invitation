import { eventTime } from '../lib/wedding.js';
import './hero.css';

export default function InvitationHero({ wedding, headingRef, sheetRef, opened, onSettled }) {
  const { blessing, couple, eventStart, timezone, locale, hero, venue } = wedding;
  const instant = eventTime(eventStart, timezone);
  const date = instant === null ? null : new Intl.DateTimeFormat(locale, {
    timeZone: timezone, dateStyle: 'long', timeStyle: 'short',
  }).format(instant);

  return (
    <section className="hero-scene" id="invitation" aria-labelledby="hero-title" inert={!opened}>
      <div
        ref={sheetRef}
        className="stationery hero-sheet"
        onAnimationEnd={event => {
          if (event.target === event.currentTarget && event.animationName === 'extract-letter') onSettled();
        }}
      >
        <div className="hero-frame" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="hero-letter">
          <div className="hero-crest" aria-hidden="true" dir="ltr">
            <span>{couple.initials[0]}</span>
            <span>{couple.initials[1]}</span>
          </div>

          {(blessing?.arabic || blessing?.english) && (
            <div className="hero-blessing">
              {blessing.arabic && <p lang="ar" dir="rtl">{blessing.arabic}</p>}
              {blessing.english && <p lang="en" dir="ltr">{blessing.english}</p>}
            </div>
          )}

          <p>{hero.intro}</p>
          <h1 ref={headingRef} tabIndex={-1} id="hero-title">
            <bdi>{couple.groom}</bdi> <span>&amp;</span> <bdi>{couple.bride}</bdi>
          </h1>
          <p>{hero.request} {hero.occasion}</p>

          <div className="hero-divider" aria-hidden="true" />
          <div className="hero-details">
            <p>{date ? <time dateTime={eventStart}>{date}</time> : hero.datePending}</p>
            <p>{venue.name || hero.venuePending}</p>
          </div>
          <a className="hero-discover" href="#countdown">{hero.discover}</a>
        </div>
      </div>
    </section>
  );
}
