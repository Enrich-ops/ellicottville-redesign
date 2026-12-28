import { NextResponse } from 'next/server';
import { cleanSource } from '../../../lib/attribution.mjs';
import Stripe from 'stripe';
import { addMessage, updateMessage } from '../../../lib/messages';
import { getBlockedDates, rangesOverlap } from '../../../lib/calendar';
import { quoteStay } from '../../../lib/pricing';

function stripeConfigured() {
  const key = process.env.STRIPE_SECRET_KEY;
  return key && key.startsWith('sk_') && !key.includes('REPLACE') && key !== '***';
}

export async function POST(req){
  try {
    const body = await req.json();
    body.visitSource=cleanSource(body.visitSource);
    const required = ['checkIn','checkOut','guests','name','email'];
    for (const key of required) if (!body[key]) return NextResponse.json({ ok:false, message:`Missing ${key}` }, { status:400 });
    if (new Date(body.checkOut) <= new Date(body.checkIn)) return NextResponse.json({ ok:false, message:'Check-out must be after check-in.' }, { status:400 });
    if (!Number.isInteger(Number(body.guests)) || Number(body.guests)<1 || Number(body.guests)>12)
      return NextResponse.json({ok:false,message:'Choose 1 to 12 guests.'},{status:400});
    const blocked = await getBlockedDates();
    if (blocked.some(b => b.source === 'Direct' && b.error)) {
    return NextResponse.json({ok:false,message:'We could not verify direct reservations. Please try again shortly.'},{status:503});
  }
    const conflict = blocked.find(b => b.start && rangesOverlap(body.checkIn, body.checkOut, b.start, b.end));
    const quote = await quoteStay(body);
    if (Number(body.expectedTotal) !== quote.total || Number(body.expectedPayNow) !== quote.payNow) {
      return NextResponse.json({ok:false,priceChanged:true,quote,message:'The payment amount has changed. Please review the updated total, then click Pay now to continue.'},{status:409});
    }
    const deposit = quote.balance > 0;
    const inquiry = await addMessage({ type:'booking', ...body, quote, conflict: conflict || null });
    if (conflict) return NextResponse.json({ ok:false, message:`Those dates overlap a ${conflict.source} reservation. Your inquiry was saved so you can follow up.`, quote, inquiryId: inquiry.id });
    if (!stripeConfigured()) return NextResponse.json({ ok:true, paymentPending:true, message:'Your booking request was received. Stripe checkout is not connected yet, so we will follow up to confirm payment.', quote, inquiryId: inquiry.id });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    const session = await stripe.checkout.sessions.create({
      mode:'payment',
      ...(deposit ? {customer_creation:'always',payment_method_types:['card']} : {}),
      customer_email: body.email,
      success_url: `${site}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/booking/cancelled?inquiryId=${inquiry.id}`,
      line_items:[{ quantity:1, price_data:{ currency: quote.currency, unit_amount: Math.round(quote.payNow * 100), product_data:{ name:`The Maples ${deposit ? '25% deposit' : 'stay'}: ${body.checkIn} to ${body.checkOut}`, description:`${quote.nights} nights, ${body.guests} guests` } } }],
      payment_intent_data:{metadata:{inquiryId:inquiry.id,visitSource:body.visitSource,channel:'maples-direct',paymentType:deposit?'deposit':'full'}},
      metadata:{
        channel:'maples-direct',visitSource:body.visitSource,
        ...(deposit ? {plan:'deposit-v1',balanceCents:String(Math.round(quote.balance*100)),totalCents:String(Math.round(quote.total*100)),balanceDue:quote.balanceDue} : {}),
        ...(body.remind === true ? {reminderConsent:'once-v1'} : {}),
        guestConfirmation: 'v1', inquiryId: inquiry.id, checkIn: body.checkIn, checkOut: body.checkOut, guests: String(body.guests), guestName: String(body.name).slice(0,500), guestPhone: String(body.phone || '').slice(0,500) }
    });
    await updateMessage(inquiry.id, { status: 'checkout_started', stripeSessionId: session.id });
    return NextResponse.json({ ok:true, url: session.url, quote, inquiryId: inquiry.id, message:'Redirecting to secure Stripe checkout.' });
  } catch (error) {
    return NextResponse.json({ ok:false, message: error.message || 'Booking request failed. Please try again or contact us directly.' }, { status:500 });
  }
}
