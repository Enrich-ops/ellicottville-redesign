import { directBookings } from './direct-calendar.mjs';
import { getCmsContent, getPricing } from './cms';

export function parseICalEvents(icsText = '', source = 'calendar') {
  const events = [];
  const normalized = icsText.replace(/\r?\n[ \t]/g, '');
  for (const block of normalized.split('BEGIN:VEVENT').slice(1)) {
    const raw = block.split('END:VEVENT')[0] || '';
    const get = (key) => {
      const line = raw.split(/\r?\n/).find((l) => l.startsWith(key) || l.startsWith(key + ';'));
      return line ? line.slice(line.indexOf(':') + 1).trim() : '';
    };
    const start = get('DTSTART');
    const end = get('DTEND');
    if (!start || !end) continue;
    events.push({ source, start: toDateOnly(start), end: toDateOnly(end), summary: get('SUMMARY') || 'Reserved' });
  }
  return events;
}

export function toDateOnly(value) {
  const m = String(value).match(/^(\d{4})(\d{2})(\d{2})/);
  if (!m) return value.slice(0, 10);
  return `${m[1]}-${m[2]}-${m[3]}`;
}

export function rangesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export async function getBlockedDates() {
  const cms = await getCmsContent();
  const feeds = [
    ['Airbnb', cms.airbnbIcalUrl || process.env.AIRBNB_ICAL_URL],
    ['VRBO', process.env.VRBO_ICAL_URL]
  ].filter(([, url]) => url);
  const all = [];
  if (process.env.STRIPE_SECRET_KEY || process.env.VERCEL_ENV === 'production') {
    try {
      const stays = await directBookings();
      all.push(...stays.map(({start,end}) => ({source:'Direct',start,end,summary:'Reserved'})));
    } catch {
      all.push({source:'Direct',error:'Unavailable',start:null,end:null});
    }
  }
  for (const [source, url] of feeds) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      all.push(...parseICalEvents(await res.text(), source));
    } catch (error) {
      all.push({ source, error: error.message, start: null, end: null });
    }
  }
  try {
    const pricing = await getPricing();
    all.push(...(pricing.blockedDates || [])
      .filter(item => item.start && item.end)
      .map(item => ({ source: 'Owner block', start: item.start, end: item.end, summary: item.reason || 'Owner block' })));
  } catch {}
  return all;
}
