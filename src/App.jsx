import { useLayoutEffect, useRef, useState } from 'react';
import { wedding } from './wedding.config.js';
import Envelope from './components/Envelope.jsx';
import InvitationHero from './components/InvitationHero.jsx';
import Details, { invitationScenes } from './components/Details.jsx';
import SceneNavigation from './components/SceneNavigation.jsx';

const scenes = invitationScenes(wedding);

export default function App() {
  const [phase, setPhase] = useState('closed');
  const opened = phase === 'open';
  const heading = useRef(null);
  const button = useRef(null);
  const sheet = useRef(null);
  const returning = useRef(false);

  useLayoutEffect(() => {
    if (opened || returning.current) {
      returning.current = false;
      window.scrollTo({ top: 0, behavior: 'instant' });
      const target = opened ? heading : button;
      target.current?.focus({ preventScroll: true });
    }
  }, [opened]);

  function release() {
    if (phase !== 'closed') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.CSS?.supports('clip-path', 'polygon(0 0, 100% 0, 50% 100%)')) {
      setPhase('open');
      return;
    }

    // Invert the final sheet into the pocket once. The compositor handles every
    // frame from here, even when localized copy changes the height of the paper.
    const pocket = button.current.getBoundingClientRect();
    const card = sheet.current.getBoundingClientRect();
    const scale = Math.min(.92 * pocket.height / card.height, .9 * pocket.width / card.width);
    const offset = pocket.top + pocket.height / 2 - card.top - card.height / 2;
    sheet.current.style.setProperty('--inside-scale', scale);
    sheet.current.style.setProperty('--inside-y', offset + 'px');
    setPhase('opening');
  }

  useLayoutEffect(() => {
    if (phase !== 'opening') return;
    const paper = sheet.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const finish = () => setPhase('open');
    const duration = parseFloat(getComputedStyle(paper).animationDuration);
    if (!duration || motion.matches) {
      finish();
      return;
    }
    // Keep the invitation usable if animation events are suppressed.
    const fallback = window.setTimeout(finish, duration * 1000 + 350);
    motion.addEventListener('change', finish);
    return () => {
      window.clearTimeout(fallback);
      motion.removeEventListener('change', finish);
    };
  }, [phase]);

  function close() {
    returning.current = true;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    setPhase('closed');
  }

  return (
    <main data-phase={phase}>
      {!opened && (
        <Envelope
          initials={wedding.couple.initials}
          copy={wedding.cover}
          buttonRef={button}
          phase={phase}
          onRelease={release}
        />
      )}
      <InvitationHero
        wedding={wedding}
        headingRef={heading}
        sheetRef={sheet}
        opened={opened}
        onSettled={() => setPhase('open')}
      />
      {opened && (
        <>
          <Details wedding={wedding} scenes={scenes} onClose={close} />
          <SceneNavigation scenes={scenes} labels={wedding.navigation} />
        </>
      )}
    </main>
  );
}
