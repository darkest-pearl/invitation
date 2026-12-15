import './envelope.css';

function Initials({ letters }) {
  return (
    <span className="envelope-initials" dir="ltr">
      <span data-initial={letters[0]} />
      <span data-initial={letters[1]} />
    </span>
  );
}

export default function Envelope({ initials, onRelease, onInstant, copy, buttonRef, phase }) {
  return (
    <div className="cover" data-state={phase}>
      <header className="cover-heading">
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>
      <div className="envelope-wrap">
        <div className="envelope-paper">
          <span className="envelope-back" aria-hidden="true" />
          <span className="envelope-flap" aria-hidden="true" />
          <span className="envelope-pocket" aria-hidden="true" />
          <button
            ref={buttonRef}
            type="button"
            className="envelope"
            onClick={() => onRelease()}
            aria-label={copy.action}
            aria-disabled={phase === 'opening'}
          >
            <span className="seal" aria-hidden="true"><Initials letters={initials} /></span>
          </button>
        </div>
        <div className="opening-actions">
          <button type="button" className="motion-opt-in" disabled={phase === 'opening'} onClick={() => onRelease(true)}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M3 2Q3 1 4 1.5L14 7.5Q15 8 14 8.5L4 14.5Q3 15 3 14Z" />
            </svg>
            <span className="motion-default">{copy.animate}</span>
            <span className="motion-all">{copy.animateAll}</span>
          </button>
          <button type="button" className="instant-open" disabled={phase === 'opening'} onClick={onInstant}>{copy.instant}</button>
        </div>
      </div>
    </div>
  );
}
