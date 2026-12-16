import { NextResponse } from 'next/server';
import { getBlockedDates, rangesOverlap } from '../../../lib/calendar';
import { quoteStay } from '../../../lib/pricing';

export async function POST(req) {
  const body = await req.json();
  if (!body.checkIn || !body.checkOut) return NextResponse.json({ ok: false, message: 'Select check-in and check-out dates.' }, { status: 400 });
  if (new Date(body.checkOut) <= new Date(body.checkIn)) return NextResponse.json({ ok: false, message: 'Check-out must be after check-in.' }, { status: 400 });

  const blocked = await getBlockedDates();
  if (blocked.some(b => b.source === 'Direct' && b.error)) {
    return NextResponse.json({ok:false,message:'We could not verify direct reservations. Please try again shortly.'},{status:503});
  }
  const conflict = blocked.find(b => b.start && rangesOverlap(body.checkIn, body.checkOut, b.start, b.end));
  const quote = await quoteStay(body);

  return NextResponse.json({
    ok: !conflict,
    message: conflict ? `Those dates overlap a ${conflict.source} block.` : 'Quote ready.',
    conflict: conflict || null,
    quote
  });
}
