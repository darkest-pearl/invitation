import React from 'react';
export default function Envelope({ initials, onOpen }) {
  return <div className="cover"><p className="eyebrow">An invitation to celebrate</p>
    <button className="envelope" onClick={onOpen} aria-label="Open wedding invitation">
      <span className="envelope-paper" aria-hidden="true" /><span className="envelope-flap" aria-hidden="true" /><span className="seal" aria-hidden="true">{initials}</span>
    </button><p>Tap the seal to open</p></div>;
}
