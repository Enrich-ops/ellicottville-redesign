import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { addMessage } from '../../../lib/messages';
import { getBlockedDates, rangesOverlap } from '../../../lib/calendar';
import { quoteStay } from '../../../lib/pricing';

export async function POST(req){
  const body = await req.json();
  const required = ['checkIn','checkOut','guests','name','email'];
  for (const key of required) if (!body[key]) return NextResponse.json({ ok:false, message:`Missing ${key}` }, { status:400 });
  if (new Date(body.checkOut) <= new Date(body.checkIn)) return NextResponse.json({ ok:false, message:'Check-out must be after check-in.' }, { status:400 });
  const blocked = await getBlockedDates();
  const conflict = blocked.find(b => b.start && rangesOverlap(body.checkIn, body.checkOut, b.start, b.end));
  const quote = await quoteStay(body);
  const inquiry = await addMessage({ type:'booking', ...body, quote, conflict: conflict || null });
  if (conflict) return NextResponse.json({ ok:false, message:`Those dates overlap a ${conflict.source} reservation. Your inquiry was saved so you can follow up.`, quote, inquiryId: inquiry.id });
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ ok:false, message:'Stripe key is not configured yet. Inquiry saved in owner inbox; add STRIPE_SECRET_KEY to enable live checkout.', quote, inquiryId: inquiry.id });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const session = await stripe.checkout.sessions.create({
    mode:'payment',
    customer_email: body.email,
    success_url: `${site}/booking?success=1`,
    cancel_url: `${site}/booking?cancelled=1`,
    line_items:[{ quantity:1, price_data:{ currency: quote.currency, unit_amount: quote.total * 100, product_data:{ name:`The Maples stay: ${body.checkIn} to ${body.checkOut}`, description:`${quote.nights} nights, ${body.guests} guests` } } }],
    metadata:{ inquiryId: inquiry.id, checkIn: body.checkIn, checkOut: body.checkOut, guests: String(body.guests) }
  });
  return NextResponse.json({ ok:true, url: session.url, quote, inquiryId: inquiry.id, message:'Redirecting to secure Stripe checkout.' });
}
