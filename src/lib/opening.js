// Durations in milliseconds. One clock drives every physical layer.
// No CSS animation event, media setting or timeout can finish the sequence.
const stages = [
  ['seal', 700], ['flap', 1000], ['lift', 1500], ['exit', 900], ['settle', 400],
];
export const duration = stages.reduce((sum, [, ms]) => sum + ms, 0);

export function capabilities() {
  const supports = (key, value) => window.CSS?.supports?.(key, value) === true;
  const clip = supports('clip-path', 'polygon(0 0, 100% 0, 50% 100%)');
  const depth = supports('transform', 'perspective(1250px) rotateX(90deg)') &&
    supports('perspective', '1250px');
  const raf = typeof window.requestAnimationFrame === 'function' &&
    typeof window.cancelAnimationFrame === 'function';
  const reasons = [];
  if (!clip) reasons.push('no polygon clipping');
  if (!depth) reasons.push('no 3D transform');
  if (!raf) reasons.push('timer frames');
  return {
    clip, depth, raf, renderer: clip && depth ? 'perspective' : 'flat',
    reduced: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    reason: reasons.join(', ') || 'none',
  };
}

function progress(ms, start, end) {
  const t = Math.max(0, Math.min(1, (ms - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function stageAt(ms) {
  let end = 0;
  for (const [step, length] of stages) {
    end += length;
    if (ms < end) return step;
  }
  return 'open';
}

function composition(button, sheet, mode) {
  const cover = button.closest('.cover');
  const seal = button.querySelector('.seal');
  const header = cover.querySelector('.cover-heading');
  const hint = cover.querySelector('.opening-actions');
  const back = cover.querySelector('.envelope-back');
  const flap = cover.querySelector('.envelope-flap');
  const pocket = cover.querySelector('.envelope-pocket');
  // Measure untransformed layout once, including the actual localized names.
  const envelope = button.getBoundingClientRect();
  const paper = sheet.getBoundingClientRect();
  if (!paper.height || !envelope.height) throw new Error('Missing layout');
  const inside = Math.min(.92 * envelope.height / paper.height, .9 * envelope.width / paper.width);
  const centre = paper.top + paper.height / 2;
  const from = envelope.top + envelope.height / 2 - centre;
  const liftScale = Math.min(.66, inside * 1.17);
  const above = Math.max(paper.height * liftScale / 2 + 12, envelope.top - envelope.height * .35) - centre;
  const drop = window.innerHeight - envelope.top + envelope.height + 48;

  return ms => {
    const release = progress(ms, 0, 700);
    const fade = progress(ms, 300, 700);
    seal.style.transform = `translate(-50%, ${-50 - 38 * release}%) rotate(${-13 * release}deg) scale(${1 + .19 * release})`;
    seal.style.opacity = 1 - fade;
    header.style.opacity = 1 - progress(ms, 0, 700);
    hint.style.opacity = 1 - progress(ms, 0, 400);
    const turn = progress(ms, 700, 1700);
    const y = drop * progress(ms, 3200, 4100);
    const sleeve = `translateY(${y}px)`;
    const hinge = mode.renderer === 'perspective'
      ? `perspective(1250px) rotateX(${180 * turn}deg)`
      : `scaleY(${Math.cos(Math.PI * turn)})`;
    flap.style.transform = sleeve + ' ' + hinge;
    flap.style.zIndex = turn < .5 ? '4' : '1';
    back.style.transform = sleeve;
    pocket.style.transform = sleeve;

    // Keep the sheet small until its lower edge clears the pocket. Ease the
    // centre back while expanding, with a final short glide onto the silk.
    const lift = progress(ms, 1700, 3270);
    const grow = progress(ms, 2950, duration);
    const scale = inside + (liftScale - inside) * lift + (1 - liftScale) * grow;
    const offset = from * (1 - lift) + above * (lift - grow);
    sheet.style.transform = `translateY(${offset}px) scale(${scale})`;
  };
}

export function playOpening(button, sheet, mode, onStep, onFinish) {
  let frame;
  let cancelled = false;
  let clock = 0;
  let last = performance.now();
  let step = 'seal';
  let paint;

  function tick(now) {
    if (cancelled) return;
    try {
      // Don't jump straight to the end after a suspended tab or blocked frame.
      const delta = Math.max(0, now - last);
      last = now;
      if (!document.hidden) clock = Math.min(duration, clock + Math.min(delta, 100));
      paint(clock);
      if (clock === duration) {
        onFinish();
        return;
      }
      const next = stageAt(clock);
      if (step !== next) {
        step = next;
        onStep(next);
      }
      schedule();
    } catch {
      onFinish('unrecoverable playback error');
    }
  }

  function schedule() {
    frame = mode.raf ? window.requestAnimationFrame(tick) : window.setTimeout(() => tick(performance.now()), 16);
  }

  try {
    paint = composition(button, sheet, mode);
    paint(0);
    schedule();
  } catch {
    onFinish('unrecoverable setup error');
  }
  return () => {
    cancelled = true;
    if (frame !== undefined) {
      if (mode.raf) window.cancelAnimationFrame(frame);
      else window.clearTimeout(frame);
    }
    sheet.style.removeProperty('transform');
  };
}
