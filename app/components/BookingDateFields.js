'use client';

import { useMemo, useState } from 'react';

const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const add = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const parse = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };

export default function BookingDateFields({ checkIn, checkOut, blocked = [], onChange }) {
  const [open, setOpen] = useState(null);
  const today = new Date().toLocaleDateString('sv-SE',{timeZone:'America/New_York'});
  const seed = parse(checkIn || today);
  function toggle(field) {
    const next = field === 'checkOut' && !checkIn ? 'checkIn' : field;
    setOpen(open === next ? null : next);
    const selected = parse((next === 'checkOut' && checkOut) || checkIn || today);
    setCursor(new Date(selected.getFullYear(), selected.getMonth(), 1));
  }
  const display = value => value ? parse(value).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : 'Select date';
  const [cursor, setCursor] = useState(new Date(seed.getFullYear(), seed.getMonth(), 1));
  const ranges = useMemo(() => blocked.filter(x => x.start && x.end), [blocked]);
  const grid = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = add(first, -first.getDay());
    return Array.from({length:42}, (_,i)=>add(start,i));
  }, [cursor]);
  const closed = date => {
    const s = iso(date);
    if (s < today) return true;
    if (open === 'checkOut' && checkIn) return s <= checkIn || crossesClosed(checkIn,s);
    return ranges.find(r => r.start <= s && s < r.end);
  };
  const crossesClosed = (start,end) => ranges.some(r => start < r.end && r.start < end);
  function pick(date) {
    const value = iso(date);
    if (closed(date)) return;
    if (open === 'checkIn') {
      onChange({ checkIn: value, checkOut: checkOut && checkOut > value && !crossesClosed(value, checkOut) ? checkOut : '' });
      setOpen('checkOut');
    } else {
      onChange({ checkIn, checkOut: value });
      setOpen(null);
    }
  }
  return <div className="date-picker-wrap" onKeyDown={e=>{if(e.key==="Escape")setOpen(null);}}>
    <div className="row">
      <div><label htmlFor="checkIn">Check-in</label><button id="checkIn" type="button" className="pretty-date-field" aria-expanded={open==='checkIn'} aria-label={'Check-in, '+display(checkIn)} onClick={()=>toggle('checkIn')}>{display(checkIn)}</button></div>
      <div><label htmlFor="checkOut">Check-out</label><button id="checkOut" type="button" className="pretty-date-field" aria-expanded={open==='checkOut'} aria-label={'Check-out, '+display(checkOut)} onClick={()=>toggle('checkOut')}>{display(checkOut)}</button></div>
    </div>
    <input required name="checkIn" value={checkIn} readOnly hidden />
    <input required name="checkOut" value={checkOut} readOnly hidden />
    {open && <div className="date-popover">
      <div className="date-instruction"><strong aria-live="polite">{open==='checkIn'?'Choose check-in':'Choose checkout'}</strong><button type="button" onClick={()=>setOpen(null)}>Close</button></div>
      <div className="calendar-head mini"><button type="button" aria-label="Previous month" disabled={iso(cursor).slice(0,7)<=today.slice(0,7)} onClick={()=>setCursor(new Date(cursor.getFullYear(),cursor.getMonth()-1,1))}>‹</button><h3>{months[cursor.getMonth()]} {cursor.getFullYear()}</h3><button type="button" aria-label="Next month" onClick={()=>setCursor(new Date(cursor.getFullYear(),cursor.getMonth()+1,1))}>›</button></div>
      <div className="calendar-legend"><span className="legend-closed"></span> Closed <span className="legend-selected"></span> Selected</div>
      <div className="calendar-grid calendar-days">{days.map(d=><div key={d}>{d}</div>)}</div>
      <div className="calendar-grid">{grid.map(day=>{
        const s=iso(day), isClosed=closed(day), muted=day.getMonth()!==cursor.getMonth(), selected=s===checkIn||s===checkOut, inStay=checkIn&&checkOut&&checkIn<s&&s<checkOut;
        return <button type="button" key={s} aria-label={display(s)} aria-pressed={selected} disabled={!!isClosed} onClick={()=>pick(day)} className={`${muted?'muted':''} ${isClosed?'closed':'open'} ${selected?'selected':''} ${inStay?'in-stay':''}`}><span>{day.getDate()}</span>{isClosed?<em>Closed</em>:selected?<em>{s===checkIn?'In':'Out'}</em>:null}</button>
      })}</div>
    </div>}
  </div>;
}
