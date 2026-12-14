import { useEffect, useState } from 'react';
import { countdown } from '../lib/wedding.js';

export default function Countdown({ target, copy }) {
  const [now, setNow] = useState(Date.now);
  const remaining = countdown(target, now);
  const running = remaining && now < Date.parse(target);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);

  if (!remaining) return <p>{copy.datePending}</p>;
  if (!running) return <p>{copy.started}</p>;

  return (
    <div className="countdown" role="timer">
      {Object.entries(remaining).map(([unit, value]) => (
        <div key={unit}>
          <strong>{String(value).padStart(2, '0')}</strong>
          <span>{unit}</span>
        </div>
      ))}
    </div>
  );
}
