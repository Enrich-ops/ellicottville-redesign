'use client';

import { useMemo, useState } from 'react';

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function toDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatRange(range) {
  if (!range?.start || !range?.end) return '';
  const start = toDate(range.start);
  const lastNight = addDays(toDate(range.end), -1);
  const sameMonth = start.getMonth() === lastNight.getMonth() && start.getFullYear() === lastNight.getFullYear();
  const startText = `${monthNames[start.getMonth()].slice(0, 3)} ${start.getDate()}`;
  const endText = sameMonth ? `${lastNight.getDate()}` : `${monthNames[lastNight.getMonth()].slice(0, 3)} ${lastNight.getDate()}`;
  return `${startText}–${endText}`;
}

export default function AvailabilityCalendar({ blocked = [], selectedStart = '', selectedEnd = '', onSelectDates }) {
  const initialMonth = useMemo(() => {
    const firstFuture = blocked.filter(item => item.start).sort((a, b) => a.start.localeCompare(b.start))[0];
    return firstFuture ? toDate(firstFuture.start) : new Date();
  }, [blocked]);
  const [cursor, setCursor] = useState(() => new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1));
  const [notice, setNotice] = useState('Pick an open check-in date, then click your check-out date.');

  const validBlocked = useMemo(() => blocked.filter(item => item.start && item.end), [blocked]);
  const visibleClosed = useMemo(() => validBlocked.filter(range => {
    const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    return range.start < toISODate(monthEnd) && toISODate(monthStart) < range.end;
  }), [validBlocked, cursor]);

  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, index) => addDays(start, index));
  }, [cursor]);

  function closedRangeFor(date) {
    const iso = toISODate(date);
    return validBlocked.find(range => range.start <= iso && iso < range.end);
  }

  function rangeHasConflict(start, end) {
    return validBlocked.some(range => start < range.end && range.start < end);
  }

  function moveMonth(amount) {
    setCursor(current => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  function handleDayClick(day) {
    const iso = toISODate(day);
    const closed = closedRangeFor(day);
    if (closed) {
      setNotice(`Closed: ${formatRange(closed)} · ${closed.source || 'Airbnb'}`);
      return;
    }

    if (!selectedStart || selectedEnd || iso <= selectedStart) {
      onSelectDates?.({ checkIn: iso, checkOut: '' });
      setNotice('Great — now click your check-out date.');
      return;
    }

    if (rangeHasConflict(selectedStart, iso)) {
      onSelectDates?.({ checkIn: iso, checkOut: '' });
      setNotice('That stay crosses a closed period. I started a new selection with this date.');
      return;
    }

    onSelectDates?.({ checkIn: selectedStart, checkOut: iso });
    setNotice(`Selected ${selectedStart} to ${iso}. The form is filled in.`);
  }

  return <div className="availability-calendar">
    <div className="calendar-head">
      <button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month">‹</button>
      <h3>{monthNames[cursor.getMonth()]} {cursor.getFullYear()}</h3>
      <button type="button" onClick={() => moveMonth(1)} aria-label="Next month">›</button>
    </div>
    <div className="calendar-legend"><span className="legend-closed"></span> Closed / already booked <span className="legend-selected"></span> Your selected stay</div>
    <div className="calendar-grid calendar-days">
      {dayNames.map(day => <div key={day}>{day}</div>)}
    </div>
    <div className="calendar-grid">
      {days.map(day => {
        const iso = toISODate(day);
        const range = closedRangeFor(day);
        const out = day.getMonth() !== cursor.getMonth();
        const today = iso === toISODate(new Date());
        const selected = iso === selectedStart || iso === selectedEnd;
        const inStay = selectedStart && selectedEnd && selectedStart < iso && iso < selectedEnd;
        return <button
          type="button"
          key={iso}
          className={`${out ? 'muted' : ''} ${range ? 'closed' : 'open'} ${today ? 'today' : ''} ${selected ? 'selected' : ''} ${inStay ? 'in-stay' : ''}`}
          onClick={() => handleDayClick(day)}
          title={range ? `Closed: ${range.start} to ${range.end}` : 'Click to select this date'}
        >
          <span>{day.getDate()}</span>
          {range ? <em>Closed</em> : selected ? <em>{iso === selectedStart ? 'In' : 'Out'}</em> : inStay ? <em>Stay</em> : null}
        </button>;
      })}
    </div>
    <div className="closed-panel">
      <b>{selectedStart && selectedEnd ? 'Dates selected' : selectedStart ? 'Choose a check-out date' : visibleClosed.length ? 'Closed this month' : 'Availability'}</b>
      <span>{selectedStart && selectedEnd ? `${selectedStart} → ${selectedEnd}` : selectedStart ? `Check-in: ${selectedStart}` : visibleClosed.length ? visibleClosed.map(formatRange).join(', ') : 'No closed Airbnb periods shown this month.'}</span>
      <small>{notice}</small>
    </div>
  </div>;
}
