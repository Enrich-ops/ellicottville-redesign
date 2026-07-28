'use client';
import { useState } from 'react';

export default function AdminInbox({ initialMessages }) {
  const [messages, setMessages] = useState(initialMessages);
  const [savingId, setSavingId] = useState(null);

  async function save(id, updates) {
    setSavingId(id);
    const res = await fetch('/api/messages', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, ...updates })
    });
    const data = await res.json();
    setSavingId(null);
    if (!data.ok) return alert(data.error || 'Could not save message.');
    setMessages((current) => current.map((message) => message.id === id ? data.message : message));
  }

  if (messages.length === 0) return <div className="message">No messages yet. Submit a booking inquiry to test the backend.</div>;

  return <div className="inbox-grid">
    {messages.map((message) => <MessageCard key={message.id} message={message} saving={savingId === message.id} onSave={save} />)}
  </div>;
}

function MessageCard({ message, saving, onSave }) {
  const [status, setStatus] = useState(message.status || 'new');
  const [ownerNotes, setOwnerNotes] = useState(message.ownerNotes || '');
  const [reply, setReply] = useState('');

  return <article className="message">
    <div className="message-topline">
      <span className="status">{message.status || 'new'} · {message.type}</span>
      <small>{formatDate(message.createdAt)}</small>
    </div>
    <h2>{message.name || 'Guest'} {message.checkIn && <small>({message.checkIn} → {message.checkOut})</small>}</h2>
    <p><b>Email:</b> {message.email} {message.phone && <><br/><b>Phone:</b> {message.phone}</>}</p>
    {message.message && <p>{message.message}</p>}
    {message.quote && <p><b>Quote:</b> ${message.quote.total.toLocaleString()} · {message.quote.nights} nights · ${message.quote.nightly}/night + fees/tax</p>}
    {message.conflict && <p><b>Calendar conflict:</b> {message.conflict.source} {message.conflict.start} → {message.conflict.end}</p>}

    {Array.isArray(message.thread) && message.thread.length > 0 && <div className="thread">
      <b>Owner replies</b>
      {message.thread.map((item) => <div className="reply" key={item.id}><small>{formatDate(item.createdAt)}</small><br/>{item.body}</div>)}
    </div>}

    <div className="owner-tools">
      <label>Status</label>
      <select value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="new">New</option>
        <option value="replied">Replied</option>
        <option value="follow-up">Follow up</option>
        <option value="confirmed">Confirmed</option>
        <option value="closed">Closed</option>
      </select>
      <label>Private owner notes</label>
      <textarea rows="3" value={ownerNotes} onChange={(event) => setOwnerNotes(event.target.value)} placeholder="Internal notes, rate decisions, cleaning/team reminders..." />
      <label>Reply draft / response log</label>
      <textarea rows="4" value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write the response you sent or plan to send. Production can connect this to email/SMS." />
      <button className="btn" disabled={saving} onClick={() => { onSave(message.id, { status, ownerNotes, reply }); setReply(''); }}>
        {saving ? 'Saving...' : 'Save owner response'}
      </button>
    </div>
  </article>;
}

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}
