import { useEffect, useRef, useState } from 'react';
import './gallery.css';

// Only local artwork can appear in the invitation. Never fetch remote photo URLs.
function localImage(path) {
  return typeof path === 'string' && /^(?!\/\/)[\w./-]+\.(?:avif|webp|jpe?g|png)$/i.test(path);
}

function sourceSet(variants, extension) {
  if (!Array.isArray(variants)) return '';
  return variants
    .filter(item => localImage(item?.src) && item.src.toLowerCase().endsWith(extension)
      && Number.isSafeInteger(item.width) && item.width > 0)
    .map(({ src, width }) => `${src} ${width}w`)
    .join(', ');
}

function GalleryImage({ photo, missing, thumbnail = false }) {
  const [fallback, setFallback] = useState(false);
  const [status, setStatus] = useState('loading');
  const src = thumbnail && localImage(photo.thumbnail) ? photo.thumbnail : photo.src;
  const variants = thumbnail ? photo.thumbnailVariants : photo.variants;
  const sizes = thumbnail ? '(min-width: 600px) 230px, 39vw' : '100vw';

  function handleError(event) {
    // A browser that supports AVIF can still fail to decode a specific asset.
    const { currentSrc, src: defaultSrc } = event.currentTarget;
    if (!fallback && currentSrc && currentSrc !== defaultSrc) setFallback(true);
    else setStatus('failed');
  }

  if (status === 'failed') {
    return <span className="gallery-error">{missing}</span>;
  }

  return (
    <picture className="gallery-photo" key={String(fallback)}>
      {!fallback && ['avif', 'webp'].map(format => {
        const srcSet = sourceSet(variants, '.' + format);
        return srcSet && <source key={format} type={'image/' + format} srcSet={srcSet} sizes={sizes} />;
      })}
      <img
        src={src}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        aria-busy={status === 'loading'}
        onLoad={() => setStatus('ready')}
        onError={handleError}
      />
    </picture>
  );
}

export default function Gallery({ photos = [], labels, emptyMessage }) {
  const images = photos.filter(photo =>
    localImage(photo?.src) && typeof photo.alt === 'string' && photo.alt.trim()
  );
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  const start = useRef(null);
  const current = images[index];

  useEffect(() => {
    if (current && !dialog.current.open) dialog.current.showModal();
  }, [current]);

  if (!images.length) return <p>{emptyMessage}</p>;

  function close() {
    start.current = null;
    setIndex(null);
    opener.current?.focus({ preventScroll: true });
  }

  function move(step) {
    setIndex(i => (i + step + images.length) % images.length);
  }

  function navigate(direction) {
    move(dialog.current.matches(':dir(rtl)') ? -direction : direction);
  }

  function onKeyDown(event) {
    event.stopPropagation();
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    navigate(event.key === 'ArrowRight' ? 1 : -1);
  }

  function endSwipe(event) {
    const origin = start.current;
    start.current = null;
    if (!origin || event.touches.length) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - origin.clientX;
    const dy = clientY - origin.clientY;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      navigate(dx < 0 ? 1 : -1);
    }
  }

  return (
    <>
      <div className="gallery-grid">
        {images.map((photo, i) => (
          <button
            type="button"
            key={photo.src}
            aria-label={`${labels.photo} ${i + 1}: ${photo.alt}`}
            aria-haspopup="dialog"
            onClick={event => {
              opener.current = event.currentTarget;
              setIndex(i);
            }}
          >
            <GalleryImage missing={labels.missing} photo={photo} thumbnail />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="gallery-viewer"
        aria-label={labels.album}
        onClose={close}
        onKeyDown={onKeyDown}
        onTouchStart={event => event.stopPropagation()}
        onTouchEnd={event => event.stopPropagation()}
      >
        <button type="button" className="gallery-close" onClick={() => dialog.current.close()}>
          {labels.close}
        </button>
        {current && (
          <figure
            aria-live="polite"
            aria-atomic="true"
            onTouchStart={event => {
              start.current = event.touches.length === 1 ? event.touches[0] : null;
            }}
            onTouchCancel={() => { start.current = null; }}
            onTouchEnd={endSwipe}
          >
            <GalleryImage missing={labels.missing} key={current.src} photo={current} />
            {current.caption && <figcaption>{current.caption}</figcaption>}
          </figure>
        )}
        {images.length > 1 && (
          <div className="gallery-controls">
            <button type="button" onClick={() => move(-1)}>{labels.previous}</button>
            <span dir="ltr">{index + 1} / {images.length}</span>
            <button type="button" onClick={() => move(1)}>{labels.next}</button>
          </div>
        )}
      </dialog>
    </>
  );
}
