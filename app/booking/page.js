'use client';
import { useEffect, useRef, useState } from 'react';
import { trackStay } from '../components/Analytics';
import BookingDateFields from '../components/BookingDateFields';
import StayDetails from '../components/StayDetails';
import BookingMontage from '../components/BookingMontage';
import SiteNav from '../components/SiteNav';

export default function BookingPage(){
  const [form,setForm]=useState({checkIn:'',checkOut:'',guests:8,name:'',email:'',phone:'',message:''});
  const [availability,setAvailability]=useState({blocked:[], feedsConfigured:false});
  const [quote,setQuote]=useState(null); const [quoteLoading,setQuoteLoading]=useState(false);
  const [result,setResult]=useState(null); const [loading,setLoading]=useState(false);
  const [review,setReview]=useState(null);
  const reviewHeading=useRef(null);
  const submitting=useRef(false);
  useEffect(()=>{if(review) reviewHeading.current?.focus();},[review]);
  useEffect(()=>{fetch('/api/availability').then(r=>r.json()).then(setAvailability).catch(()=>{});},[]);
  useEffect(()=>{
    if(!form.checkIn || !form.checkOut){ setQuote(null); return; }
    let cancelled=false; setQuoteLoading(true);
    fetch('/api/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(form)})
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
      const res=await fetch('/api/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(form)});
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
      const res=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...review.form,expectedTotal:review.quote.total,expectedPayNow:review.quote.payNow}), signal: controller.signal});
      const data=await res.json(); setResult(data);
      if(data.priceChanged && data.quote) setReview(current=>({...current,quote:data.quote}));
      if(res.ok && data.ok && data.url) { trackStay('payment_redirect',review.quote.total); window.location.href=data.url; }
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
        <div><div className="eyebrow">{review?'Review your stay':'Book direct'}</div><h2>{review?'Your getaway at The Maples.':'Check dates, get a quote, and reserve securely.'}</h2><p className="lead" style={{color:'#d7d0c3'}}>{review?'Check your reservation details below. When you’re ready, continue to secure payment.':'Choose your dates and guests, review your stay and contact details, then pay securely to book your getaway.'}</p>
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
          <div className="price-preview">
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
          <div className="review-actions">
            <button type="button" className="btn alt" disabled={loading} onClick={()=>{setReview(null);setResult(null);}}>Edit booking</button>
            <button type="button" className="btn" disabled={loading || result?.paymentPending} onClick={pay}>{loading?'Opening secure payment…':`Pay now · ${money(review.quote.payNow)}`}</button>
          </div>
        </section> : <form className="card booking-form book-now-card" onSubmit={submit}>
          <div className="book-card-head"><span>Direct booking</span><h1 style={{fontFamily:"Georgia,serif",fontSize:38,margin:"0 0 10px"}}>Book your stay at The Maples</h1><p>Select open dates on the calendar, then finish the secure booking request here.</p></div>
          {availability.error && <p role="alert">{availability.error}</p>}
          <BookingDateFields checkIn={form.checkIn} checkOut={form.checkOut} blocked={availability.blocked} onChange={updateDates} />
          <div className="price-preview">
            <div className="price-preview-head"><b>{quoteLoading?'Calculating your stay':'Your stay total'}</b><span>{form.checkIn && form.checkOut ? `${form.checkIn} → ${form.checkOut}` : 'Select dates to see pricing'}</span></div>
            {quote?.quote ? <>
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
          <div><label>Guests</label><input required name="guests" type="number" min="1" max="12" value={form.guests} onChange={update}/></div>
          <div className="row"><div><label>Name</label><input required name="name" value={form.name} onChange={update}/></div><div><label>Email</label><input required name="email" type="email" value={form.email} onChange={update}/></div></div>
          <div><label>Phone</label><input name="phone" value={form.phone} onChange={update}/></div>
          <div><label>Message</label><textarea name="message" rows="4" value={form.message} onChange={update} placeholder="Tell us about your stay..."/></div>
          <StayDetails />
          <button className="btn book-now-btn" disabled={loading}>{loading?'Checking...':'Book Now'}</button>
          {result && <div className="quote"><b>{result.ok?'Ready':'Notice'}</b><br/>{result.message}{result.quote && <><br/>Quote: ${result.quote.total.toLocaleString()} for {result.quote.nights} nights.</>}</div>}
        </form>}
      </div>
    </main></>;
}
