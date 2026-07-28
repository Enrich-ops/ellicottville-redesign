const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
async function main(){
  const availability = await fetch(`${base}/api/availability`).then(r => r.json());
  console.log('availability', availability.feedsConfigured, Array.isArray(availability.blocked));
  const booking = await fetch(`${base}/api/booking`, {
    method: 'POST', headers: {'content-type':'application/json'},
    body: JSON.stringify({ checkIn:'2026-09-10', checkOut:'2026-09-13', guests:12, name:'Smoke Test Guest', email:'guest@example.com', phone:'555-0100', message:'Testing booking backend.' })
  }).then(async r => ({ status:r.status, data: await r.json() }));
  console.log('booking', booking.status, booking.data.ok, booking.data.quote?.total, booking.data.inquiryId ? 'saved' : 'not-saved');
  const reply = await fetch(`${base}/api/messages`, {
    method: 'PATCH', headers: {'content-type':'application/json'},
    body: JSON.stringify({ id: booking.data.inquiryId, status:'replied', ownerNotes:'Smoke test owner note.', reply:'Thanks for your inquiry — smoke test reply logged.' })
  }).then(async r => ({ status:r.status, data: await r.json() }));
  console.log('owner-reply', reply.status, reply.data.ok, reply.data.message?.status, reply.data.message?.thread?.length ? 'reply-logged' : 'no-reply');
  const messages = await fetch(`${base}/api/messages`).then(r => r.json());
  console.log('messages', Array.isArray(messages.messages), messages.messages.length);
  if (!booking.data.inquiryId || !reply.data.ok || !Array.isArray(messages.messages)) process.exit(1);
}
main().catch(err => { console.error(err); process.exit(1); });
