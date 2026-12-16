import { paymentPlan } from './payments.mjs';
import { getPricing } from './cms';

export async function quoteStay({ checkIn, checkOut, guests = 1 }) {
  const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000));
  const pricing = await getPricing();
  let subtotal = 0;

  for (let i = 0; i < nights; i++) {
    const date = new Date(checkIn);
    date.setDate(date.getDate() + i);
    const dateKey = date.toISOString().slice(0, 10);
    const override = (pricing.dateOverrides || []).find(item => item.date === dateKey);
    const isWeekend = date.getDay() === 5 || date.getDay() === 6;
    subtotal += Number(override?.rate || (isWeekend ? pricing.weekendRate : pricing.weekdayRate));
  }

  const nightly = Math.round(subtotal / nights);
  const cleaning = Number(pricing.cleaningFee || process.env.CLEANING_FEE || 350);
  const taxRate = Number(pricing.taxRate || process.env.TAX_RATE || 0.08);
  const taxes = Math.round((subtotal + cleaning) * taxRate);
  const total = subtotal + cleaning + taxes;
  return { ...paymentPlan(total, checkIn), nights, nightly, subtotal, cleaning, taxes, total, currency: 'usd', guests };
}
