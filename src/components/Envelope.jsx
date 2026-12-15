import './envelope.css';

function Initials({ letters }) {
  return (
    <span className="envelope-initials" dir="ltr">
      <span data-initial={letters[0]} />
      <span data-initial={letters[1]} />
    </span>
  );
}

export default function Envelope({ initials, onRelease, copy, buttonRef, phase }) {
  return (
    <div className="cover" data-state={phase}>
      <header className="cover-heading">
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>
      <div className="envelope-wrap">
        <div className="envelope-paper">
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
        <span className="cover-hint">{copy.hint}</span>
        <button type="button" className="motion-opt-in" disabled={phase === 'opening'}
          onClick={() => onRelease(true)}>{copy.animate}</button>
      </div>
    </div>
  );
}
