import { useLayoutEffect, useRef, useState } from 'react';
import { wedding as initial, localize } from './wedding.config.js';
import Envelope from './components/Envelope.jsx';
import InvitationHero from './components/InvitationHero.jsx';
import Details, { invitationScenes } from './components/Details.jsx';
import { Soundtrack } from './components/Soundtrack.jsx';
import SceneNavigation, { useSlides } from './components/SceneNavigation.jsx';
import { capabilities, duration, playOpening } from './lib/opening.js';

const diagnose = new URLSearchParams(location.search).get('diagnostics') === '1';
const build = document.querySelector('meta[name="invitation-build"]')?.content || 'local';

function Diagnostics({ mode, step, reason, elapsed }) {
  return (
    <aside className="opening-diagnostics" dir="ltr" lang="en" aria-label="Opening diagnostics">
      <p>Build {build}</p>
      <p>Reduced motion: {String(mode.reduced)} · Clipping: {String(mode.clip)} · 3D: {String(mode.depth)}</p>
      <p>Renderer: {mode.renderer} · Clock: {mode.raf ? 'rAF' : 'timer'}</p>
      <p>Phase: {step} · Computed duration: {elapsed === 0 ? 0 : duration} ms</p>
      <p>Fallback: {reason || mode.reason} {elapsed !== null && '· Elapsed: ' + elapsed + ' ms'}</p>
    </aside>
  );
}

export default function App() {
  const [wedding, setWedding] = useState(initial);
  const scenes = invitationScenes(wedding);
  const [phase, setPhase] = useState('closed');
  const opened = phase === 'open';
  const heading = useRef(null);
  const button = useRef(null);
  const sheet = useRef(null);
  const returning = useRef(false);
  const [mode, setMode] = useState(capabilities);
  const [step, setStep] = useState('closed');
  const [reason, setReason] = useState('');
  const [elapsed, setElapsed] = useState(null);
  const start = useRef(0);
  const sound = useRef(null);
  const [motionOptIn, setMotionOptIn] = useState(false);
  const slides = useSlides(opened, motionOptIn, wedding.direction, wedding.transitions);

  useLayoutEffect(() => {
    document.documentElement.lang = wedding.locale;
    document.documentElement.dir = wedding.direction;
    document.title = wedding.title;
  }, [wedding]);

  function switchLanguage() {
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

  function release(explicit = false) {
    if (phase !== 'closed') return;
    sound.current?.start();
    setMotionOptIn(explicit);
    start.current = performance.now();
    setMode(capabilities());
    setStep('seal');
    setPhase('opening');
  }

  function instant() {
    sound.current?.start();
    setMotionOptIn(false);
    setMode(capabilities());
    setReason('instant opening selected');
    setStep('open');
    setElapsed(0);
    setPhase('open');
  }

  useLayoutEffect(() => {
    if (phase !== 'opening') return;
    return playOpening(button.current, sheet.current, mode, setStep, error => {
      setReason(error || '');
      setElapsed(Math.round(performance.now() - start.current));
      setStep('open');
      setPhase('open');
    });
  }, [phase, mode]);

  function close() {
    slides.reset();
    setMode(capabilities());
    setReason('');
    setElapsed(null);
    setStep('closed');
    returning.current = true;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    setPhase('closed');
  }

  return (
    <main data-phase={phase} data-step={step} data-renderer={mode.renderer}>
      {diagnose && <Diagnostics mode={mode} step={step} reason={reason} elapsed={elapsed} />}
      {!opened && (
        <Envelope
          initials={wedding.couple.initials}
          copy={wedding.cover}
          buttonRef={button}
          phase={phase}
          onRelease={release}
          onInstant={instant}
        />
      )}
      <button type="button" className="language-toggle"
        lang={wedding.locale === 'ar' ? 'en' : 'ar'}
        disabled={phase === 'opening'} onClick={switchLanguage}>
        {wedding.switchTo}
      </button>
      <Soundtrack ref={sound} config={wedding.audio} locale={wedding.locale} />
      <div className="scene-deck" ref={slides.deck} data-moving={slides.moving}>
        <InvitationHero
          wedding={wedding}
          headingRef={heading}
          sheetRef={sheet}
          active={opened && slides.active === 0}
          discover={() => slides.visit(1)}
        />
        {opened && <Details wedding={wedding} scenes={scenes} active={slides.active} onClose={close} />}
      </div>
      {opened && <SceneNavigation scenes={scenes} labels={wedding.navigation} {...slides} />}
    </main>
  );
}
