'use client';

import SiteNav from '../components/SiteNav';
import { useState } from 'react';

export default function AdminDashboard({ content, pricing, renterMessages }) {
  const [cms, setCms] = useState(content);
  const [rates, setRates] = useState(pricing);
  const [messages, setMessages] = useState(renterMessages);
  const [msg, setMsg] = useState({ to: '', subject: '', body: '' });
  const [saved, setSaved] = useState('');

  async function saveCms() {
    const res = await fetch('/api/cms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cms) });
    const data = await res.json();
    if (!res.ok) { setSaved(data.error || 'CMS save failed'); return; }
    setCms(data); setSaved('CMS saved');
  }
  async function saveRates() {
    const res = await fetch('/api/pricing', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rates) });
    const data = await res.json();
    if (!res.ok) { setSaved(data.error || 'Pricing save failed'); return; }
    setRates(data); setSaved('Pricing calendar saved');
  }
  async function sendMessage() {
    const res = await fetch('/api/renter-messages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...msg, from: 'The Maples' }) });
    const record = await res.json();
    if (!res.ok) { setSaved(record.error || 'Message save failed'); return; }
    setMessages([record, ...messages]); setMsg({ to: '', subject: '', body: '' }); setSaved('Message saved. Production email integration hook is queued.');
  }
  const updateOverride = (i, field, value) => setRates(r => ({ ...r, dateOverrides: r.dateOverrides.map((row, idx) => idx === i ? { ...row, [field]: value } : row) }));
  const updateBlock = (i, field, value) => setRates(r => ({ ...r, blockedDates: r.blockedDates.map((row, idx) => idx === i ? { ...row, [field]: value } : row) }));

  return <><SiteNav links={[{href:'/',label:'View site'}, {href:'/booking',label:'Book Now'}, {href:'/logout',label:'Logout'}]} />
    <main className="admin-dashboard">
      <section className="admin-hero"><div><div className="eyebrow">Admin dashboard</div><h1>CMS, pricing calendar, and renter messages.</h1><p>Change public text, manage default rates, override individual nights, block dates, and message renters from one place.</p></div>{saved && <div className="quote"><b>Saved</b><br/>{saved}</div>}</section>
      <section className="admin-grid">
        <div className="admin-card"><h2>Easy CMS</h2><label>Hero headline</label><textarea value={cms.heroHeadline} onChange={e=>setCms({...cms, heroHeadline:e.target.value})}/><label>Hero subheadline</label><textarea value={cms.heroSubheadline} onChange={e=>setCms({...cms, heroSubheadline:e.target.value})}/><label>Booking intro</label><input value={cms.bookingIntro} onChange={e=>setCms({...cms, bookingIntro:e.target.value})}/><label>Homepage feature title</label><input value={cms.homepageFeatureTitle} onChange={e=>setCms({...cms, homepageFeatureTitle:e.target.value})}/><label>Airbnb calendar iCal URL for blocked dates</label><input value={cms.airbnbIcalUrl || ''} onChange={e=>setCms({...cms, airbnbIcalUrl:e.target.value})} placeholder="https://www.airbnb.com/calendar/ical/..."/><small>This calendar is used only for blocked/unavailable dates.</small><button className="btn" onClick={saveCms}>Save CMS</button></div>
        <div className="admin-card"><h2>Base pricing</h2><div className="row"><div><label>Weekday rate</label><input type="number" value={rates.weekdayRate} onChange={e=>setRates({...rates, weekdayRate:Number(e.target.value)})}/></div><div><label>Weekend rate</label><input type="number" value={rates.weekendRate} onChange={e=>setRates({...rates, weekendRate:Number(e.target.value)})}/></div></div><div className="row"><div><label>Cleaning fee</label><input type="number" value={rates.cleaningFee} onChange={e=>setRates({...rates, cleaningFee:Number(e.target.value)})}/></div><div><label>Tax rate</label><input type="number" step="0.01" value={rates.taxRate} onChange={e=>setRates({...rates, taxRate:Number(e.target.value)})}/></div></div><button className="btn" onClick={saveRates}>Save pricing</button></div>
        <div className="admin-card wide"><h2>Individual nightly rates</h2><button className="btn alt" onClick={()=>setRates({...rates, dateOverrides:[...rates.dateOverrides,{date:'',rate:rates.weekdayRate,note:''}]})}>Add nightly override</button>{rates.dateOverrides.map((row,i)=><div className="rate-row" key={i}><input type="date" value={row.date} onChange={e=>updateOverride(i,'date',e.target.value)}/><input type="number" value={row.rate} onChange={e=>updateOverride(i,'rate',Number(e.target.value))}/><input placeholder="Note" value={row.note||''} onChange={e=>updateOverride(i,'note',e.target.value)}/></div>)}<button className="btn" onClick={saveRates}>Save overrides</button></div>
        <div className="admin-card wide"><h2>Manual blocks</h2><button className="btn alt" onClick={()=>setRates({...rates, blockedDates:[...rates.blockedDates,{start:'',end:'',reason:'Owner block'}]})}>Add block</button>{rates.blockedDates.map((row,i)=><div className="rate-row" key={i}><input type="date" value={row.start} onChange={e=>updateBlock(i,'start',e.target.value)}/><input type="date" value={row.end} onChange={e=>updateBlock(i,'end',e.target.value)}/><input value={row.reason||''} onChange={e=>updateBlock(i,'reason',e.target.value)}/></div>)}<button className="btn" onClick={saveRates}>Save blocks</button></div>
        <div className="admin-card wide"><h2>Message renter</h2><label>Renter email</label><input value={msg.to} onChange={e=>setMsg({...msg,to:e.target.value})}/><label>Subject</label><input value={msg.subject} onChange={e=>setMsg({...msg,subject:e.target.value})}/><label>Message</label><textarea value={msg.body} onChange={e=>setMsg({...msg,body:e.target.value})}/><button className="btn" onClick={sendMessage}>Send / save renter message</button><p>Email delivery is staged as a production hook; messages save to renter portal now.</p></div>
        <div className="admin-card wide"><h2>Message center</h2>{messages.map(m=><div className="message-mini" key={m.id}><b>{m.subject}</b><span>To: {m.to} · {new Date(m.createdAt).toLocaleString()}</span><p>{m.body}</p></div>)}</div>
      </section>
    </main></>;
}
