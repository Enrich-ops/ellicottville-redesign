'use client';
import { useEffect, useRef, useState } from 'react';
import { trackBookingClick, trackStay, bookingSource, leaveForPayment } from '../components/Analytics';
import BookingDateFields from '../components/BookingDateFields';
import StayDetails from '../components/StayDetails';
import BookingMontage from '../components/BookingMontage';
import './booking.css';
import SiteNav from '../components/SiteNav';

export default function BookingPage(){
  const [form,setForm]=useState({checkIn:'',checkOut:'',guests:8,name:'',email:'',phone:'',message:''});
  const [availability,setAvailability]=useState({blocked:[], feedsConfigured:false});
  const [quote,setQuote]=useState(null); const [quoteLoading,setQuoteLoading]=useState(false);
  const [result,setResult]=useState(null); const [loading,setLoading]=useState(false);
  const [review,setReview]=useState(null);
  const [remind,setRemind]=useState(false);
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    const checkIn=params.get('checkIn'), checkOut=params.get('checkOut'), guests=Number(params.get('guests'));
    const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
    if(valid(checkIn) && valid(checkOut) && checkIn>=new Date().toLocaleDateString('sv-SE',{timeZone:'America/New_York'}) &&
      checkOut>checkIn && Date.parse(checkOut)-Date.parse(checkIn)<=366*86400000 && Number.isInteger(guests) && guests>=1 && guests<=12) {
      setForm(current=>({...current,checkIn,checkOut,guests}));
    }
  },[]);
  const formHeading=useRef(null);
  const reviewHeading=useRef(null);
  const submitting=useRef(false);
  useEffect(()=>{if(review) {
    reviewHeading.current?.focus({preventScroll:true});
    reviewHeading.current?.scrollIntoView({block:'start'});
  }},[review]);
  useEffect(()=>{fetch('/api/availability').then(r=>r.json()).then(setAvailability).catch(()=>setAvailability({blocked:[],error:'Could not load the calendar. Refresh to try again.'}));},[]);
  useEffect(()=>{
    if(!form.checkIn || !form.checkOut){ setQuote(null); setQuoteLoading(false); return; }
    let cancelled=false; setQuote(null); setQuoteLoading(true);
    fetch('/api/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({checkIn:form.checkIn,checkOut:form.checkOut,guests:form.guests})})
      .then(r=>r.json()).then(data=>{ if(!cancelled) setQuote(data); })
      .catch(()=>{ if(!cancelled) setQuote({ok:false,message:'Could not load quote yet.'}); })
      .finally(()=>{ if(!cancelled) setQuoteLoading(false); });
    return ()=>{cancelled=true};
  },[form.checkIn,form.checkOut,form.guests]);
  async function submit(e){
    e.preventDefault();
    if(submitting.current) return;
    submitting.current=true; setLoading(true); setResult(null);
    try {
      const res=await fetch('/api/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({checkIn:form.checkIn,checkOut:form.checkOut,guests:form.guests})});
      const data=await res.json();
      if(!res.ok || !data.ok || !data.quote) {setResult(data); return;}
      trackStay('begin_checkout',data.quote.total);
      setReview({form:{...form},quote:data.quote});
    } catch {setResult({ok:false,message:'Could not check your dates. Please try again.'});}
    finally {submitting.current=false;setLoading(false);}
  }
  async function pay(){
    if(submitting.current || !review) return;
    submitting.current=true; setLoading(true); setResult(null);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const res=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...review.form,remind,visitSource:bookingSource(),expectedTotal:review.quote.total,expectedPayNow:review.quote.payNow}), signal: controller.signal});
      const data=await res.json(); setResult(data);
      if(data.priceChanged && data.quote) setReview(current=>({...current,quote:data.quote}));
      if(res.ok && data.ok && data.url) { await leaveForPayment(data.url,review.quote.total); }
    } catch (error) {
      setResult({ok:false, message:'The booking request did not finish. Please try again or email ryan@ellicottvillerental.com.'});
    } finally {
      clearTimeout(timeout); submitting.current=false; setLoading(false);
    }
  }
  const update=e=>setForm({...form,[e.target.name]:e.target.value});
  const updateDates=dates=>setForm(current=>({...current, checkIn: dates.checkIn, checkOut: dates.checkOut}));
  const money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);
  const date=value=>new Date(`${value}T12:00:00`).toLocaleDateString('en-US',{weekday:'short',month:'long',day:'numeric',year:'numeric'});
  return <><SiteNav links={[{href:'/', label:'Home'}, {href:'/blog', label:'Guides'}, {href:'/login', label:'Login'}]} />
    <main className="booking section" style={{minHeight:'100vh', paddingTop:130}}>
      <div className="panel">
        <div className="booking-intro"><div className="eyebrow">{review?'Review your stay':'Book direct'}</div><h2>{review?'Your getaway at The Maples.':'Check dates, get a quote, and reserve securely.'}</h2><p className="lead" style={{color:'#d7d0c3'}}>{review?'Check your reservation details below. When you’re ready, continue to secure payment.':'Choose your dates and guests, review your stay and contact details, then pay securely to book your getaway.'}</p>
          <BookingMontage />
        </div>
        {review ? <section className="card booking-review" aria-labelledby="review-heading">
          <div className="eyebrow">Step 2 of 3 · Review</div>
          <h1 id="review-heading" ref={reviewHeading} tabIndex={-1}>Review your booking</h1>
          <p>The Maples · Ellicottville, New York</p>
          <dl className="review-details">
            <div><dt>Check-in</dt><dd>{date(review.form.checkIn)}</dd></div>
            <div><dt>Check-out</dt><dd>{date(review.form.checkOut)}</dd></div>
            <div><dt>Length of stay</dt><dd>{review.quote.nights} {review.quote.nights===1?'night':'nights'}</dd></div>
            <div><dt>Guests</dt><dd>{review.form.guests}</dd></div>
          </dl>
          <h2>Your contact details</h2>
          <dl className="review-details">
            <div><dt>Name</dt><dd>{review.form.name}</dd></div>
            <div><dt>Email</dt><dd>{review.form.email}</dd></div>
            <div><dt>Phone</dt><dd>{review.form.phone || 'Not provided'}</dd></div>
            {review.form.message && <div><dt>Message</dt><dd>{review.form.message}</dd></div>}
          </dl>
          <div className="price-preview" aria-live="polite">
            <div><span>Rental fee · {review.quote.nights} nights</span><b>{money(review.quote.subtotal)}</b></div>
            <div><span>Cleaning fee</span><b>{money(review.quote.cleaning)}</b></div>
            <div><span>Tax</span><b>{money(review.quote.taxes)}</b></div>
            <div className="price-total"><span>Total (USD)</span><b>{money(review.quote.total)}</b></div>
              {review.quote.balance > 0 && <>
                <div><span>25% deposit today</span><b>{money(review.quote.payNow)}</b></div>
                <div><span>Balance due {date(review.quote.balanceDue)}</span><b>{money(review.quote.balance)}</b></div>
              </>}
          </div>
          <StayDetails />
          <p>You’ll enter your payment details securely on Stripe. Your booking is not paid yet.</p>
          {result && <div className="quote" role="status">{result.message}</div>}
          <label className="reminder-choice">
            <input type="checkbox" checked={remind} onChange={event=>setRemind(event.target.checked)} />
            <span>Email me one reminder if I leave Stripe checkout without paying. My dates won't be held.</span>
          </label>
          <div className="review-actions">
            <button type="button" className="btn alt" disabled={loading} onClick={()=>{setReview(null);setRemind(false);setResult(null);requestAnimationFrame(()=>formHeading.current?.scrollIntoView({block:"start"}));}}>Edit booking</button>
            <button type="button" className="btn" disabled={loading || result?.paymentPending} onClick={pay}>{loading?'Opening secure payment…':`Pay now · ${money(review.quote.payNow)}`}</button>
          </div>
        </section> : <form className="card booking-form book-now-card" onSubmit={submit}>
          <div ref={formHeading} className="book-card-head"><span>Step 1 of 3 &middot; Dates and guests</span><h1 style={{fontFamily:"Georgia,serif",fontSize:38,margin:"0 0 10px"}}>Book your stay at The Maples</h1><p>Choose dates to see the total and what you pay today.</p></div>
          {availability.error && <p role="alert">{availability.error}</p>}
          <BookingDateFields checkIn={form.checkIn} checkOut={form.checkOut} blocked={availability.blocked} onChange={updateDates} />
          <div className="price-preview" aria-live="polite">
            <div className="price-preview-head"><b>{quoteLoading?'Calculating your stay':'Your stay total'}</b><span>{form.checkIn && form.checkOut ? `${form.checkIn} → ${form.checkOut}` : 'Select dates to see pricing'}</span></div>
            {quote && !quote.ok ? <p role="alert">{quote.message}</p> : quote?.quote ? <>
              <div><span>Rental fee</span><b>${quote.quote.subtotal.toLocaleString()}</b></div>
              <div><span>Cleaning fee</span><b>${quote.quote.cleaning.toLocaleString()}</b></div>
              <div><span>Tax</span><b>${quote.quote.taxes.toLocaleString()}</b></div>
              <div className="price-total"><span>Total</span><b>${quote.quote.total.toLocaleString()}</b></div>
              {quote.quote.balance > 0 && <>
                <div><span>25% deposit today</span><b>{money(quote.quote.payNow)}</b></div>
                <div><span>Balance due {date(quote.quote.balanceDue)}</span><b>{money(quote.quote.balance)}</b></div>
              </>}
              <small>{quote.quote.nights} nights · Average ${quote.quote.nightly.toLocaleString()} / night{quote.ok ? '' : ` · ${quote.message}`}</small>
            </> : <p>Pick an open check-in and check-out date to see rental fee, cleaning, tax, and total.</p>}
          </div>
          <div><label htmlFor="guests">Guests</label><select id="guests" name="guests" value={form.guests} onChange={update}>{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1} {i?'guests':'guest'}</option>)}</select></div>
          <div className="row">
            <div><label htmlFor="guest-name">Name</label><input id="guest-name" autoComplete="name" required name="name" value={form.name} onChange={update}/></div>
            <div><label htmlFor="guest-email">Email</label><input id="guest-email" autoComplete="email" autoCapitalize="none" required name="email" type="email" value={form.email} onChange={update}/></div>
          </div>
          <div><label htmlFor="guest-phone">Phone (optional)</label><input id="guest-phone" type="tel" autoComplete="tel" name="phone" value={form.phone} onChange={update}/></div>
          <div><label htmlFor="guest-message">Message (optional)</label><textarea id="guest-message" name="message" rows="2" value={form.message} onChange={update} placeholder="Questions or requests?"/></div>
          <div><details><summary>Payment, cancellation and house rules</summary><StayDetails /></details></div>
          <button className="btn book-now-btn" onClick={()=>trackBookingClick('review_booking_click')} disabled={loading || quoteLoading || !form.checkIn || !form.checkOut || !quote?.ok}>{loading?'Checking...':'Review booking'}</button>
          {result && <div className="quote"><b>{result.ok?'Ready':'Notice'}</b><br/>{result.message}{result.quote && <><br/>Quote: ${result.quote.total.toLocaleString()} for {result.quote.nights} nights.</>}</div>}
        </form>}
      </div>
    </main></>;
}
