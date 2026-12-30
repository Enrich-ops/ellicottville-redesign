'use client';

import { trackBookingClick } from './Analytics';
import Link from 'next/link';
import { useState } from 'react';

export default function SiteNav({ links = [] }) {
  const [open, setOpen] = useState(false);
  function trackNav(link){
    if(link.href==='/booking' && link.label==='Book Now') trackBookingClick('book_now_click');
  }
  return <nav className="nav site-nav">
    <Link className="brand brand-image" href="/" aria-label="Ellicottville Rental home" onClick={() => setOpen(false)}>
      <img className="brand-logo" src="/logo/logo-header.png" alt="Ellicottville Rental" />
    </Link>
    <button className={`hamburger ${open ? 'active' : ''}`} type="button" aria-label="Open navigation menu" aria-expanded={open} onClick={() => setOpen(value => !value)}>
      <span></span><span></span><span></span>
    </button>
    <div className={`navlinks ${open ? 'open' : ''}`}>
      {links.map(link => <Link key={link.href + link.label} className={link.button ? 'btn' : ''} href={link.href} onClick={() => {trackNav(link);setOpen(false);}}
        onAuxClick={event=>{if(event.button===1) trackNav(link);}}>{link.label}</Link>)}
    </div>
  </nav>;
}
