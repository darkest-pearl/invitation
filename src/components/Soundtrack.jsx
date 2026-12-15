import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import './Soundtrack.css';

const labels = {
  ar: { on: 'كتم الموسيقى', muted: 'إلغاء كتم الموسيقى', retry: 'إعادة تشغيل الموسيقى' },
  en: { on: 'Mute music', muted: 'Unmute music', retry: 'Retry music' },
};

// Some mobile browsers reserve volume control for the device's hardware keys.
function setVolume(audio, value) {
  try {
    audio.volume = value;
    return Math.abs(audio.volume - value) < .001;
  } catch {
    return false;
  }
}

function Player({ ref, config, locale }) {
  const audioRef = useRef(null);
  const activated = useRef(false);
  const frame = useRef(null);
  const [sound, setSound] = useState('on');
  const label = labels[locale][sound];

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      audio.pause();
    };
  }, []);

  function unavailable() {
    setSound(current => current === 'muted' ? current : 'retry');
  }

  function play() {
    const audio = audioRef.current;
    if (audio.muted || (!audio.paused && !audio.error)) return;
    const volume = Math.max(0, Math.min(1, config.volume ?? .3));
    const fade = config.fadeInMs > 0 && typeof requestAnimationFrame === 'function';
    try {
      if (audio.error) audio.load();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      const canFade = fade && setVolume(audio, 0);
      if (!canFade) setVolume(audio, volume);
      // Keep play() on the original click stack, even when the file is loading.
      const pending = audio.play();
      setSound('on');
      Promise.resolve(pending).then(() => {
        if (!canFade || audio !== audioRef.current) return;
        let last = performance.now();
        let elapsed = 0;
        function rise(now) {
          // A delayed first frame must not jump straight to the final volume.
          elapsed += Math.max(0, Math.min(100, now - last));
          last = now;
          const progress = Math.min(1, elapsed / config.fadeInMs);
          setVolume(audio, volume * progress * (2 - progress));
          if (progress < 1) frame.current = requestAnimationFrame(rise);
        }
        frame.current = requestAnimationFrame(rise);
      }, unavailable);
    } catch {
      unavailable();
    }
  }

  useImperativeHandle(ref, () => ({
    start() {
      activated.current = true;
      play();
    },
  }));

  function toggle() {
    const audio = audioRef.current;
    audio.muted = sound === 'on';
    setSound(audio.muted ? 'muted' : 'on');
    if (!audio.muted && (activated.current || sound === 'retry')) play();
  }

  return (
    <>
      {/* Instrumental accompaniment only. All invitation details are visible as text. */}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} src={config.src} loop={config.loop} preload="auto"
        onError={unavailable} onEnded={unavailable} />
      <button className="sound-toggle" type="button" data-sound={sound}
        aria-label={label} title={label} onClick={toggle}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9h4l5-4v14l-5-4H3z" />
          {sound === 'on'
            ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
            : <path d="m16 9 6 6m0-6-6 6" />}
        </svg>
      </button>
    </>
  );
}

export function Soundtrack({ ref, config, locale }) {
  return config?.enabled && config.src
    ? <Player key={config.src} ref={ref} config={config} locale={locale} />
    : null;
}
