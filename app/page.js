import StayDetails from './components/StayDetails';
import { stays } from '../lib/stays';
import Image from 'next/image';
import Link from 'next/link';
import PhotoTour from './components/PhotoTour';
import InteractiveFloorPlans from './components/InteractiveFloorPlans';
import SiteNav from './components/SiteNav';

const title = 'Ellicottville Rental with Hot Tub | 5 Bedrooms, Sleeps 12';
const description = 'Stay on 8 private acres near Holiday Valley in Ellicottville, NY. The Maples sleeps 12 with 5 bedrooms, 3 full baths, a pond and a hot tub. Check dates and rates.';
export const metadata = {
  title, description, alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', images: ['/photos/photo-08.jpg'] }
};

export default function Home() {
  return <>
    <Nav />
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        '@context':'https://schema.org','@type':'VacationRental',name:'The Maples',
        url:'https://ellicottvillerental.com/',identifier:'the-maples-ellicottville',
        image:['https://ellicottvillerental.com/photos/photo-08.jpg','https://ellicottvillerental.com/photos/tour/hot-tub.jpg'],
        address:{'@type':'PostalAddress',addressLocality:'Ellicottville',addressRegion:'NY',addressCountry:'US'},
        containsPlace:{'@type':'Accommodation',numberOfBedrooms:5,numberOfBathroomsTotal:3,
          occupancy:{'@type':'QuantitativeValue',maxValue:12,value:12},
          amenityFeature:[{'@type':'LocationFeatureSpecification',name:'Hot tub',value:true}]}
      })}} />
      <section className="hero">
        <div className="hero-slides" aria-hidden="true">
          <Image fill sizes="100vw" priority src="/photos/photo-08.jpg" alt="" />
          <Image fill sizes="100vw" src="/photos/tour/living-room.jpg" alt="" />
          <Image fill sizes="100vw" src="/photos/tour/dining.jpg" alt="" />
          <Image fill sizes="100vw" src="/photos/photo-02.jpg" alt="" />
          <Image fill sizes="100vw" src="/photos/photo-04.jpg" alt="" />
        </div>
        <div className="hero-inner">
          <div className="eyebrow">Ellicottville, New York · private 8-acre retreat</div>
          <h1>An Ellicottville vacation rental for up to 12 guests</h1>
          <p>Ski Holiday Valley or HoliMont, then come home to The Maples. Soak in the hot tub, gather by the fireplace or watch the sunset over the pond.</p>
          <p><Link className="btn" href="/booking">Check availability</Link> <a className="btn alt" href="#gallery">Explore 28 photos</a></p>
          <div className="quick">
            <div><strong>12</strong> guests</div><div><strong>5</strong> bedrooms</div><div><strong>3</strong> full baths</div><div><strong>8</strong> acres</div>
          </div>
        </div>
      </section>

      <section id="gallery" className="section">
        <div className="eyebrow">Photo tour</div>
        <h2>Inside and around The Maples</h2>
        <PhotoTour />
        <p><Link className="btn" href="/booking">Check dates and rates</Link></p>
      </section>

      <section id="home" className="section split">
        <div>
          <div className="eyebrow">The grounds</div>
          <h2>Eight private acres near the village</h2>
          <p className="lead">If you’re comparing cabins in Ellicottville, NY, The Maples offers the quiet of a cabin stay in a five-bedroom house. You’ll have the pond, open lawns and <Link style={{textDecoration:'underline'}} href="/ellicottville-vacation-rental-with-hot-tub">private outdoor hot tub</Link> to yourselves. Village restaurants are about five minutes away by car.</p>
          <div className="amenities">
            <div className="amenity"><b>Four-season hot tub</b>Sunset soaks, snowy afternoons, and relaxed nights under the stars.</div>
            <div className="amenity"><b>Gathering spaces</b>Two spacious living rooms, streaming TVs, fireplace, and a dining table for 16.</div>
            <div className="amenity"><b>Fully stocked kitchen</b>Griddle, Keurig, blender, food processor, dishwasher, and room to cook for a crowd.</div>
          </div>
        </div>
        <div className="photo-card"><img src="/photos/photo-06.jpg" alt="Drone view of The Maples property, pond, lawn, and hills" /></div>
      </section>

      <section className="section split">
        <div className="photo-card"><img src="/photos/photo-07.jpg" alt="Large dining room and kitchen for group meals" /></div>
        <div>
          <div className="eyebrow">Sleep up to 12</div>
          <h2>Five bedrooms and a table for 16</h2>
          <p className="lead">Two families can share the house and still have room to spread out. Put breakfast on the griddle while the early risers get ready to ski, then meet back at one table for dinner. Use the floor plans below to pick bedrooms and see how the three full bathrooms are laid out.</p>
          <p><Link className="btn" href="/booking">Start booking</Link></p>
        </div>
      </section>

      <InteractiveFloorPlans />
      <section className="section" id="reviews">
        <div className="eyebrow">Guest reviews</div>
        <h2>What guests say about The Maples</h2>
        <p className="lead">“I strongly recommend this place as a quick little getaway!” — Tony</p>
        <p>4.83 out of 5 from 110 Airbnb reviews as of December 2026. <a style={{textDecoration:'underline'}} href="https://www.airbnb.com/rooms/27704122">Read guest reviews on Airbnb</a></p>
        <h2 id="location" style={{marginTop:48}}>Before you book</h2>
        <details><summary>House rules, check-in and cancellations</summary><StayDetails /></details>
        <details open><summary>Where is The Maples?</summary><p>We’re in Ellicottville, New York, about a five-minute drive from the village. Plan to drive to Holiday Valley or HoliMont.</p></details>
        <details><summary>How many people can stay?</summary><p>Direct bookings accommodate up to 12 guests across five bedrooms, with three full bathrooms and a dining table for 16.</p></details>
        <details><summary>Is the hot tub available in winter?</summary><p>Yes. The outdoor hot tub is available year-round. <Link style={{textDecoration:'underline'}} href="/ellicottville-vacation-rental-with-hot-tub">See the hot tub and outdoor space</Link>.</p></details>
        <details><summary>What does the total include?</summary><p>Choose your dates to see the rental fee, cleaning fee and tax before you pay. <Link href="/booking" style={{textDecoration:'underline'}}>Check availability and pricing</Link>.</p></details>
      </section>
      <section className="section">
        <h2>Plan your stay at The Maples</h2>
        <div style={{display:'flex',gap:'12px 28px',flexWrap:'wrap',marginBottom:24}}>
          {stays.map(stay => <Link key={stay.slug} style={{textDecoration:'underline',fontSize:20}} href={'/stays/' + stay.slug}>{stay.label}</Link>)}
        </div>
        <p className="lead">Start with our <Link style={{textDecoration:'underline'}} href="/blog/holiday-valley">guide to Holiday Valley</Link>, plan a <Link style={{textDecoration:'underline'}} href="/blog/ellicottville-ski-weekend-itinerary">three-day ski weekend</Link> or find <Link style={{textDecoration:'underline'}} href="/blog/family-things-to-do-ellicottville-with-kids">things to do with kids in Ellicottville</Link>.</p>
        <Link className="btn" href="/booking">Check dates and rates</Link>
      </section>
    </main>
    <Footer />
  </>;
}

function Nav(){return <SiteNav links={[{href:'/#home', label:'The home'}, {href:'/#gallery', label:'Photos'}, {href:'/blog', label:'Guides'}, {href:'/login', label:'Login'}, {href:'/booking', label:'Book Now', button:true}]} />}
function Footer(){return <footer id="contact" className="footer"><div><b>The Maples</b><br/>Ellicottville Vacation Rental</div><div><a href="mailto:ryan@ellicottvillerental.com">ryan@ellicottvillerental.com</a> <span>or call</span> <a href="tel:+17165603781">(716) 560-3781</a></div></footer>}
