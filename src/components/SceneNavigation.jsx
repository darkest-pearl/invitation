import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './navigation.css';

const controls = 'button, a, input, select, textarea, summary, [contenteditable], [role="slider"]';

function ignored(event) {
  return event.defaultPrevented || document.querySelector('dialog[open]') ||
    event.target.closest?.(controls);
}

function ease(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function paintTransition(from, to, { type, sign }, t) {
  const p = ease(t);
  if (type === 'crossfade') {
    // Offset the ink fades slightly so two sets of lettering never compete.
    from.style.opacity = 1 - ease(t / .83);
    to.style.opacity = ease((t - .17) / .83);
    to.style.transform = 'scale(' + (.965 + .035 * p) + ')';
  } else if (type === 'dissolve') {
    // Leave a breath of silk between the reply and the final signature.
    from.style.opacity = 1 - ease(t / .55);
    to.style.opacity = ease((t - .45) / .55);
  } else {
    const axis = type === 'vertical' ? 'translateY' : 'translateX';
    from.style.transform = axis + '(' + (-sign * p * 100) + '%)';
    to.style.transform = axis + '(' + (sign * (1 - p) * 100) + '%)';
  }
}

// Only the two participating sheets move. Each keeps its own vertical scroll
// container so leaving a long RSVP form never snaps the page to the top.
export function useSlides(opened, motion, direction, transitions) {
  const deck = useRef(null);
  const [active, setActive] = useState(0);
  const [trip, setTrip] = useState(null);
  const [lastTrip, setLastTrip] = useState(null);
  const busy = useRef(false);
  const focus = useRef(false);

  function visit(index) {
    const destination = deck.current.children[index];
    if (!opened || busy.current || !destination) return;
    if (index === active) {
      destination.querySelector('h1, h2')?.focus({ preventScroll: true });
      return;
    }
    busy.current = true;
    destination.scrollTop = 0;
    // The seal and play button are both explicit choices. Only the guest's
    // motion-free choice skips a transition, regardless of OS preference.
    const chapter = deck.current.children[Math.max(index, active)].id;
    const { type, durationMs } = transitions[chapter] ?? transitions.rsvp;
    const duration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 1400;
    const plan = { type, duration, from: deck.current.children[active].id, destination: destination.id };
    if (motion === 'instant') {
      setLastTrip({ ...plan, actual: 0, skip: 'Open without animation' });
      focus.current = true;
      setActive(index);
    } else {
      const sign = Math.sign(index - active) * (type === 'horizontal' && direction === 'rtl' ? -1 : 1);
      setTrip({ ...plan, index, sign, started: performance.now() });
    }
  }

  function reset() {
    setActive(0);
    setTrip(null);
    setLastTrip(null);
    busy.current = focus.current = false;
  }

  useLayoutEffect(() => {
    if (!opened) return;
    if (!trip) {
      busy.current = false;
      if (focus.current) {
        focus.current = false;
        deck.current.children[active].querySelector('h1, h2')?.focus({ preventScroll: true });
      }
      return;
    }

    const from = deck.current.children[active];
    const to = deck.current.children[trip.index];
    const raf = typeof window.requestAnimationFrame === 'function' && typeof window.cancelAnimationFrame === 'function';
    let frame;
    let last = performance.now();
    let elapsed = 0;
    from.dataset.sliding = to.dataset.sliding = trip.type;
    function draw(now) {
      elapsed += Math.max(0, Math.min(100, now - last));
      last = now;
      const t = Math.min(1, elapsed / trip.duration);
      paintTransition(from, to, trip, t);
      if (t < 1) {
        frame = raf ? requestAnimationFrame(draw) : setTimeout(() => draw(performance.now()), 16);
      } else {
        focus.current = true;
        setLastTrip({ ...trip, actual: Math.round(performance.now() - trip.started) });
        setActive(trip.index);
        setTrip(null);
      }
    }
    draw(last);
    return () => {
      if (raf) cancelAnimationFrame(frame);
      else clearTimeout(frame);
      for (const section of [from, to]) {
        section.style.removeProperty('transform');
        section.style.removeProperty('opacity');
        delete section.dataset.sliding;
      }
    };
  }, [trip, active, opened]);

  return { active, moving: Boolean(trip), transition: trip ?? lastTrip, deck, visit, reset };
}

function Arrow({ label, scene, previous, onClick }) {
  return (
    <button
      className={previous ? 'scene-back' : 'scene-forward'}
      type="button"
      aria-label={label}
      disabled={!scene}
      aria-controls={scene?.id}
      onClick={onClick}
    >
      <svg aria-hidden="true" width="24" height="16" viewBox="0 0 24 16" fill="none">
        <path d="M1 8H22M15 2Q18 6 23 8Q18 10 15 14" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    </button>
  );
}

export default function SceneNavigation({ scenes, labels, active, visit }) {
  useEffect(() => {
    let origin = null;
    function step(direction) {
      const rtl = document.documentElement.dir === 'rtl';
      visit(active + (rtl ? -direction : direction));
    }

    function keyDown(event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || ignored(event)) return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    }

    function start(event) {
      origin = event.touches.length === 1 && !ignored(event) ? event.touches[0] : null;
    }

    function cancel() {
      origin = null;
    }

    function end(event) {
      const from = origin;
      origin = null;
      if (!from || event.touches.length || ignored(event)) return;
      const { clientX, clientY } = event.changedTouches[0];
      const dx = clientX - from.clientX;
      const dy = clientY - from.clientY;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        step(dx < 0 ? 1 : -1);
      }
    }

    document.addEventListener('keydown', keyDown);
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchcancel', cancel, { passive: true });
    document.addEventListener('touchend', end, { passive: true });
    return () => {
      document.removeEventListener('keydown', keyDown);
      document.removeEventListener('touchstart', start);
      document.removeEventListener('touchcancel', cancel);
      document.removeEventListener('touchend', end);
    };
  }, [active, visit]);

  return (
    <nav className="scene-navigation" aria-label={labels.navigation}>
      <Arrow previous label={labels.previous} scene={scenes[active - 1]} onClick={() => visit(active - 1)} />
      <div className="scene-progress">
        {scenes.map((scene, index) => (
          <button
            key={scene.id}
            type="button"
            aria-current={index === active ? 'step' : undefined}
            aria-controls={scene.id}
            aria-label={scene.title}
            title={scene.title}
            onClick={() => visit(index)}
          />
        ))}
      </div>
      <Arrow label={labels.next} scene={scenes[active + 1]} onClick={() => visit(active + 1)} />
    </nav>
  );
}
