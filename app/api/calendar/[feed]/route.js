import { directBookings, renderCalendar } from '../../../../lib/direct-calendar.mjs';

export const dynamic = 'force-dynamic';

export async function GET(request, {params}) {
  const {feed} = await params;
  const ids = (process.env.DIRECT_CALENDAR_IDS || '').split(',');
  const headers = {'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'};
  if (!ids.some(id => id.length >= 32 && feed === id + '.ics')) {
    return new Response('Not found',{status:404,headers});
  }
  try {
    const events = await directBookings();
    return new Response(renderCalendar(events), {headers:{
      ...headers, 'Content-Type':'text/calendar; charset=utf-8'
    }});
  } catch {
    // Never tell a channel that every date is available during a Stripe outage.
    return new Response('Calendar temporarily unavailable',{status:503,headers});
  }
}
