import test from 'node:test';
import assert from 'node:assert/strict';
import {paymentPlan, scheduleBalance} from '../lib/payments.mjs';
import {notifyPaidBooking} from '../lib/booking-notifications.mjs';

test('New York date controls cutoff across daylight savings', () => {
  assert.deepEqual(paymentPlan(100.03,'2027-03-21',new Date('2027-03-07T04:59Z')),
    {payNow:25.01,balance:75.02,balanceDue:'2027-03-07'});
  for (const day of ['07','08']) assert.deepEqual(paymentPlan(100.03,'2027-03-21',new Date('2027-03-'+day+'T05:00Z')),
    {payNow:100.03,balance:0,balanceDue:null});
});

function setup() {
  const session={id:'cs_sample',customer:'cus_example',livemode:true,customer_email:'guest@example.com',
    amount_total:2500,payment_status:'paid',payment_intent:{latest_charge:{amount_refunded:0}},
    metadata:{inquiryId:'ref',plan:'deposit-v1',guestConfirmation:'v1',balanceDue:'2030-03-07',balanceCents:'7500',totalCents:'10000',checkIn:'2030-03-21',checkOut:'2030-03-23',guests:'4'}};
  const invoice={id:'in_test',status:'draft',lines:{data:[]},total:0};
  const calls=[];
  const stripe={checkout:{sessions:{retrieve:async()=>session,update:async(id,{metadata})=>Object.assign(session.metadata,metadata)}},
    invoices:{
      create:async params=>{assert.equal(params.collection_method,'send_invoice');calls.push('draft');return invoice},
      retrieve:async()=>invoice,
      update:async(id,params)=>{calls.push('schedule');assert.equal(params.automatically_finalizes_at,Date.parse('2030-03-07T13:00Z')/1000);Object.assign(invoice,params)}
    },
    invoiceItems:{create:async item=>{calls.push('line');invoice.lines.data.push(item);invoice.total+=item.amount}}
  };
  return {stripe,session,invoice,calls};
}

test('two webhook deliveries produce one balance invoice and two accurate emails',async()=>{
  const {stripe,session,invoice,calls}=setup();
  const messages=[];
  const options={env:{RESEND_API_KEY:'mock',BOOKING_EMAIL_FROM:'test@example.com'},fetchImpl:async(url,args)=>{
    messages.push(JSON.parse(args.body));return Response.json({id:'mock'})}};
  for(let i=0;i<2;i++)await notifyPaidBooking(stripe,session.id,options);
  assert.deepEqual(calls,['draft','line','schedule']);
  assert.equal(invoice.total,7500);
  assert.equal(messages.length,2);
  for (const m of messages) assert.ok(m.text.includes('$75.00 on 2030-03-07') && m.text.includes('$25.00'));
});
test('resumes a draft without billing twice',async()=>{
  const {stripe,session,calls}=setup();
  const update=stripe.invoices.update;
  stripe.invoices.update=async()=>{throw new Error('temporary error')};
  await assert.rejects(scheduleBalance(stripe,session));
  stripe.invoices.update=update;
  await scheduleBalance(stripe,session);
  assert.deepEqual(calls,['draft','line','schedule']);
});
test('no balance for full, unpaid or refunded sessions',async()=>{
  for(const change of [s=>delete s.metadata.plan,s=>s.payment_status='unpaid',s=>s.payment_intent.latest_charge.amount_refunded=2500]){
    const {stripe,session,calls}=setup();
    change(session);
    await scheduleBalance(stripe,session);
    assert.equal(calls.length,0);
  }
});
