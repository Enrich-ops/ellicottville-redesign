'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function SiteNav({ links = [] }) {
  const [open, setOpen] = useState(false);
  return <nav className="nav site-nav">
    <Link className="brand brand-image" href="/" aria-label="Ellicottville Rental home" onClick={() => setOpen(false)}>
      <img className="brand-logo" src="/logo/logo-header.png" alt="Ellicottville Rental" />
    </Link>
    <button className={`hamburger ${open ? 'active' : ''}`} type="button" aria-label="Open navigation menu" aria-expanded={open} onClick={() => setOpen(value => !value)}>
      <span></span><span></span><span></span>
    </button>
    <div className={`navlinks ${open ? 'open' : ''}`}>
      {links.map(link => <Link key={link.href + link.label} className={link.button ? 'btn' : ''} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
    </div>
  </nav>;
}
