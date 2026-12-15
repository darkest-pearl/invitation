import { useEffect, useRef } from 'react';
import { safeDirections } from '../lib/wedding.js';
import Countdown from './Countdown.jsx';
import Rsvp from './Rsvp.jsx';
import Attendance from './Attendance.jsx';
import Gallery from './Gallery.jsx';
import './details.css';

export function invitationScenes({ details, navigation, dressCode, program, gallery }) {
  return [
    { id: 'invitation', title: navigation.invitation },
    { id: 'countdown', title: details.countdown, art: 'watch' },
    { id: 'location', title: details.venue, art: 'compass' },
    ...(program.length ? [{ id: 'program', title: details.program, art: 'bouquet' }] : []),
    ...(dressCode === null ? [] : [{ id: 'dress', title: details.dress, art: 'silk' }]),
    { id: 'rsvp', title: details.rsvp },
    ...(gallery.length ? [{ id: 'gallery', title: details.gallery, art: 'album' }] : []),
    { id: 'closing', title: details.signOff, art: 'rings' },
  ];
}

function Program({ items, pending }) {
  if (!items.length) return (
    <>
      <div className="timeline-rule" aria-hidden="true"><i /><i /><i /></div>
      <p>{pending}</p>
    </>
  );
  return (
    <ol className="timeline">
      {items.map(({ time, title, description }) => (
        <li key={time + title}>
          <span>{time}</span>
          <div>{title}{description && <p>{description}</p>}</div>
        </li>
      ))}
    </ol>
  );
}

function DressCode({ wedding }) {
  const colors = wedding.dressPalette.filter(item => /^#[0-9a-f]{6}$/i.test(item.hex) && item.name);
  return (
    <>
      <p>{wedding.dressCode || wedding.details.dressPending}</p>
      {wedding.dressCode && colors.length > 0 && (
        <ul className="swatches">
          {colors.map(({ name, hex }) => (
            <li key={name}><span style={{ backgroundColor: hex }} />{name}</li>
          ))}
        </ul>
      )}
    </>
  );
}

function Venue({ wedding }) {
  const { venue, hero, details } = wedding;
  const directions = safeDirections(venue.mapsUrl, venue.mapsApproved);
  return (
    <>
      <p>{venue.name || hero.venuePending}</p>
      {venue.address && <p className="address">{venue.address}</p>}
      {directions && (
        <a className="ink-action" href={directions} target="_blank" rel="noreferrer">
          {details.directions} <span aria-hidden="true">↗</span>
        </a>
      )}
    </>
  );
}

function Scene({ scene, wedding, children }) {
  const { id, title, art } = scene;
  const section = useRef(null);
  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // No hidden initial state. Content remains readable if observation fails.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('arriving');
        observer.disconnect();
      }
    }, { rootMargin: '0px 0px -8%' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} id={id} className="scene" aria-labelledby={id + '-title'}>
      <div className="folio">
        <div className="stationery sheet">
          <div className="sheet-border" aria-hidden="true"><i /><i /><i /><i /></div>
          {art && <img className="engraving" alt="" loading="lazy" decoding="async"
            width="512" height={id === 'closing' ? 372 : 512}
            src={'/assets/engravings/' + art + '.webp'} />}
          {id === 'rsvp' && (
            <div className="seal-thread" aria-hidden="true">
              <span dir="ltr">{wedding.couple.initials.join('')}</span>
            </div>
          )}
          <h2 id={id + '-title'} tabIndex={-1}>{title}</h2>
          {id !== 'closing' && <div className="hero-divider" aria-hidden="true" />}
          {children}
        </div>
      </div>
    </section>
  );
}

export default function Details({ wedding, scenes, onClose }) {
  const { details, program, rsvp, gallery, couple } = wedding;
  const contents = {
    countdown: <Countdown target={wedding.eventStart} timezone={wedding.timezone} copy={details} />,
    location: <Venue wedding={wedding} />,
    program: <Program items={program} pending={details.programPending} />,
    dress: <DressCode wedding={wedding} />,
    rsvp: <><Attendance notices={wedding.notices} /><Rsvp config={rsvp} /></>,
    gallery: <Gallery photos={gallery} labels={{ ...wedding.navigation, ...details }} emptyMessage={details.missing} />,
    closing: (
      <>
        <p className="signature couple-names"><bdi>{couple.bride}</bdi> <span>{couple.and}</span> <bdi>{couple.groom}</bdi></p>
        <div className="hero-divider" aria-hidden="true" />
        <p>{details.closing}</p>
        <button className="ink-action" type="button" onClick={onClose}>{details.replay}</button>
      </>
    ),
  };
  return scenes.slice(1).map(scene => (
    <Scene key={scene.id} scene={scene} wedding={wedding}>{contents[scene.id]}</Scene>
  ));
}
