import { promises as fs } from 'fs';
import path from 'path';

const contentFile = path.join(process.cwd(), 'data', 'cms.json');
const pricingFile = path.join(process.cwd(), 'data', 'pricing.json');
const renterFile = path.join(process.cwd(), 'data', 'renter-messages.json');

const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const hasKv = Boolean(kvUrl && kvToken);

const defaultContent = {
  heroHeadline: 'Private Ellicottville retreat for ski weekends, family trips, and quiet escapes.',
  heroSubheadline: 'A polished direct-booking home base near Holiday Valley, HoliMont, restaurants, trails, and the Village.',
  bookingIntro: 'Check dates, get a quote, and reserve securely.',
  homepageFeatureTitle: 'Everything your group needs, in one private Ellicottville retreat.',
  airbnbIcalUrl: process.env.AIRBNB_ICAL_URL || '',
  galleryPhotos: []
};
const defaultPricing = { weekdayRate: 850, weekendRate: 1050, cleaningFee: 350, taxRate: 0.08, dateOverrides: [], blockedDates: [] };

async function kvGet(key, fallback) {
  if (!hasKv) return fallback;
  try {
    const res = await fetch(`${kvUrl}/get/${encodeURIComponent(key)}`, { headers: { Authorization: `Bearer ${kvToken}` }, cache: 'no-store' });
    if (!res.ok) return fallback;
    const data = await res.json();
    return data.result ? JSON.parse(data.result) : fallback;
  } catch { return fallback; }
}

async function kvSet(key, value) {
  if (!hasKv) return false;
  const encoded = encodeURIComponent(JSON.stringify(value));
  const res = await fetch(`${kvUrl}/set/${encodeURIComponent(key)}/${encoded}`, { headers: { Authorization: `Bearer ${kvToken}` }, cache: 'no-store' });
  if (!res.ok) throw new Error(`KV save failed: ${res.status}`);
  return true;
}

async function readJson(file, fallback, key) {
  const fromKv = await kvGet(key, null);
  if (fromKv) return fromKv;
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return fallback; }
}

async function writeJson(file, data, key) {
  if (await kvSet(key, data)) return data;
  try {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    throw new Error('Persistent storage is not configured. On Vercel, connect Vercel KV/Upstash Redis or set environment variables directly.');
  }
}

export async function getCmsContent() { return { ...defaultContent, ...(await readJson(contentFile, {}, 'maples:cms')) }; }
export async function saveCmsContent(data) { return writeJson(contentFile, { ...defaultContent, ...data }, 'maples:cms'); }
export async function getPricing() { return { ...defaultPricing, ...(await readJson(pricingFile, {}, 'maples:pricing')) }; }
export async function savePricing(data) { return writeJson(pricingFile, { ...defaultPricing, ...data }, 'maples:pricing'); }
export async function listRenterMessages(email) { const all = await readJson(renterFile, [], 'maples:renter-messages'); return email ? all.filter(m => String(m.to || '').toLowerCase() === String(email).toLowerCase()) : all; }
export async function sendRenterMessage(message) { const all = await readJson(renterFile, [], 'maples:renter-messages'); const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...message, emailStatus: 'queued-for-production-email' }; all.unshift(record); await writeJson(renterFile, all, 'maples:renter-messages'); return record; }
