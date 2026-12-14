import React, { useEffect, useRef, useState } from 'react';
import { wedding as w } from './wedding.config.js';
import { safeDirections } from './lib/wedding.js';
import Envelope from './components/Envelope.jsx';
import Countdown from './components/Countdown.jsx';
import Rsvp from './components/Rsvp.jsx';
import Gallery from './components/Gallery.jsx';
function Section({ id, title, children }) {
  return <section className="stationery panel" id={id} aria-labelledby={id + '-title'}><span className="ornament" aria-hidden="true">❦</span><h2 id={id + '-title'}>{title}</h2><div className="rule" />{children}</section>;
}
export default function App() {
  const [opened, setOpened] = useState(false);
  const heading = useRef(null);
  useEffect(() => { if (opened) heading.current?.focus(); }, [opened]);
  const directions = safeDirections(w.venue.mapsUrl);
  if (!opened) return <Envelope initials={w.couple.initials} onOpen={() => setOpened(true)} />;
  return <main className="invitation">
    {w.isPreview && <div className="preview-banner">Design preview · wedding details not confirmed</div>}
    <section className="stationery hero" aria-labelledby="hero-title">
      <div className="ornament" aria-hidden="true">❦</div><p lang="ar" dir="rtl" className="arabic">{w.blessing.arabic}</p><p className="fine-print">{w.blessing.english}</p>
      <p className="eyebrow">Together with their families</p><h1 ref={heading} tabIndex={-1} id="hero-title"><span>{w.couple.groom}</span><em>&amp;</em><span>{w.couple.bride}</span></h1>
      <p>request the pleasure of your company<br />at the celebration of their wedding</p><div className="rule" /><p>{w.displayDate || 'Date to be announced'}</p><p>{w.displayTime || 'Time to be announced'}</p><p>{w.venue.name || 'Venue to be announced'}</p><a className="text-link" href="#countdown">Discover the celebration ↓</a>
    </section>
    <Section id="countdown" title="Until we celebrate"><Countdown target={w.eventStart} /></Section>
    <Section id="location" title="The venue"><p>{w.venue.name || 'Venue details pending'}</p>{w.venue.address && <p>{w.venue.address}</p>}{directions && <a className="primary" href={directions} target="_blank" rel="noreferrer">Get directions</a>}</Section>
    <Section id="program" title="The celebration">{w.program.length ? <ol className="timeline">{w.program.map((item, i) => <li key={i}><time>{item.time}</time><span>{item.title}</span></li>)}</ol> : <p className="muted">The wedding program will be shared here.</p>}</Section>
    <Section id="dress" title="Dress code"><p>{w.dressCode || 'Details to be confirmed'}</p></Section>
    <Section id="rsvp" title="Kindly RSVP"><Rsvp config={w.rsvp} /></Section>
    <Section id="gallery" title="Our moments"><Gallery photos={w.gallery} /></Section>
    <footer className="stationery panel"><p className="eyebrow">With love</p><p className="closing">{w.couple.groom} &amp; {w.couple.bride}</p><p>We look forward to celebrating with you.</p><button className="text-link" onClick={() => setOpened(false)}>Return to envelope</button></footer>
  </main>;
}
