import Stripe from 'stripe';
import {createHash} from 'node:crypto';

function validDay(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0,10) === s;
}

export async function directBookings(client, now = new Date()) {
  const stripe = client || new Stripe(process.env.STRIPE_SECRET_KEY, {timeout:6000,maxNetworkRetries:1});
  const today = now.toLocaleDateString('sv-SE',{timeZone:'America/New_York'});
  const stays = [];
  // Stripe's async iterator follows all pages, including older prepaid stays.
  const sessions = stripe.checkout.sessions.list({
    status:'complete', limit:100, expand:['data.payment_intent.latest_charge']
  });
  for await (const s of sessions) {
    const m = s.metadata;
    if (!s.livemode || s.mode !== 'payment' || s.payment_status !== 'paid' ||
        !m?.inquiryId || !validDay(m.checkIn) || !validDay(m.checkOut) ||
        m.checkIn >= m.checkOut || m.checkOut <= today || m.calendarStatus === 'cancelled') continue;
    const charge = s.payment_intent?.latest_charge;
    if (typeof charge?.refunded !== 'boolean') throw new Error('Cannot verify payment');
    if (charge.refunded) continue;
    stays.push({
      start:m.checkIn, end:m.checkOut,
      uid:createHash('sha256').update(s.id).digest('hex').slice(0,32),
      created:s.created
    });
  }
  return stays;
}

export function renderCalendar(stays) {
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Maples//Direct bookings//EN',
    'CALSCALE:GREGORIAN','X-WR-CALNAME:The Maples Direct'];
  for (const {start,end,uid,created} of stays) {
    lines.push('BEGIN:VEVENT','UID:'+uid+'@ellicottvillerental.com',
      'DTSTAMP:'+new Date(created*1000).toISOString().replace(/[-:]/g,'').replace('.000Z','Z'),
      'DTSTART;VALUE=DATE:'+start.replaceAll('-',''),
      'DTEND;VALUE=DATE:'+end.replaceAll('-',''),
      'SUMMARY:Reserved','STATUS:CONFIRMED','TRANSP:OPAQUE','END:VEVENT');
  }
  return [...lines,'END:VCALENDAR',''].join('\r\n');
}
