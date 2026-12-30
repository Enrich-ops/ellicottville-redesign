import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import Stripe from 'stripe';
import {publicPath,sourceFor,cleanSource} from '../lib/attribution.mjs';
const code=p=>fs.readFileSync(p,'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'');
function browser(mode,gpc=false,dnt=false){
  const views=[],timers=[],redirects=[];
  const c={location:new URL('https://ellicottvillerental.com/?utm_source=google&session_id=SECRET'),navigator:{globalPrivacyControl:gpc,doNotTrack:dnt?"1":"0"},
    document:{referrer:'https://google.com/',title:'Test',head:{appendChild(){}},createElement:()=>({})},
    URL,URLSearchParams,localStorage:{getItem:()=>mode},useEffect:f=>f(),setTimeout:f=>timers.push(f),
    inject:opts=>{c.opts=opts},pageview:v=>views.push(v),sourceFor,publicPath};
  c.window=c;c.location.assign=u=>redirects.push(u);
  vm.runInNewContext(code('app/components/Analytics.js').split('default function Analytics')[0],c);
  c.visit();c.visit();
  c.trackBookingClick('book_now_click');
  c.trackBookingClick('book_now_click');
  c.location.pathname='/booking';
  c.visit();
  c.trackBookingClick('review_booking_click');
  c.trackBookingClick('review_booking_click');
  c.location.pathname='/admin';
  c.trackBookingClick('book_now_click');
  c.location.pathname='/booking';
  for(const path of ['/booking','/blog','/admin','/login','/renter','/booking/success']){c.location.pathname=path;c.visit();}
  c.trackStay('begin_checkout',400);
  c.leaveForPayment('mock',400);
  timers.forEach(f=>f());
  c.Purchase({transaction:'mock',value:100});c.Purchase({transaction:'mock',value:100});
  const events=Array.from(c.dataLayer||[],a=>[...a]);
  events.find(a=>a[1]==='payment_redirect')?.[2].event_callback();
  assert.equal(redirects.length,1);
  if(mode==='no'||gpc||dnt){assert.equal(events.length+views.length,0);return;}
  for(const name of ['book_now_click','review_booking_click']){
    const clicks=events.filter(a=>a[1]===name);
    assert.equal(clicks.length,2);
    assert.equal(clicks[0][2].page_location,'https://ellicottvillerental.com/'+(name==='book_now_click'?'':'booking'));
  }
  assert.equal(events.filter(a=>a[1]==='begin_checkout').length,1);
  const defaults=events.filter(a=>a[0]==='consent').map(a=>a[2]);
  assert.equal(defaults.length,mode===null?2:1);
  for(const region of ['US','CA','GB',undefined]){
    const rule=defaults.find(d=>d.region?.includes(region))||defaults.find(d=>!d.region);
    assert.equal(rule.analytics_storage, mode==='yes'||(mode===null && region==='US')?'granted':'denied');
    for(const flag of ['ad_storage','ad_user_data','ad_personalization']) assert.equal(rule[flag],'denied');
  }
  assert.ok(events.findIndex(a=>a[0]==='js')>events.findLastIndex(a=>a[0]==='consent'));
  assert.equal(c.opts.disableAutoTrack,true);
  assert.equal(c.opts.beforeSend({url:c.location.href}).url,'https://ellicottvillerental.com/booking/success');
  assert.equal(c.opts.beforeSend({url:'/admin'}),null);
  assert.equal(views.length,4);
  assert.equal(c.bookingSource(),'google');
  assert.equal(events.filter(a=>a[1]==='page_view').length,4);
  assert.equal(events.filter(a=>a[1]==='purchase').length,1);
  assert.equal(events.at(-1)[2].value,100);
  assert.ok(!JSON.stringify(events).includes('SECRET'));
}
browser(null);browser('limited');browser(null,true);browser(null,false,true);browser('yes');browser('no');browser('yes',true);
assert.equal(cleanSource('guest@example.com'),'unknown');
assert.equal(sourceFor('https://ellicottvillerental.com/','https://checkout.stripe.com/'),'unknown');
console.log('PASS navigation, opt-out, GPC, cookieless defaults, URL scrubbing, redirect fallback, purchase deduplication');
const sdk=new Stripe('sk_test_offline');
for(const amount of [100,400]){
  let checkout,record;
  class FakeStripe {
    webhooks=sdk.webhooks;
    checkout={sessions:{create:async x=>{checkout=x;return {id:'cs_test',url:'mock'}}}};
  }
  const env={STRIPE_SECRET_KEY:'sk_test_offline',STRIPE_WEBHOOK_SECRET:'whsec_testonly'};
  const context={Stripe:FakeStripe,process:{env},URL,console,cleanSource,NextResponse:{json:(data,options)=>({data,options})},
    getBlockedDates:async()=>[],quoteStay:async()=>({payNow:amount,total:400,balance:400-amount,currency:'usd',balanceDue:'2030-01-01'}),
    addMessage:async()=>({id:'sample'}),updateMessage:async(id,row)=>record=row,notifyPaidBooking:async()=>{}};
  const post=path=>vm.runInNewContext(code(path)+'\nPOST',{...context});
  const res=await post('app/api/booking/route.js')({url:'https://ellicottvillerental.com/api/booking',json:async()=>({name:'Offline',email:'test@example.invalid',guests:2,checkIn:'2030-02-01',checkOut:'2030-02-03',expectedPayNow:amount,expectedTotal:400,visitSource:'google'})});
  assert.equal(res.data.ok,true,res.data.message);
  assert.equal(checkout.payment_intent_data.metadata.visitSource,'google');
  assert.equal(checkout.line_items[0].price_data.unit_amount,amount*100);
  const hook=post('app/api/stripe/webhook/route.js');
  async function send(status,valid){
    const payload=JSON.stringify({created:1800000000,type:'checkout.session.completed',data:{object:{metadata:checkout.metadata,payment_status:status,currency:'usd',amount_total:amount*100,id:'cs_test'}}});
    const sig=sdk.webhooks.generateTestHeaderString({payload,secret:valid?env.STRIPE_WEBHOOK_SECRET:'wrong'});
    return hook({text:async()=>payload,headers:{get:()=>sig}});
  }
  assert.equal((await send('paid',false)).options.status,400);
  await send('unpaid',true);assert.equal(record.status,'checkout_started');
  await send('paid',true);assert.equal(record.paidCents,amount*100);
  assert.equal(record.status,amount===100?'deposit_paid':'paid');assert.equal(record.visitSource,'google');
}
console.log('PASS simulated checkout, signed Stripe webhook, invalid signature, unpaid, deposit, full payment, attribution');
