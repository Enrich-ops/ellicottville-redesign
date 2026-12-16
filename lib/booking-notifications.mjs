import { scheduleBalance } from './payments.mjs';

function balanceLines(session) {
  const m = session.metadata;
  return m.plan === 'deposit-v1' ? [
    '25% deposit received. Stay total: $' + (Number(m.totalCents)/100).toFixed(2),
    'Balance due: $' + (Number(m.balanceCents)/100).toFixed(2) + ' on ' + m.balanceDue,
    'Stripe will email the guest a payment link on the due date.'
  ] : [];
}

const recipient = 'ryan@ellicottvillerental.com';

export function bookingEmail(session, from) {
  const details = session.customer_details || {};
  const meta = session.metadata || {};
  const amount = new Intl.NumberFormat('en-US', { style: 'currency', currency: session.currency || 'usd' }).format((session.amount_total || 0) / 100);
  return {
    from,
    to: [recipient],
    ...(details.email || session.customer_email ? { reply_to: details.email || session.customer_email } : {}),
    subject: `${session.livemode === false ? '[TEST] ' : ''}${meta.plan === 'deposit-v1' ? 'Deposit received' : 'Paid booking'}: The Maples — ${meta.checkIn || 'dates in Stripe'} to ${meta.checkOut || ''}`,
    text: [
      meta.plan === 'deposit-v1' ? 'Deposit received. If cancelled, delete the draft balance invoice or void it if open. Refund paid amounts separately according to the policy.' : 'A guest has paid for a direct booking at The Maples.',
      '',
      `Check-in: ${meta.checkIn || 'Not provided'}`,
      `Check-out: ${meta.checkOut || 'Not provided'}`,
      `Guests: ${meta.guests || 'Not provided'}`,
      `Guest: ${meta.guestName || details.name || 'Not provided'}`,
      `Email: ${details.email || session.customer_email || 'Not provided'}`,
      `Phone: ${meta.guestPhone || details.phone || 'Not provided'}`,
      ...balanceLines(session),
      `Amount paid: ${amount}`,
      `Payment status: ${session.payment_status}`,
      `Booking reference: ${meta.inquiryId || session.id}`,
      `Stripe Checkout Session: ${session.id}`,
      '',
      'Review the payment in your Stripe dashboard.',
    ].join('\n'),
  };
}

export async function notifyPaidBooking(stripe, sessionId, { fetchImpl = fetch, env = process.env } = {}) {
  // Re-read Stripe so webhook retries use the durable sent marker, even without the site's inbox database.
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['payment_intent.latest_charge'] });
  if (session.payment_status !== 'paid') return { skipped: 'unpaid' };
  if (!session.metadata?.inquiryId || !session.metadata?.checkIn || !session.metadata?.checkOut) return { skipped: 'not-site-booking' };
  const meta = session.metadata;
  const jobs = [];
  if (meta.plan === 'deposit-v1') jobs.push(scheduleBalance(stripe,session));
  if (!meta.ownerNotificationEmailId) jobs.push(send(false));
  if (session.livemode && meta.guestConfirmation === 'v1' && !meta.guestNotificationEmailId) {
    jobs.push(send(true));
  }
  const results = await Promise.allSettled(jobs);
  const failed = results.find(result => result.status === 'rejected');
  if (failed) throw failed.reason;
  return results.map(result => result.value);

  async function send(guest) {
    if (guest) {
      const charge = session.payment_intent?.latest_charge;
      if (charge?.amount_refunded == null) throw new Error('Cannot verify refund status');
      if (charge.amount_refunded > 0 || charge.refunded) return { skipped: 'refund' };
    }
    if (!env.RESEND_API_KEY || !env.BOOKING_EMAIL_FROM) throw new Error('Booking email sender is not configured');
  
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        // Resend also deduplicates concurrent webhook deliveries and retries after a Stripe metadata-write failure.
        'Idempotency-Key': `${guest ? 'guest-confirmation' : 'booking-paid'}/${session.id}`,
      },
      body: JSON.stringify((guest ? guestEmail : bookingEmail)(session, env.BOOKING_EMAIL_FROM)),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Booking email provider returned HTTP ${response.status}`);
    const sent = await response.json();
    if (!sent.id) throw new Error('Booking email provider did not return an email ID');
    await stripe.checkout.sessions.update(session.id, {
      metadata: { [guest ? 'guestNotificationEmailId' : 'ownerNotificationEmailId']: sent.id },
    });
    return { emailId: sent.id };
  }
}

function guestEmail(session, from) {
  const email = session.customer_details?.email || session.customer_email;
  if (!email) throw new Error('Missing guest email');
  const { checkIn, checkOut, guests, inquiryId } = session.metadata;
  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
  const date = value => new Date(value).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
  const total = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: session.currency || 'usd',
  }).format(session.amount_total / 100);
  return {
    from, to: [email], reply_to: recipient,
    subject: `Your stay at The Maples is confirmed for ${date(checkIn)}`,
    text: [
      'Thanks for booking The Maples in Ellicottville, NY. We received your payment and look forward to hosting you!',
      '',
      `Check-in: ${date(checkIn)}`,
      `Check-out: ${date(checkOut)}`,
      `Nights: ${nights}`,
      `Guests: ${guests}`,
      ...balanceLines(session),
      `Amount paid: ${total}`,
      `Booking reference: ${inquiryId}`,
      '',
      'Check in from 3 PM and check out by 11 AM Eastern.',
      'Maximum 12 guests. Minimum booking age 21. Pets welcome. No smoking or events. Quiet hours 10 PM to 7 AM.',
      'Cancel at least 5 days before check-in for a full refund. No refund after that cutoff. Contact Ryan to cancel.',
      '',
      `Questions about your stay? Reply to this email, write to ${recipient} or call (716) 560-3781.`,
      '',
      'Ryan',
      'https://ellicottvillerental.com',
    ].join('\n'),
  };
}
