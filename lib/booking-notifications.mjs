const recipient = 'ryan@ellicottvillerental.com';

export function bookingEmail(session, from) {
  const details = session.customer_details || {};
  const meta = session.metadata || {};
  const amount = new Intl.NumberFormat('en-US', { style: 'currency', currency: session.currency || 'usd' }).format((session.amount_total || 0) / 100);
  return {
    from,
    to: [recipient],
    ...(details.email || session.customer_email ? { reply_to: details.email || session.customer_email } : {}),
    subject: `${session.livemode === false ? '[TEST] ' : ''}Paid booking: The Maples — ${meta.checkIn || 'dates in Stripe'} to ${meta.checkOut || ''}`,
    text: [
      'A guest has paid for a direct booking at The Maples.',
      '',
      `Check-in: ${meta.checkIn || 'Not provided'}`,
      `Check-out: ${meta.checkOut || 'Not provided'}`,
      `Guests: ${meta.guests || 'Not provided'}`,
      `Guest: ${meta.guestName || details.name || 'Not provided'}`,
      `Email: ${details.email || session.customer_email || 'Not provided'}`,
      `Phone: ${meta.guestPhone || details.phone || 'Not provided'}`,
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
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== 'paid') return { skipped: 'unpaid' };
  if (!session.metadata?.inquiryId || !session.metadata?.checkIn || !session.metadata?.checkOut) return { skipped: 'not-site-booking' };
  if (session.metadata.ownerNotificationEmailId) return { skipped: 'already-sent' };
  if (!env.RESEND_API_KEY || !env.BOOKING_EMAIL_FROM) throw new Error('Booking email sender is not configured');

  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // Resend also deduplicates concurrent webhook deliveries and retries after a Stripe metadata-write failure.
      'Idempotency-Key': `booking-paid/${session.id}`,
    },
    body: JSON.stringify(bookingEmail(session, env.BOOKING_EMAIL_FROM)),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Booking email provider returned HTTP ${response.status}`);
  const sent = await response.json();
  if (!sent.id) throw new Error('Booking email provider did not return an email ID');
  await stripe.checkout.sessions.update(session.id, {
    metadata: { ownerNotificationEmailId: sent.id },
  });
  return { emailId: sent.id };
}
