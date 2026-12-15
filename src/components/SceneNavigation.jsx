import { useEffect, useState } from 'react';
import './navigation.css';

const controls = 'button, a, input, select, textarea, summary, [contenteditable], [role="slider"]';

function ignored(event) {
  return event.defaultPrevented || document.querySelector('dialog[open]') ||
    event.target.closest?.(controls);
}

function visit(scene, focus = true) {
  const section = scene && document.getElementById(scene.id);
  if (!section) return;
  if (focus) section.querySelector('h1, h2')?.focus({ preventScroll: true });
  section.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  });
}

function Arrow({ label, scene, previous }) {
  return (
    <button
      className={previous ? 'scene-back' : 'scene-forward'}
      type="button"
      aria-label={label}
      disabled={!scene}
      aria-controls={scene?.id}
      onClick={() => visit(scene)}
    >
      <svg aria-hidden="true" width="24" height="16" viewBox="0 0 24 16" fill="none">
        <path d="M1 8H22M15 2Q18 6 23 8Q18 10 15 14" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    </button>
  );
}

export default function SceneNavigation({ scenes, labels }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sections = scenes.map(({ id }) => document.getElementById(id));
    let index = 0;
    let origin = null;

    // Track the section crossing the viewport centre, even for extra-tall sheets.
    function sync() {
      const middle = window.innerHeight / 2;
      const found = sections.findLastIndex(section => section?.getBoundingClientRect().top <= middle);
      index = Math.max(0, found);
      setActive(index);
    }

    function step(direction, focus) {
      const rtl = document.documentElement.dir === 'rtl';
      visit(scenes[index + (rtl ? -direction : direction)], focus);
    }

    function keyDown(event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || ignored(event)) return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1, true);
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
        step(dx < 0 ? 1 : -1, false);
      }
    }

    sync();
    window.addEventListener('resize', sync);
    window.addEventListener('scroll', sync, { passive: true });
    document.addEventListener('keydown', keyDown);
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchcancel', cancel, { passive: true });
    document.addEventListener('touchend', end, { passive: true });
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('scroll', sync);
      document.removeEventListener('keydown', keyDown);
      document.removeEventListener('touchstart', start);
      document.removeEventListener('touchcancel', cancel);
      document.removeEventListener('touchend', end);
    };
  }, [scenes]);

  return (
    <nav className="scene-navigation" aria-label={labels.navigation}>
      <Arrow previous label={labels.previous} scene={scenes[active - 1]} />
      <div className="scene-progress">
        {scenes.map((scene, index) => (
          <button
            key={scene.id}
            type="button"
            aria-current={index === active ? 'step' : undefined}
            aria-controls={scene.id}
            aria-label={scene.title}
            title={scene.title}
            onClick={() => visit(scene)}
          />
        ))}
      </div>
      <Arrow label={labels.next} scene={scenes[active + 1]} />
    </nav>
  );
}
