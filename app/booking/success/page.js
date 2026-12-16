import Stripe from 'stripe';
import { Purchase } from '../../components/Analytics';
import Link from 'next/link';
import SiteNav from '../../components/SiteNav';

export const metadata = { robots: { index: false }, alternates: { canonical: null }, title: 'Booking Payment Received | The Maples' };

export default async function BookingSuccessPage({searchParams}) {
  const id=(await searchParams).session_id;
  let paid=null, balance=null;
  if(typeof id==='string' && /^cs_live_[a-zA-Z0-9]{10,200}$/.test(id) && process.env.STRIPE_SECRET_KEY){
    try {
      const session=await new Stripe(process.env.STRIPE_SECRET_KEY,{timeout:5000,maxNetworkRetries:1}).checkout.sessions.retrieve(id);
      if(session.livemode && session.payment_status==='paid' && session.metadata?.inquiryId && session.metadata.checkIn && session.metadata.checkOut && session.currency==='usd'){
        if (session.metadata.plan==='deposit-v1') balance = {amount:(Number(session.metadata.balanceCents)/100).toFixed(2),due:session.metadata.balanceDue};
        paid={transaction:session.metadata.inquiryId,value:session.amount_total/100};
      }
    } catch { console.warn('Unable to verify checkout return'); }
  }
  if(!paid) return <main className="login-wrap"><section className="login-card"><h1>Check your payment status</h1><p>We couldn’t confirm payment on this page. Please contact <a href="mailto:ryan@ellicottvillerental.com">Ryan</a> before trying again.</p><Link href="/">Return home</Link></section></main>;
  return <><Purchase {...paid}/><SiteNav links={[{href:'/',label:'Home'},{href:'/blog',label:'Guides'},{href:'/booking',label:'Book Another Stay',button:true}]} />
    <main className="login-wrap">
      <section className="login-card success-card">
        <div className="eyebrow">Payment received</div>
        <h1>{balance ? 'Your 25% deposit is paid.' : 'Your stay is paid in full.'}</h1>
        {balance && <p>Stripe will email you a payment link for the remaining ${balance.amount} on {balance.due}. Please pay that day.</p>}
        <p>Thank you for booking direct. We received your Stripe payment and saved your booking request. Ryan will follow up with confirmation details and any arrival instructions.</p>
        <div className="quote"><b>Next step</b><br/>Watch your email for a confirmation message from The Maples.</div>
        <Link className="btn book-now-btn" href="/">Back to the home</Link>
      </section>
    </main></>;
}
