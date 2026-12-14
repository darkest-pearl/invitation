import React, { useEffect, useState } from 'react';
import { countdown } from '../lib/wedding.js';
export default function Countdown({ target }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { if (!target) return; const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, [target]);
  const remaining = countdown(target, now);
  if (!remaining) return <p className="muted">The date will be announced here.</p>;
  return <div className="countdown" aria-label="Time remaining until the wedding">{Object.entries(remaining).map(([unit, value]) => <div key={unit}><strong>{String(value).padStart(2, '0')}</strong><span>{unit}</span></div>)}</div>;
}
