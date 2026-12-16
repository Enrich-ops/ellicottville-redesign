import test from 'node:test';
import assert from 'node:assert/strict';
import { notifyPaidBooking } from '../lib/booking-notifications.mjs';

function setup(overrides = {}) {
  const session = { id: 'cs_test_booking', payment_status: 'paid', livemode: false, currency: 'usd', amount_total: 200000, customer_details: { name: 'Test Guest', email: 'guest@example.com' }, metadata: { inquiryId: 'booking-1', checkIn: '2027-01-08', checkOut: '2027-01-10', guests: '4' }, ...overrides };
  const requests = [];
  const stripe = { checkout: { sessions: {
    retrieve: async () => session,
    update: async (_, { metadata }) => { Object.assign(session.metadata, metadata); },
  } } };
  const options = { env: { RESEND_API_KEY: 'test', BOOKING_EMAIL_FROM: 'bookings@example.com' }, fetchImpl: async (url, args) => { requests.push({url, ...args}); return { ok: true, json: async () => ({ id: 'email-1' }) }; } };
  return { session, requests, stripe, options };
}

test('paid booking sends owner the dates and guest details without an inbox record', async () => {
  const s = setup();
  await notifyPaidBooking(s.stripe, s.session.id, s.options);
  const email = JSON.parse(s.requests[0].body);
  assert.deepEqual(email.to, ['ryan@ellicottvillerental.com']);
  assert.match(email.text, /2027-01-08/);
  assert.match(email.text, /Test Guest/);
  assert.match(email.text, /\$2,000.00/);
  assert.equal(email.reply_to, 'guest@example.com');
  assert.match(email.subject, /^\[TEST\]/);
  assert.equal(s.session.metadata.ownerNotificationEmailId, 'email-1');
  await notifyPaidBooking(s.stripe, s.session.id, s.options);
  assert.equal(s.requests.length, 1);
});

test('unpaid and unrelated sessions do not send emails', async () => {
  for (const override of [{payment_status: 'unpaid'}, {metadata: {}}]) {
    const s = setup(override);
    await notifyPaidBooking(s.stripe, s.session.id, s.options);
    assert.equal(s.requests.length, 0);
  }
});

test('provider failure throws for webhook retry and does not mark sent', async () => {
  const s = setup();
  s.options.fetchImpl = async () => ({ok: false, status: 429});
  await assert.rejects(notifyPaidBooking(s.stripe, s.session.id, s.options), /HTTP 429/);
  assert.equal(s.session.metadata.ownerNotificationEmailId, undefined);
});

test('missing configuration does not silently acknowledge a notification', async () => {
  const s = setup(); s.options.env = {};
  await assert.rejects(notifyPaidBooking(s.stripe, s.session.id, s.options), /not configured/);
  assert.equal(s.requests.length, 0);
});

test('a failed sent-marker write retries with the same email and idempotency key', async () => {
  const s = setup();
  const update = s.stripe.checkout.sessions.update;
  s.stripe.checkout.sessions.update = async () => { throw new Error('Stripe temporarily unavailable'); };
  await assert.rejects(notifyPaidBooking(s.stripe, s.session.id, s.options));
  s.stripe.checkout.sessions.update = update;
  await notifyPaidBooking(s.stripe, s.session.id, s.options);
  assert.equal(s.requests[0].headers['Idempotency-Key'], s.requests[1].headers['Idempotency-Key']);
  assert.equal(s.requests[0].body, s.requests[1].body);
});

function liveBooking() {
  const s = setup({livemode: true, payment_intent: {latest_charge: {amount_refunded: 0}}});
  s.session.metadata.guestConfirmation = 'v1';
  return s;
}

test('new paid bookings confirm once with separate guest and owner keys', async () => {
  const s = liveBooking();
  for (let i = 0; i < 2; i++) await notifyPaidBooking(s.stripe, s.session.id, s.options);
  assert.equal(s.requests.length, 2);
  assert.notEqual(...s.requests.map(r => r.headers['Idempotency-Key']));
  const guest = JSON.parse(s.requests[1].body);
  assert.deepEqual(guest.to, ['guest@example.com']);
  assert.equal(guest.reply_to, 'ryan@ellicottvillerental.com');
  for (const detail of ['January 8, 2027', 'January 10, 2027', 'Nights: 2', 'Guests: 4', '$2,000.00', 'booking-1']) assert.ok(guest.text.includes(detail));
  assert.ok(!guest.text.includes(s.session.id));
});

test('old, test and refunded sessions never send guest confirmations', async () => {
  for (const change of [s => delete s.metadata.guestConfirmation, s => s.livemode = false, s => s.payment_intent.latest_charge.amount_refunded = 200000]) {
    const s = liveBooking();
    change(s.session);
    await notifyPaidBooking(s.stripe, s.session.id, s.options);
    assert.equal(s.requests.length, 1);
    assert.ok(s.session.metadata.ownerNotificationEmailId);
  }
});

test('retry only the recipient whose delivery failed', async () => {
  for (const index of [0, 1]) {
    const s = liveBooking();
    const fetchOk = s.options.fetchImpl;
    let n = 0;
    s.options.fetchImpl = (...args) => n++ === index ? {ok:false,status:500} : fetchOk(...args);
    await assert.rejects(notifyPaidBooking(s.stripe, s.session.id, s.options));
    await notifyPaidBooking(s.stripe, s.session.id, s.options);
    assert.equal(n, 3);
    assert.ok(s.session.metadata.guestNotificationEmailId && s.session.metadata.ownerNotificationEmailId);
  }
});
