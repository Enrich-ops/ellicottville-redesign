export default function StayDetails() {
  return <div id="stay-details" style={{lineHeight:1.6, margin:'24px 0',overflowWrap:'anywhere'}}>
    <h3>Direct booking policies</h3>
    <p><strong>Arrival and departure</strong> &middot; Check in from 3 PM and check out by 11 AM Eastern. Contact Ryan for entry instructions.</p>
    <p><strong>Payment</strong> &middot; Reserve with 25% down. Stripe emails a link to pay the remaining 75% on the due date, 14 days before arrival. Bookings made 14 days or less before arrival require full payment at checkout.</p>
    <p><strong>Cancellations</strong> &middot; Cancel at least 5 days before check-in for a full refund. No refund for cancellations less than 5 days before check-in. Contact Ryan with your booking reference to cancel.</p>
    <p><strong>House rules</strong> &middot; Minimum booking age 21. Maximum 12 guests. Pets welcome. No smoking or events. Quiet hours are 10 PM to 7 AM.</p>
    <a style={{textDecoration:'underline'}} href="mailto:ryan@ellicottvillerental.com">ryan@ellicottvillerental.com</a> or <a style={{textDecoration:'underline'}} href="tel:+17165603781">(716) 560-3781</a>
  </div>;
}
