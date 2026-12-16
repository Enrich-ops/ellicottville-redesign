import test from 'node:test';
import assert from 'node:assert/strict';
import {candidates,sendReminders} from '../lib/reminders.mjs';

const now=Date.parse('2027-01-01T15:00Z')/1000;
const meta={checkIn:'2027-01-20',checkOut:'2027-01-23',guests:'4',inquiryId:'privateRef',reminderConsent:'once-v1',guestConfirmation:'v1'};
const base={id:'cs_example',customer_email:'Guest@example.com',created:now-90000,expires_at:now-3600,livemode:true,mode:'payment',status:'expired',payment_status:'unpaid',metadata:meta};

test('only explicitly requested, expired unpaid live sessions are eligible',()=>{
  for (const change of [{livemode:false},{status:'open'},{payment_status:'paid'},{status:'complete'},
    {metadata:{...meta,reminderConsent:null}},{metadata:{...meta,reminderEmailId:'done'}},
    {metadata:{...meta,checkIn:'2026-12-31'}},{expires_at:now-200000}]) {
    assert.equal(candidates([{...base,...change}],[],now).length,0);
  }
});
test('another checkout, changed consent or overlapping dates suppress the reminder',()=>{
  for(const change of [{status:'complete',payment_status:'paid'},{status:'open'},{metadata:{...meta,reminderConsent:null}}]){
    const newer={...base,created:now-60,customer_email:'guest@example.com',...change};
    assert.equal(candidates([base,newer],[],now).length,0);
  }
  assert.equal(candidates([base],[{start:'2027-01-22',end:'2027-01-24'}],now).length,0);
  assert.equal(candidates([base],[{start:'2027-01-23',end:'2027-01-24'}],now).length,1);
  assert.throws(()=>candidates([base],[{error:true}],now));
});
test('one message across repeated runs, dates and guest count only in link',async()=>{
  const s=structuredClone(base), calls=[];
  const stripe={checkout:{sessions:{list:()=>[s],update:async(id,{metadata})=>Object.assign(s.metadata,metadata)}}};
  const run=()=>sendReminders({stripe,now,getBlockedDates:async()=>[],env:{RESEND_API_KEY:'mock',BOOKING_EMAIL_FROM:'test@example.com'},
    fetchImpl:async(url,options)=>{calls.push(options);return Response.json({id:'mock-id'})}});
  assert.deepEqual(await run(),{sent:1,failed:0});
  assert.deepEqual(await run(),{sent:0,failed:0});
  assert.equal(calls.length,1);
  const msg=JSON.parse(calls[0].body);
  assert.deepEqual(msg.to,['guest@example.com']);
  assert.ok(msg.text.includes('checkIn=2027-01-20&checkOut=2027-01-23&guests=4'));
  assert.ok(!msg.text.includes('privateRef') && !msg.text.includes('cs_example') && !msg.text.includes('guest@example.com'));
  assert.equal(calls[0].headers['Idempotency-Key'],'stay-reminder/cs_example');
});
