import { safeDirections } from '../lib/wedding.js';
import Countdown from './Countdown.jsx';
import Rsvp from './Rsvp.jsx';
import Gallery from './Gallery.jsx';
import './details.css';

function Section({ id, title, children }) {
  return (
    <section id={id} aria-labelledby={id + '-title'}>
      <h2 id={id + '-title'}>{title}</h2>
      {children}
    </section>
  );
}

export default function Details({ wedding, onClose }) {
  const { details, venue, program, dressCode, rsvp, gallery, couple } = wedding;
  const directions = safeDirections(venue.mapsUrl);

  return (
    <div className="stationery details mx-auto">
      {wedding.isPreview && <p className="preview-note">{details.preview}</p>}
      <Section id="countdown" title={details.countdown}>
        <Countdown target={wedding.eventStart} copy={details} />
      </Section>
      <Section id="location" title={details.venue}>
        <p>{venue.name || wedding.hero.venuePending}</p>
        {venue.address && <p>{venue.address}</p>}
        {directions && (
          <a className="primary" href={directions} target="_blank" rel="noreferrer">
            {details.directions}
          </a>
        )}
      </Section>
      <Section id="program" title={details.program}>
        {program.length ? (
          <ol className="timeline">
            {program.map(({ time, title }) => (
              <li key={time + title}><time>{time}</time> <span>{title}</span></li>
            ))}
          </ol>
        ) : <p>{details.programPending}</p>}
      </Section>
      {dressCode !== null && (
        <Section id="dress" title={details.dress}>
          <p>{dressCode || details.dressPending}</p>
        </Section>
      )}
      <Section id="rsvp" title={details.rsvp}><Rsvp config={rsvp} /></Section>
      <Section id="gallery" title={details.gallery}>
        <Gallery photos={gallery} emptyMessage={details.galleryPending} />
      </Section>
      <footer>
        <p>{details.signOff}</p>
        <p className="closing">{couple.groom} &amp; {couple.bride}</p>
        <p>{details.closing}</p>
        <button className="text-link" type="button" onClick={onClose}>{details.replay}</button>
      </footer>
    </div>
  );
}
