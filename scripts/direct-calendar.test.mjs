import test from 'node:test';
import assert from 'node:assert/strict';
import {directBookings, renderCalendar} from '../lib/direct-calendar.mjs';
const now = new Date('2027-01-01T12:00Z');
const paid = {id:'cs_private',mode:'payment',payment_status:'paid',created:1797000000,
  livemode:true,metadata:{inquiryId:'private',checkIn:'2027-01-08',checkOut:'2027-01-10',guestName:'Private name'},
  payment_intent:{latest_charge:{refunded:false}}};
const list = (...rows) => directBookings({checkout:{sessions:{list:async function*(params){
  assert.equal(params.status,'complete');
  for (const row of rows) yield {...paid,...row};
}}}},now);
test('deposits and full payments block nights without disclosing details',async()=>{
  const stays=await list({}, {id:'cs_deposit',metadata:{...paid.metadata,plan:'deposit-v1'}});
  assert.equal(stays.length,2);
  const feed=renderCalendar(stays);
  assert.match(feed,/DTSTART;VALUE=DATE:20270108\r\nDTEND;VALUE=DATE:20270110/);
  assert.doesNotMatch(feed,/private|cs_|deposit/i);
  assert.equal(feed,renderCalendar(stays));
  assert.equal(new Set(stays.map(s=>s.uid)).size,2);
});
test('test, unpaid, refunded, cancelled, past and unrelated stays excluded',async()=>{
  assert.deepEqual(await list({livemode:false},{payment_status:'unpaid'},
    {payment_intent:{latest_charge:{refunded:true}}},{metadata:{...paid.metadata,calendarStatus:'cancelled'}},
    {metadata:{...paid.metadata,checkIn:'2026-12-30',checkOut:'2027-01-01'}},{metadata:{}}),[]);
});
test('partial refund stays blocked and missing charge fails closed',async()=>{
  assert.equal((await list({payment_intent:{latest_charge:{refunded:false,amount_refunded:50}}})).length,1);
  await assert.rejects(list({payment_intent:null}));
});
