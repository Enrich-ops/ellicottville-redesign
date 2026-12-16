'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';

const photos = [
  { src: '/photos/photo-03.jpg', label: 'Pondside property view' },
  { src: '/photos/photo-08.jpg', label: 'Sunset over the pond' },
  { src: '/photos/photo-06.jpg', label: 'Private acreage from above' },
  { src: '/photos/tour/dining.jpg', label: 'Dining room for group meals' },
  { src: '/photos/tour/living-room.jpg', label: 'Main living room' },
  { src: '/photos/tour/living-1.jpg', label: 'Cozy gathering space' },
  { src: '/photos/tour/living-room-1-a.jpg', label: 'Lounge area' },
  { src: '/photos/tour/living-room-2-A.jpg', label: 'Second living room' },
  { src: '/photos/tour/living-room-4.jpg', label: 'Fireplace seating' },
  { src: '/photos/tour/bedroom-1.jpg', label: 'Bedroom 1' },
  { src: '/photos/tour/bedroom-2.jpg', label: 'Bedroom 2' },
  { src: '/photos/tour/bedroom-3.jpg', label: 'Bedroom 3' },
  { src: '/photos/tour/bedroom-4.jpg', label: 'Bedroom 4' },
  { src: '/photos/tour/bedroom-5.jpg', label: 'Bedroom 5' },
  { src: '/photos/tour/bubble-hockey.jpg', label: 'Bubble hockey game room' },
  { src: '/photos/tour/bubble-hockey-2.jpg', label: 'Game room detail' },
  { src: '/photos/tour/hot-tub.jpg', label: 'Four-season hot tub' },
  { src: '/photos/tour/eville.jpg', label: 'Ellicottville nearby' },
  { src: '/photos/tour/outside-snow.jpg', label: 'Winter exterior' },
  { src: '/photos/photo-02.jpg', label: 'Hot tub at dusk' },
  { src: '/photos/photo-04.jpg', label: 'Snowy pond view' },
  { src: '/photos/tour/new/59-59cacd3b-b33c-409a-94e5-8b1fb9e38110.avif', label: 'First-floor service area' },
  { src: '/photos/tour/new/1d-1d446e53-441e-491a-be63-76911424a62e.avif', label: 'First-floor bath detail' },
  { src: '/photos/tour/new/89-89de3888-8638-4aa3-a259-66d352f2b0e4.avif', label: 'First-floor bathroom' },
  { src: '/photos/tour/new/43-43ee2cef-269c-4b64-b99d-a05b87278494.avif', label: 'Second-floor bathroom' },
  { src: '/photos/tour/new/d5-d54637b2-3e5b-4c4b-ba0e-3ab22a1d9366.avif', label: 'Second-floor deck or balcony' },
  { src: '/photos/tour/new/0a-0a7592b1-0a43-438f-bb98-c4a9b900cc9a.avif', label: 'Entry doorway' },
  { src: '/photos/tour/new/6c-6cffb225-ca69-411c-a6ec-372a87246514.avif', label: 'Additional property detail' }
];

export default function PhotoTour() {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const current = photos[active];

  const thumbs = useMemo(() => photos.map((photo, index) => ({ ...photo, index })), []);

  function go(direction) {
    setActive((value) => (value + direction + photos.length) % photos.length);
  }

  useEffect(() => {
    function onKey(event) {
      if (!lightbox) return;
      if (event.key === 'Escape') setLightbox(false);
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  return <div className="tour-shell">
    <div className="tour-stage">
      <button className="tour-main" onClick={() => setLightbox(true)} aria-label={`Open ${current.label} larger`}>
        <img loading="lazy" src={current.src} alt={current.label} />
        <span className="tour-caption"><b>{current.label}</b><small>{active + 1} / {photos.length} · Click to enlarge</small></span>
      </button>
      <button className="tour-arrow tour-prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
      <button className="tour-arrow tour-next" onClick={() => go(1)} aria-label="Next photo">›</button>
    </div>

    <div className="tour-thumbs" aria-label="Photo thumbnails">
      {thumbs.map((photo) => <button key={photo.src} className={photo.index === active ? 'active' : ''} onClick={() => setActive(photo.index)} aria-label={`Show ${photo.label}`}>
        <Image width={118} height={82} sizes="118px" src={photo.src} alt="" />
      </button>)}
    </div>

    {lightbox && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo tour viewer">
      <button className="lightbox-close" onClick={() => setLightbox(false)} aria-label="Close photo viewer">×</button>
      <button className="lightbox-arrow lightbox-prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
      <img src={current.src} alt={current.label} />
      <button className="lightbox-arrow lightbox-next" onClick={() => go(1)} aria-label="Next photo">›</button>
      <div className="lightbox-caption">{current.label} · {active + 1} / {photos.length}</div>
    </div>}
  </div>;
}
