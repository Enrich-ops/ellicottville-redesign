import { promises as fs } from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'data', 'messages.json');
const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const hasKv = Boolean(kvUrl && kvToken);
const key = 'maples:messages';

async function kvGet(fallback) {
  if (!hasKv) return fallback;
  try {
    const res = await fetch(`${kvUrl}/get/${encodeURIComponent(key)}`, { headers: { Authorization: `Bearer ${kvToken}` }, cache: 'no-store' });
    if (!res.ok) return fallback;
    const data = await res.json();
    return data.result ? JSON.parse(data.result) : fallback;
  } catch { return fallback; }
}

async function kvSet(value) {
  if (!hasKv) return false;
  const encoded = encodeURIComponent(JSON.stringify(value));
  const res = await fetch(`${kvUrl}/set/${encodeURIComponent(key)}/${encoded}`, { headers: { Authorization: `Bearer ${kvToken}` }, cache: 'no-store' });
  if (!res.ok) throw new Error(`KV save failed: ${res.status}`);
  return true;
}

async function persistMessages(messages) {
  if (await kvSet(messages)) return;
  try {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(messages, null, 2));
  } catch {
    // Do not block guest checkout/inquiry flow when persistent storage is not configured.
    // Vercel serverless deployments need KV/Redis for saved inbox persistence.
  }
}

export async function listMessages() {
  const kvMessages = await kvGet(null);
  if (Array.isArray(kvMessages)) return kvMessages;
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch { return []; }
}

export async function addMessage(message) {
  const messages = await listMessages();
  const record = { id: crypto.randomUUID(), status: 'new', createdAt: new Date().toISOString(), thread: [], ...message };
  messages.unshift(record);
  await persistMessages(messages);
  return record;
}

export async function updateMessage(id, updates = {}) {
  const messages = await listMessages();
  const index = messages.findIndex((message) => message.id === id);
  if (index === -1) return null;

  const current = messages[index];
  const safeUpdates = { ...updates };
  delete safeUpdates.id;
  delete safeUpdates.createdAt;

  const nextThread = Array.isArray(current.thread) ? [...current.thread] : [];
  if (typeof safeUpdates.reply === 'string' && safeUpdates.reply.trim()) {
    nextThread.push({ id: crypto.randomUUID(), type: 'owner-reply', body: safeUpdates.reply.trim(), createdAt: new Date().toISOString() });
    safeUpdates.lastReplyAt = new Date().toISOString();
    delete safeUpdates.reply;
  }

  messages[index] = { ...current, ...safeUpdates, thread: nextThread, updatedAt: new Date().toISOString() };
  await persistMessages(messages);
  return messages[index];
}
