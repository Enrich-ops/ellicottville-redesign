import { NextResponse } from 'next/server';
import { getBlockedDates } from '../../../lib/calendar';

export async function GET(){
  const blocked = await getBlockedDates();
  return NextResponse.json({ feedsConfigured: Boolean(process.env.AIRBNB_ICAL_URL || process.env.VRBO_ICAL_URL), blocked });
}
