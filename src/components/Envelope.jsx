import { useEffect, useRef, useState } from 'react';
import './envelope.css';

function Initials({ letters }) {
  return (
    <span className="envelope-initials" dir="ltr">
      <span data-initial={letters[0]} />
      <span data-initial={letters[1]} />
    </span>
  );
}

export default function Envelope({ initials, onOpen, copy, buttonRef }) {
  const [opening, setOpening] = useState(false);
  const started = useRef(false);

  function release() {
    if (started.current) return;
    started.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.CSS?.supports('clip-path', 'polygon(0 0, 100% 0, 50% 100%)')) {
      onOpen();
      return;
    }
    setOpening(true);
  }

  useEffect(() => {
    if (!opening) return;
    // A cancelled or overridden animation must never strand the guest.
    const duration = getComputedStyle(buttonRef.current).animationDuration;
    const fallback = window.setTimeout(onOpen, parseFloat(duration) ? 2500 : 0);
    return () => window.clearTimeout(fallback);
  }, [opening, onOpen, buttonRef]);

  return (
    <main className="cover" data-state={opening ? 'opening' : 'closed'}>
      <header className="cover-heading">
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>
      <button
        ref={buttonRef}
        type="button"
        className="envelope"
        onClick={release}
        aria-label={copy.action}
        aria-disabled={opening}
        onAnimationEnd={event => {
          if (event.target === event.currentTarget && event.animationName === 'envelope-exit') {
            onOpen();
          }
        }}
      >
        <span className="envelope-paper" aria-hidden="true">
          <span className="envelope-insert"><Initials letters={initials} /></span>
          <span className="envelope-pocket" />
          <span className="envelope-flap" />
          <span className="seal"><Initials letters={initials} /></span>
        </span>
        <span className="cover-hint">{copy.hint}</span>
      </button>
    </main>
  );
}
