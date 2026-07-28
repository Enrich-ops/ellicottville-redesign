import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { updateMessage } from '../../../../lib/messages';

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

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const inquiryId = session.metadata?.inquiryId;
    if (inquiryId) {
      await updateMessage(inquiryId, {
        status: 'paid',
        paymentStatus: session.payment_status,
        stripeSessionId: session.id,
        stripePaymentIntentId: session.payment_intent || '',
        paidAt: new Date().toISOString()
      });
    }
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object;
    const inquiryId = session.metadata?.inquiryId;
    if (inquiryId) await updateMessage(inquiryId, { status: 'checkout_expired', stripeSessionId: session.id });
  }

  return NextResponse.json({ received: true });
}
