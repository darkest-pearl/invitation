import { useLayoutEffect, useRef, useState } from 'react';
import { wedding as initial, localize } from './wedding.config.js';
import Envelope from './components/Envelope.jsx';
import InvitationHero from './components/InvitationHero.jsx';
import Details, { invitationScenes } from './components/Details.jsx';
import SceneNavigation from './components/SceneNavigation.jsx';

export default function App() {
  const [wedding, setWedding] = useState(initial);
  const scenes = invitationScenes(wedding);
  const [phase, setPhase] = useState('closed');
  const opened = phase === 'open';
  const heading = useRef(null);
  const button = useRef(null);
  const sheet = useRef(null);
  const returning = useRef(false);
  const [optedIn, setOptedIn] = useState(false);
  const activeScene = useRef(null);

  useLayoutEffect(() => {
    document.documentElement.lang = wedding.locale;
    document.documentElement.dir = wedding.direction;
    document.title = wedding.title;
    activeScene.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    activeScene.current = null;
  }, [wedding]);

  function switchLanguage() {
    const current = document.querySelector('.scene-progress [aria-current]')?.getAttribute('aria-controls');
    if (current) activeScene.current = document.getElementById(current);
    setWedding(localize(wedding.locale === 'ar' ? 'en' : 'ar'));
  }

  useLayoutEffect(() => {
    if (opened || returning.current) {
      returning.current = false;
      window.scrollTo({ top: 0, behavior: 'instant' });
      const target = opened ? heading : button;
      target.current?.focus({ preventScroll: true });
    }
  }, [opened]);

  function release(play = false) {
    if (phase !== 'closed') return;
    setOptedIn(play);
    if ((!play && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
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
    if (!duration || (motion.matches && !optedIn)) {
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
  }, [phase, optedIn]);

  function close() {
    returning.current = true;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    setPhase('closed');
  }

  return (
    <main data-phase={phase} data-play={phase === 'opening' && optedIn}>
      {!opened && (
        <Envelope
          initials={wedding.couple.initials}
          copy={wedding.cover}
          buttonRef={button}
          phase={phase}
          onRelease={release}
        />
      )}
      <button type="button" className="language-toggle"
        lang={wedding.locale === 'ar' ? 'en' : 'ar'}
        disabled={phase === 'opening'} onClick={switchLanguage}>
        {wedding.switchTo}
      </button>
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
