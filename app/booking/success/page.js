import Link from 'next/link';
import SiteNav from '../../components/SiteNav';

export const metadata = { robots: { index: false }, alternates: { canonical: null }, title: 'Booking Payment Received | The Maples' };

export default function BookingSuccessPage() {
  return <><SiteNav links={[{href:'/',label:'Home'},{href:'/blog',label:'Guides'},{href:'/booking',label:'Book Another Stay',button:true}]} />
    <main className="login-wrap">
      <section className="login-card success-card">
        <div className="eyebrow">Payment received</div>
        <h1>Your stay request is paid.</h1>
        <p>Thank you for booking direct. We received your Stripe payment and saved your booking request. Ryan will follow up with confirmation details and any arrival instructions.</p>
        <div className="quote"><b>Next step</b><br/>Watch your email for a confirmation message from The Maples.</div>
        <Link className="btn book-now-btn" href="/">Back to the home</Link>
      </section>
    </main></>;
}
