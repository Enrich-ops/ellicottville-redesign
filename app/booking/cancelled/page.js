import Link from 'next/link';
import SiteNav from '../../components/SiteNav';

export const metadata = { robots: { index: false }, alternates: { canonical: null }, title: 'Booking Payment Cancelled | The Maples' };

export default function BookingCancelledPage() {
  return <><SiteNav links={[{href:'/',label:'Home'},{href:'/blog',label:'Guides'},{href:'/booking',label:'Book Now',button:true}]} />
    <main className="login-wrap">
      <section className="login-card success-card">
        <div className="eyebrow">Checkout cancelled</div>
        <h1>No payment was taken.</h1>
        <p>Your Stripe checkout was cancelled. You can go back to the booking page and try again, or contact Ryan directly for help with your reservation.</p>
        <div className="quote"><b>Need help?</b><br/><a href="mailto:ryan@ellicottvillerental.com">ryan@ellicottvillerental.com</a> or <a href="tel:+17165603781">(716) 560-3781</a></div>
        <Link className="btn book-now-btn" href="/booking">Return to booking</Link>
      </section>
    </main></>;
}
