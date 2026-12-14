import React from 'react';
export default function Rsvp({ config }) {
  return <div className="rsvp-preview"><p>{config.deadline ? 'Kindly reply by ' + config.deadline : 'Your response will help us prepare.'}</p>
    <fieldset disabled><legend>RSVP preview — not accepting submissions</legend><label>Full name<input type="text" placeholder="Your full name" autoComplete="name" /></label>
    <div className="rsvp-options"><label><input type="radio" name="attendance" /> Joyfully accept</label><label><input type="radio" name="attendance" /> Regretfully decline</label></div>
    <label>Number of guests<input type="number" min="1" max={config.maxGuests} defaultValue="1" /></label><button className="primary" type="button">Send RSVP</button></fieldset>
    <p className="fine-print">No guest information is collected or transmitted by this preview.</p></div>;
}
