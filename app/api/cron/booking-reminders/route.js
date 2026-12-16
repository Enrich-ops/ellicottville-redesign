import Stripe from 'stripe';
import { getBlockedDates } from '../../../../lib/calendar';
import { sendReminders } from '../../../../lib/reminders.mjs';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request) {
  const {CRON_SECRET,STRIPE_SECRET_KEY,RESEND_API_KEY,BOOKING_EMAIL_FROM}=process.env;
  if (!CRON_SECRET || request.headers.get('authorization') !== 'Bearer '+CRON_SECRET) {
    return new Response('Unauthorized',{status:401});
  }
  if (!STRIPE_SECRET_KEY?.startsWith('sk_live_') || !RESEND_API_KEY || !BOOKING_EMAIL_FROM) {
    return new Response('Missing configuration',{status:503});
  }
  try {
    const stats=await sendReminders({stripe:new Stripe(STRIPE_SECRET_KEY),getBlockedDates});
    return Response.json(stats,{status:stats.failed ? 502 : 200});
  } catch {
    return new Response('Unable to verify bookings',{status:503});
  }
}
