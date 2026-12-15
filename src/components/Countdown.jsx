import { useEffect, useMemo, useState } from 'react';
import { countdown, eventTime } from '../lib/wedding.js';

const units = ['days', 'hours', 'minutes', 'seconds'];

export default function Countdown({ target, timezone, copy }) {
  const end = useMemo(() => eventTime(target, timezone), [target, timezone]);
  const [now, setNow] = useState(Date.now);
  const remaining = countdown(end, now);

  useEffect(() => {
    if (end === null) return;
    let timer;
    function tick() {
      clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      const left = end - current;
      if (left > 0 && !document.hidden) timer = setTimeout(tick, left % 1000 || 1000);
    }
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [end]);

  if (end !== null && now >= end) return <p>{copy.started}</p>;

  return (
    <>
      <div className="countdown" role="timer" aria-live="off" aria-hidden={!remaining}>
        {units.map(unit => (
          <div key={unit}>
            <strong>{remaining ? String(remaining[unit]).padStart(2, '0') : '–'}</strong>
            <span>{copy.units?.[unit] ?? unit}</span>
          </div>
        ))}
      </div>
      {!remaining && <p>{copy.datePending}</p>}
    </>
  );
}
