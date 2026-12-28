import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { updateMessage } from '../../../../lib/messages';
import { notifyPaidBooking } from '../../../../lib/booking-notifications.mjs';

export const runtime = 'nodejs';

function stripeReady() {
  return process.env.STRIPE_SECRET_KEY?.startsWith('sk_') && process.env.STRIPE_WEBHOOK_SECRET?.startsWith('whsec_');
}

export async function POST(req) {
  if (!stripeReady()) return NextResponse.json({ error: 'Stripe webhook is not configured.' }, { status: 500 });

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return NextResponse.json({ error: `Webhook signature verification failed: ${error.message}` }, { status: 400 });
  }

  try {
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object;
    await notifyPaidBooking(stripe, session.id);
    const inquiryId = session.metadata?.inquiryId;
    if (inquiryId && session.payment_status === 'paid') {
      await updateMessage(inquiryId, {
        status: session.metadata.plan === 'deposit-v1' ? 'deposit_paid' : 'paid',
        paymentStatus: session.payment_status,
        stripeSessionId: session.id,
        stripePaymentIntentId: session.payment_intent || '',
        paidAt: new Date(event.created*1000).toISOString(),
        paidCents: session.amount_total,
        paidCurrency: session.currency,
        visitSource: session.metadata.visitSource || 'unknown'
      });
    }
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object;
    const inquiryId = session.metadata?.inquiryId;
    if (inquiryId) await updateMessage(inquiryId, { status: 'checkout_expired', stripeSessionId: session.id });
  }

  return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Booking webhook processing failed', { eventId: event.id, message: error.message });
    // Stripe retries unsuccessful webhook deliveries. Never acknowledge a failed notification as delivered.
    return NextResponse.json({ error: 'Booking notification could not be completed. Please retry.' }, { status: 500 });
  }
}
