export function paymentPlan(total, checkIn, now = new Date()) {
  const today = now.toLocaleDateString('sv-SE', {timeZone:'America/New_York'});
  const due = new Date(Date.parse(checkIn) - 14 * 86400000).toISOString().slice(0,10);
  const cents = Math.round(total * 100);
  const pay = today < due ? Math.round(cents / 4) : cents;
  return {payNow:pay / 100, balance:(cents - pay) / 100, balanceDue: pay < cents ? due : null};
}

export async function scheduleBalance(stripe, session, now = Date.now()) {
  const m = session.metadata;
  if (m?.plan !== 'deposit-v1' || session.payment_status !== 'paid' || m.balanceScheduled) return;
  const charge = session.payment_intent?.latest_charge;
  if (charge?.amount_refunded == null) throw new Error('Cannot verify deposit');
  if (charge.amount_refunded || charge.refunded) return;
  const amount = Number(m.balanceCents);
  if (!session.customer || !Number.isSafeInteger(amount) || amount <= 0 ||
      amount + session.amount_total !== Number(m.totalCents)) throw new Error('Invalid deposit details');
  const key = action => ({idempotencyKey:'maples-' + action + '-' + session.id});
  const save = async metadata => {
    await stripe.checkout.sessions.update(session.id, {metadata});
    Object.assign(m, metadata);
  };
  const sendAt = Date.parse(m.balanceDue + 'T13:00:00Z') / 1000;
  const due = Math.max(sendAt + 36000, Math.floor(now/1000) + 3600);
  let invoice;
  if (m.balanceInvoiceId) {
    invoice = await stripe.invoices.retrieve(m.balanceInvoiceId);
  } else {
    invoice = await stripe.invoices.create({
      customer:session.customer, collection_method:'send_invoice', auto_advance:false,
      pending_invoice_items_behavior:'exclude', due_date:due, currency:'usd',
      metadata:{bookingReference:m.inquiryId, depositSession:session.id},
      description:'The Maples | Remaining balance for ' + m.checkIn + ' to ' + m.checkOut
    },key('draft'));
    await save({balanceInvoiceId:invoice.id});
  }
  if (invoice.status === 'draft' && !invoice.lines.data.length) {
    await stripe.invoiceItems.create({
      invoice:invoice.id, customer:session.customer, amount, currency:'usd',
      description:'Remaining stay balance after your 25% deposit'
    },key('line'));
    invoice = await stripe.invoices.retrieve(invoice.id);
  }
  if (invoice.total !== amount) throw new Error('Unexpected balance invoice total');
  if (invoice.status === 'draft' && !invoice.automatically_finalizes_at) {
    await stripe.invoices.update(invoice.id,{
      auto_advance:true, automatically_finalizes_at:Math.max(sendAt,Math.floor(now/1000)+300)
    },key('schedule'));
  }
  await save({balanceScheduled:'yes'});
}
