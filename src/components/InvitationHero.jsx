import { eventTime } from '../lib/wedding.js';
import Attendance from './Attendance.jsx';
import './hero.css';

export default function InvitationHero({ wedding, headingRef, sheetRef, opened, onSettled }) {
  const { blessing, couple, eventStart, timezone, locale, hero, venue } = wedding;
  const instant = eventTime(eventStart, timezone);
  const end = eventTime(wedding.eventEnd, timezone);
  const language = locale === 'ar' ? 'ar-EG' : 'en-US';
  const date = instant === null ? null : new Intl.DateTimeFormat(language, {
    timeZone: timezone, dateStyle: 'full',
  }).format(instant);
  const clock = date && new Intl.DateTimeFormat(language, {
    timeZone: timezone, timeStyle: 'short', hour12: true,
  });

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
              {locale === 'en' && blessing.english && <p lang="en" dir="ltr">{blessing.english}</p>}
            </div>
          )}

          <p>{hero.intro}</p>
          <h1 ref={headingRef} tabIndex={-1} id="hero-title" className="couple-names">
            <bdi>{couple.bride}</bdi> <span>{couple.and}</span> <bdi>{couple.groom}</bdi>
          </h1>
          <p>{hero.request}</p>

          <div className="hero-divider" aria-hidden="true" />
          <div className="hero-details">
            {date ? (
              <p>
                <time dateTime={eventStart}>{date}<br />{clock.format(instant)}</time>
                {end !== null && end > instant && (
                  <> {hero.until} <time dateTime={wedding.eventEnd}>{clock.format(end)}</time></>
                )} {hero.zone}
              </p>
            ) : <p>{hero.datePending}</p>}
            <p>{venue.name || hero.venuePending}</p>
          </div>
          <Attendance notices={wedding.notices} />
          <a className="hero-discover" href="#countdown">{hero.discover}</a>
        </div>
      </div>
    </section>
  );
}
