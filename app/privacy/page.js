export const metadata={title:'Privacy and analytics | The Maples',alternates:{canonical:'/privacy'}};
export default function Privacy(){
  return <main className="section" style={{maxWidth:820,margin:'auto'}}>
    <a href="/" style={{textDecoration:'underline'}}>Back to The Maples</a>
    <h1>Privacy and analytics</h1>
    <p>We use Google Analytics and Vercel Web Analytics to understand which public pages guests visit, how they find the house and whether they complete a booking. Analytics is optional. You can check availability and book with it turned off.</p>
    <h2>Your choices</h2>
    <p>In the United States, Google Analytics uses first-party cookies by default to recognize a browser across visits. We request a 30-day cookie lifetime. Outside the United States, or when location is unknown, the default is measurement without analytics cookies. We keep advertising personalization and Google signals off.</p>
    <p>Open Analytics preferences below to change your choice on this browser. Without cookies still sends visit information to Google and Vercel. Turn analytics off stops both tools. We store your preference in this browser and honor Global Privacy Control and Do Not Track signals.</p>
    <h2>Information we collect</h2>
    <p>Measurement can include the page path, referring site, campaign information, browser and device information, and approximate region. For purchases Google may receive an order identifier and amount. Vercel counts page views without analytics cookies. See <a style={{textDecoration:'underline'}} href="https://policies.google.com/technologies/partner-sites">how Google uses data</a> and <a style={{textDecoration:'underline'}} href="https://vercel.com/docs/analytics/privacy-policy">how Vercel measures traffic</a>.</p>
    <p>To manage reservations and send booking messages, we process your contact details, dates, guest count and payment status. Stripe processes payments. Booking records may include a broad referral source when available. Please contact <a href="mailto:ryan@ellicottvillerental.com">ryan@ellicottvillerental.com</a> with privacy questions.</p>
  </main>;
}
