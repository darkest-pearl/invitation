import React, { useEffect, useRef, useState } from 'react';
export default function Gallery({ photos }) {
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  useEffect(() => { if (index !== null && !dialog.current.open) dialog.current.showModal(); }, [index]);
  function close() { setIndex(null); opener.current?.focus(); }
  if (!photos.length) return <p className="muted">Personal photographs will be added once approved.</p>;
  return <><div className="gallery-grid">{photos.map((photo, i) => <button key={photo.src} onClick={e => { opener.current = e.currentTarget; setIndex(i); }} aria-label={'Open photo ' + (i + 1) + ': ' + photo.alt}><img src={photo.src} alt={photo.alt} loading="lazy" /></button>)}</div>
    <dialog ref={dialog} onClose={close} onKeyDown={e => { if (e.key === 'ArrowRight') setIndex(i => (i + 1) % photos.length); if (e.key === 'ArrowLeft') setIndex(i => (i + photos.length - 1) % photos.length); }}>
    {index !== null && <><button onClick={() => dialog.current.close()} aria-label="Close gallery">Close ×</button><img src={photos[index].src} alt={photos[index].alt} /><div className="gallery-controls"><button onClick={() => setIndex(i => (i + photos.length - 1) % photos.length)}>Previous</button><span>{index + 1} / {photos.length}</span><button onClick={() => setIndex(i => (i + 1) % photos.length)}>Next</button></div></>}
    </dialog></>;
}
