'use client';

import styles from './Tour.module.css';
import Image from 'next/image';
import { useRef, useState } from 'react';

const photos = [
  { group: 'Outdoors', src: '/photos/photo-03.jpg', label: 'Pondside property view' },
  { group: 'Outdoors', src: '/photos/photo-08.jpg', label: 'Sunset over the pond' },
  { group: 'Outdoors', src: '/photos/photo-06.jpg', label: 'Private acreage from above' },
  { group: 'Living & dining', src: '/photos/tour/dining.jpg', label: 'Dining room for group meals' },
  { group: 'Living & dining', src: '/photos/tour/living-room.jpg', label: 'Main living room' },
  { group: 'Living & dining', src: '/photos/tour/living-1.jpg', label: 'Cozy gathering space' },
  { group: 'Living & dining', src: '/photos/tour/living-room-1-a.jpg', label: 'Lounge area' },
  { group: 'Living & dining', src: '/photos/tour/living-room-2-A.jpg', label: 'Second living room' },
  { group: 'Living & dining', src: '/photos/tour/living-room-4.jpg', label: 'Fireplace seating' },
  { group: 'Bedrooms', src: '/photos/tour/bedroom-1.jpg', label: 'Bedroom 1' },
  { group: 'Bedrooms', src: '/photos/tour/bedroom-2.jpg', label: 'Bedroom 2' },
  { group: 'Bedrooms', src: '/photos/tour/bedroom-3.jpg', label: 'Bedroom 3' },
  { group: 'Bedrooms', src: '/photos/tour/bedroom-4.jpg', label: 'Bedroom 4' },
  { group: 'Bedrooms', src: '/photos/tour/bedroom-5.jpg', label: 'Bedroom 5' },
  { group: 'Games', src: '/photos/tour/bubble-hockey.jpg', label: 'Bubble hockey game room' },
  { group: 'Games', src: '/photos/tour/bubble-hockey-2.jpg', label: 'Game room detail' },
  { group: 'Outdoors', src: '/photos/tour/hot-tub.jpg', label: 'Four-season hot tub' },
  { group: 'Outdoors', src: '/photos/tour/eville.jpg', label: 'Ellicottville nearby' },
  { group: 'Outdoors', src: '/photos/tour/outside-snow.jpg', label: 'Winter exterior' },
  { group: 'Outdoors', src: '/photos/photo-02.jpg', label: 'Hot tub at dusk' },
  { group: 'Outdoors', src: '/photos/photo-04.jpg', label: 'Snowy pond view' },
  { group: 'Details', src: '/photos/tour/new/59-59cacd3b-b33c-409a-94e5-8b1fb9e38110.avif', label: 'First-floor service area' },
  { group: 'Bathrooms', src: '/photos/tour/new/1d-1d446e53-441e-491a-be63-76911424a62e.avif', label: 'First-floor bath detail' },
  { group: 'Bathrooms', src: '/photos/tour/new/89-89de3888-8638-4aa3-a259-66d352f2b0e4.avif', label: 'First-floor bathroom' },
  { group: 'Bathrooms', src: '/photos/tour/new/43-43ee2cef-269c-4b64-b99d-a05b87278494.avif', label: 'Second-floor bathroom' },
  { group: 'Outdoors', src: '/photos/tour/new/d5-d54637b2-3e5b-4c4b-ba0e-3ab22a1d9366.avif', label: 'Second-floor deck or balcony' },
  { group: 'Details', src: '/photos/tour/new/0a-0a7592b1-0a43-438f-bb98-c4a9b900cc9a.avif', label: 'Entry doorway' },
  { group: 'Details', src: '/photos/tour/new/6c-6cffb225-ca69-411c-a6ec-372a87246514.avif', label: 'Additional property detail' }
];


const highlights = ['photo-08.jpg', 'hot-tub.jpg', 'living-room.jpg', 'bedroom-1.jpg', 'dining.jpg'];
const featured = highlights.map(name => photos.find(photo => photo.src.endsWith('/' + name)));
const ordered = [...featured, ...photos.filter(photo => !featured.includes(photo))];
const groups = ['All', ...new Set(ordered.map(photo => photo.group))];

export default function PhotoTour() {
  const [group, setGroup] = useState('All');
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef(null);
  const start = useRef(null);
  const list = group === 'All' ? ordered : ordered.filter(photo => photo.group === group);
  const current = list[active];
  const preview = group === 'All' && !expanded;
  const go = step => setActive(i => (i + step + list.length) % list.length);

  return <div className={styles.tour}>
    <div className={styles.filters} role="group" aria-label="Filter photos">
      {groups.map(name => <button key={name} aria-pressed={name === group}
        onClick={() => { setActive(0); setGroup(name); setExpanded(false); }}>{name}</button>)}
    </div>
    <div className={preview ? styles.mosaic : styles.grid}>
      {(preview ? featured : list).map((photo, index) =>
        <button key={photo.src} onClick={() => { setActive(index); dialog.current.showModal(); }}>
          <Image fill sizes={preview && !index ? '(max-width: 760px) 100vw, 50vw' : '(max-width: 760px) 50vw, 33vw'} src={photo.src} alt={photo.label} />
          <span aria-hidden="true">{photo.label}</span>
        </button>)}
    </div>
    {preview && <button className={styles.more} onClick={() => setExpanded(true)}>Show all {photos.length} photos</button>}
    <dialog ref={dialog} className={styles.viewer} aria-label="Photo tour" onKeyDown={e => {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    }} onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
      onTouchEnd={e => {
        const delta = e.changedTouches[0].clientX - start.current;
        if (start.current !== null && Math.abs(delta) > 60) go(-Math.sign(delta));
        start.current = null;
      }}>
      <button className="lightbox-close" onClick={() => dialog.current.close()} aria-label="Close photo viewer">×</button>
      <button className="lightbox-arrow lightbox-prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
      <img loading="lazy" src={current.src} alt={current.label} />
      <button className="lightbox-arrow lightbox-next" onClick={() => go(1)} aria-label="Next photo">›</button>
      <div aria-live="polite">{current.label} · {active + 1} / {list.length}</div>
    </dialog>
  </div>;
}
