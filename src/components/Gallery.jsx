import { useEffect, useRef, useState } from 'react';
import './gallery.css';

// Only local artwork can appear in the invitation. Never fetch remote photo URLs.
function localImage(path) {
  return typeof path === 'string' && /^(?!\/\/)[\w./-]+\.(?:avif|webp|jpe?g|png)$/i.test(path);
}

export default function Gallery({ photos, emptyMessage }) {
  const images = photos.filter(photo => localImage(photo.src));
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
    opener.current?.focus();
  }

  function move(step) {
    setIndex(i => (i + step + images.length) % images.length);
  }

  function navigate(direction) {
    move(dialog.current.matches(':dir(rtl)') ? -direction : direction);
  }

  function onKeyDown(event) {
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
            aria-label={`Open photo ${i + 1}: ${photo.alt}`}
            aria-haspopup="dialog"
            onClick={event => {
              opener.current = event.currentTarget;
              setIndex(i);
            }}
          >
            <img
              src={localImage(photo.thumbnail) ? photo.thumbnail : photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
            />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="gallery-viewer"
        aria-label="Photo gallery"
        onClose={close}
        onKeyDown={onKeyDown}
      >
        <button type="button" className="gallery-close" onClick={() => dialog.current.close()}>
          Close gallery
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
            <img key={current.src} src={current.src} alt={current.alt} />
            {current.caption && <figcaption>{current.caption}</figcaption>}
          </figure>
        )}
        {images.length > 1 && (
          <div className="gallery-controls">
            <button type="button" onClick={() => move(-1)}>Previous</button>
            <span dir="ltr">{index + 1} / {images.length}</span>
            <button type="button" onClick={() => move(1)}>Next</button>
          </div>
        )}
      </dialog>
    </>
  );
}
