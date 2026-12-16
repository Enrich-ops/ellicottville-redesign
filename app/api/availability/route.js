import { NextResponse } from 'next/server';
import { getBlockedDates } from '../../../lib/calendar';

export async function GET(){
  const blocked = await getBlockedDates();
  if (blocked.some(b => b.source === 'Direct' && b.error)) {
    return NextResponse.json({blocked:[],error:'Availability temporarily unavailable.'},{status:503});
  }
  return NextResponse.json({ feedsConfigured: Boolean(process.env.AIRBNB_ICAL_URL || process.env.VRBO_ICAL_URL),
    blocked:blocked.map(({start,end,source,error})=>({start,end,source,...(error?{error:'Unavailable'}:{})}))
  },{headers:{'Cache-Control':'no-store'}});
}
