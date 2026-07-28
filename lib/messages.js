import { promises as fs } from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'data', 'messages.json');

export async function listMessages() {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch { return []; }
}

export async function addMessage(message) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const messages = await listMessages();
  const record = { id: crypto.randomUUID(), status: 'new', createdAt: new Date().toISOString(), thread: [], ...message };
  messages.unshift(record);
  await fs.writeFile(file, JSON.stringify(messages, null, 2));
  return record;
}

export async function updateMessage(id, updates = {}) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const messages = await listMessages();
  const index = messages.findIndex((message) => message.id === id);
  if (index === -1) return null;

  const current = messages[index];
  const safeUpdates = { ...updates };
  delete safeUpdates.id;
  delete safeUpdates.createdAt;

  const nextThread = Array.isArray(current.thread) ? [...current.thread] : [];
  if (typeof safeUpdates.reply === 'string' && safeUpdates.reply.trim()) {
    nextThread.push({
      id: crypto.randomUUID(),
      type: 'owner-reply',
      body: safeUpdates.reply.trim(),
      createdAt: new Date().toISOString()
    });
    safeUpdates.lastReplyAt = new Date().toISOString();
    delete safeUpdates.reply;
  }

  messages[index] = {
    ...current,
    ...safeUpdates,
    thread: nextThread,
    updatedAt: new Date().toISOString()
  };
  await fs.writeFile(file, JSON.stringify(messages, null, 2));
  return messages[index];
}
