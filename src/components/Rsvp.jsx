import { useState } from 'react';
import { whatsappDraft, whatsappRecipient } from '../lib/whatsapp.js';
import './rsvp.css';

export default function Rsvp({ config }) {
  const [name, setName] = useState('');
  const [attendance, setAttendance] = useState('');
  const [guests, setGuests] = useState('1');
  const [invalid, setInvalid] = useState(false);
  const available = Boolean(whatsappRecipient(config));
  const declining = attendance === 'decline';

  function compose(event) {
    event.preventDefault();
    if (!available) return;
    const link = whatsappDraft(config, { name, attendance, guests: Number(guests) });
    setInvalid(!link);
    if (link) window.open(link, '_blank', 'noopener,noreferrer');
  }

  return (
    <form className="rsvp-form" onSubmit={compose} onChange={() => setInvalid(false)}
      noValidate autoComplete="off">
      <fieldset disabled={!available}>
        <legend>{available ? config.prompt : config.preview}</legend>
        {available && config.deadline && <p>{config.replyBy} {config.deadline}</p>}
        <label>
          {config.name}
          <input type="text" dir="auto" required maxLength={120}
            value={name} onChange={event => setName(event.target.value)} />
        </label>
        <div className="reply-choices">
          {['accept', 'decline'].map(option => (
            <label key={option}>
              <input type="radio" name="attendance" required value={option}
                checked={attendance === option} onChange={() => setAttendance(option)} />
              {config[option]}
            </label>
          ))}
        </div>
        <label>
          {config.count}
          <input type="number" inputMode="numeric" required={!declining} disabled={declining}
            min="1" max={config.maxGuests ?? undefined} value={declining ? '0' : guests}
            onChange={event => setGuests(event.target.value)} />
        </label>
        {invalid && <p role="alert">{config.invalid}</p>}
        <button type="submit" disabled={!available}>{config.submit}</button>
      </fieldset>
      {available && <p className="reply-note">{config.privacy}</p>}
    </form>
  );
}
