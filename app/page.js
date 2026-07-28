import Link from 'next/link';
import PhotoTour from './components/PhotoTour';
import InteractiveFloorPlans from './components/InteractiveFloorPlans';
import SiteNav from './components/SiteNav';

export default function Home() {
  return <>
    <Nav />
    <main>
      <section className="hero">
        <div className="hero-slides" aria-hidden="true">
          <img src="/photos/photo-08.jpg" alt="" />
          <img src="/photos/photo-06.jpg" alt="" />
          <img src="/photos/photo-03.jpg" alt="" />
          <img src="/photos/photo-02.jpg" alt="" />
          <img src="/photos/photo-04.jpg" alt="" />
        </div>
        <div className="hero-inner">
          <div className="eyebrow">Ellicottville, New York · private 8-acre retreat</div>
          <h1>The group getaway that feels like your own private resort.</h1>
          <p>Welcome to The Maples — a spacious five-bedroom Ellicottville home with a pond, four-season hot tub, heated gazebo, fireplace, and room for up to 12 guests.</p>
          <p><Link className="btn" href="/booking">Check availability</Link> <a className="btn alt" href="#gallery">View photos</a></p>
          <div className="quick">
            <div><strong>12</strong> guests</div><div><strong>5</strong> bedrooms</div><div><strong>3</strong> full baths</div><div><strong>8</strong> acres</div>
          </div>
        </div>
      </section>

      <section id="home" className="section split">
        <div>
          <div className="eyebrow">Made for memories</div>
          <h2>Close to town. Quiet enough to disappear.</h2>
          <p className="lead">Two minutes from the village center, ski resorts, golf, restaurants, and shops — yet tucked into open grass, wooded hills, water views, and enough outdoor space for everyone to spread out.</p>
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
          <h2>Big enough for everyone. Warm enough to feel like home.</h2>
          <p className="lead">With 5 bedrooms and 2 large family rooms, The Maples is built for family getaways, ski weekends, friend trips, and milestone celebrations — comfortably hosting up to 12 guests.</p>
          <p><Link className="btn" href="/booking">Start booking</Link></p>
        </div>
      </section>

      <section id="gallery" className="section">
        <div className="eyebrow">Photo tour</div>
        <h2>Click through the full photo tour.</h2>
        <PhotoTour />
      </section>

      <InteractiveFloorPlans />
    </main>
    <Footer />
  </>;
}

function Nav(){return <SiteNav links={[{href:'/#home', label:'The home'}, {href:'/#gallery', label:'Photos'}, {href:'/blog', label:'Guides'}, {href:'/login', label:'Login'}, {href:'/booking', label:'Book Now', button:true}]} />}
function Footer(){return <footer className="footer"><div><b>The Maples</b><br/>Ellicottville Vacation Rental</div><div><a href="mailto:ryan@ellicottvillerental.com">ryan@ellicottvillerental.com</a> <span>or call</span> <a href="tel:+17165603781">(716) 560-3781</a></div></footer>}
