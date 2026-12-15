import { useEffect, useRef, useState } from 'react';
import { wedding } from './wedding.config.js';
import Envelope from './components/Envelope.jsx';
import InvitationHero from './components/InvitationHero.jsx';
import Details from './components/Details.jsx';

export default function App() {
  const [opened, setOpened] = useState(false);
  const heading = useRef(null);
  const button = useRef(null);
  const returning = useRef(false);

  useEffect(() => {
    if (opened || returning.current) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      const target = opened ? heading : button;
      target.current?.focus({ preventScroll: true });
    }
  }, [opened]);

  function close() {
    returning.current = true;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    setOpened(false);
  }

  return opened ? (
    <main>
      <InvitationHero wedding={wedding} headingRef={heading} />
      <Details wedding={wedding} onClose={close} />
    </main>
  ) : (
    <Envelope
      initials={wedding.couple.initials}
      copy={wedding.cover}
      buttonRef={button}
      onOpen={() => setOpened(true)}
    />
  );
}
