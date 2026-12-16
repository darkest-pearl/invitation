import { whatsappDraft } from '../lib/whatsapp.js';
import './rsvp.css';

export default function Rsvp({ config }) {
  const draft = whatsappDraft(config);
  return (
    <div className="rsvp-reply">
      <p>{config.prompt}</p>
      <button type="button" disabled={!draft}
        onClick={() => window.open(draft, '_blank', 'noopener,noreferrer')}>
        {config.decline}
      </button>
    </div>
  );
}
