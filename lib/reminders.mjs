const day = 86400;
const validDate = value => /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0,10) === value;

export function candidates(sessions, blocked, now) {
  if (blocked.some(b=>b.error)) throw new Error('Calendar unavailable');
  const today = new Date(now*1000).toLocaleDateString('sv-SE',{timeZone:'America/New_York'});
  const latest = new Map(), suppress = new Set();
  for (const session of sessions) {
    if (!session.livemode || session.mode !== 'payment' || !session.metadata?.inquiryId) continue;
    const email = session.customer_email?.trim().toLowerCase();
    if (!email) continue;
    if (session.payment_status !== 'unpaid' || session.status !== 'expired' || session.metadata.reminderEmailId) suppress.add(email);
    const prev = latest.get(email);
    if (!prev || session.created > prev.created ||
        (session.created === prev.created && !session.metadata.reminderConsent)) latest.set(email,session);
  }
  return [...latest].filter(([email,s])=>{
    const m = s.metadata;
    if (suppress.has(email) || m.reminderConsent !== 'once-v1' || m.guestConfirmation !== 'v1' ||
        !(s.expires_at <= now && s.expires_at > now-2*day)) return false;
    if (!validDate(m.checkIn) || !validDate(m.checkOut) || m.checkIn <= today || m.checkOut <= m.checkIn ||
        !/^(?:[1-9]|1[0-2])$/.test(m.guests)) return false;
    return !blocked.some(b=>b.start < m.checkOut && m.checkIn < b.end);
  });
}

export async function sendReminders({stripe, getBlockedDates, env=process.env, fetchImpl=fetch, now=Math.floor(Date.now()/1000)}) {
  const sessions = [];
  for await (const s of stripe.checkout.sessions.list({created:{gte:now-7*day},limit:100})) sessions.push(s);
  if (!candidates(sessions,[],now).length) return {sent:0,failed:0};
  const blocked = await getBlockedDates();
  let sent=0, failed=0;
  for (const [email,s] of candidates(sessions,blocked,now)) {
    try {
      const {checkIn,checkOut,guests}=s.metadata;
      const params = new URLSearchParams({checkIn,checkOut,guests,utm_source:'booking_reminder',utm_medium:'email',utm_campaign:'resume_checkout'});
      const text = [
        'You asked for a reminder about your stay at The Maples in Ellicottville.',
        '', 'Check-in: '+checkIn, 'Check-out: '+checkOut, 'Guests: '+guests, '',
        'Your checkout expired without payment. The dates are not held. Check current availability and pricing here:',
        'https://ellicottvillerental.com/booking?'+params,
        '', 'Already booked or changed your plans? No action is needed. This is your only reminder for this checkout.',
        '', 'Ryan', 'ryan@ellicottvillerental.com', '(716) 560-3781'
      ].join('\n');
      const res=await fetchImpl('https://api.resend.com/emails',{
        method:'POST',signal:AbortSignal.timeout(10000),
        headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'stay-reminder/'+s.id},
        body:JSON.stringify({from:env.BOOKING_EMAIL_FROM,to:[email],reply_to:'ryan@ellicottvillerental.com',
          subject:'Your requested reminder for The Maples, '+checkIn+' to '+checkOut, text})
      });
      if (!res.ok) throw new Error('Email rejected');
      const {id}=await res.json();
      if (!id) throw new Error('Missing email ID');
      await stripe.checkout.sessions.update(s.id,{metadata:{reminderEmailId:id}});
      sent++;
    } catch { failed++; }
  }
  return {sent,failed};
}
