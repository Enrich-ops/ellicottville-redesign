import { promises as fs } from 'fs';
import path from 'path';
const contentFile = path.join(process.cwd(), 'data', 'cms.json');
const pricingFile = path.join(process.cwd(), 'data', 'pricing.json');
const renterFile = path.join(process.cwd(), 'data', 'renter-messages.json');

const defaultContent = {
  heroHeadline: 'Private Ellicottville retreat for ski weekends, family trips, and quiet escapes.',
  heroSubheadline: 'A polished direct-booking home base near Holiday Valley, HoliMont, restaurants, trails, and the Village.',
  bookingIntro: 'Check dates, get a quote, and reserve securely.',
  homepageFeatureTitle: 'Everything your group needs, in one private Ellicottville retreat.',
  airbnbIcalUrl: process.env.AIRBNB_ICAL_URL || '',
  galleryPhotos: []
};
const defaultPricing = { weekdayRate: 850, weekendRate: 1050, cleaningFee: 350, taxRate: 0.08, dateOverrides: [], blockedDates: [] };

async function readJson(file, fallback) { try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return fallback; } }
async function writeJson(file, data) { await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file, JSON.stringify(data, null, 2)); return data; }
export async function getCmsContent() { return { ...defaultContent, ...(await readJson(contentFile, {})) }; }
export async function saveCmsContent(data) { return writeJson(contentFile, { ...defaultContent, ...data }); }
export async function getPricing() { return { ...defaultPricing, ...(await readJson(pricingFile, {})) }; }
export async function savePricing(data) { return writeJson(pricingFile, { ...defaultPricing, ...data }); }
export async function listRenterMessages(email) { const all = await readJson(renterFile, []); return email ? all.filter(m => String(m.to || '').toLowerCase() === String(email).toLowerCase()) : all; }
export async function sendRenterMessage(message) { const all = await readJson(renterFile, []); const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...message, emailStatus: 'queued-for-production-email' }; all.unshift(record); await writeJson(renterFile, all); return record; }