import Image from 'next/image';
import Link from 'next/link';
import SiteNav from '../components/SiteNav';
export const metadata={
  title:'Private Hot Tub at The Maples | Ellicottville, NY',
  description:'See the outdoor hot tub, pond and gathering spaces at The Maples, a five-bedroom Ellicottville vacation home near Holiday Valley for up to 12 guests.',
  alternates:{canonical:'/ellicottville-vacation-rental-with-hot-tub'}
};
export default function HotTub(){
  return <><SiteNav links={[{href:'/',label:'The home'},{href:'/booking',label:'Check dates',button:true}]} />
    <main className="section" style={{maxWidth:1150,margin:'auto',paddingTop:135}}>
      <div className="eyebrow">The Maples · Ellicottville, NY</div>
      <h1 style={{fontFamily:'Georgia',fontSize:'clamp(36px,6vw,72px)',lineHeight:1.04}}>An Ellicottville vacation rental with a private hot tub</h1>
      <p className="lead">Leave your ski boots inside and step out for a soak. The outdoor hot tub is part of your group’s stay on eight private acres, with a pond and a heated gazebo.</p>
      <Link className="btn" href="/booking">Check dates and rates</Link>
      <div style={{position:'relative',height:'clamp(280px,48vw,570px)',margin:'32px 0'}}><Image priority fill sizes="(max-width:1100px) 90vw, 1050px" style={{objectFit:'cover',borderRadius:24}} src="/photos/tour/hot-tub.jpg" alt="Outdoor hot tub at The Maples" /></div>
      <h2>After a day on the slopes</h2>
      <p className="lead">Some of your group may want another run while others are ready for dinner. With two living rooms and a fireplace, there’s space for a quiet evening while the rest of the group cooks. The table seats 16, so all 12 guests can eat together.</p>
      <p className="lead">Planning a winter trip? Compare <Link style={{textDecoration:'underline'}} href="/blog/holiday-valley">Holiday Valley lessons and activities</Link> with <Link style={{textDecoration:'underline'}} href="/blog/holimont-ski-lodge">weekday skiing at HoliMont</Link>.</p>
      <h2>Room for a weekend together</h2>
      <p className="lead">The five bedrooms and three full bathrooms make it easy to divide up space between families. Bring a swimsuit even in winter. In warmer months, leave time to watch the sunset over the pond.</p>
      <Link className="btn alt" href="/#gallery">Tour the house</Link>{' '}<Link className="btn" href="/booking">See your stay total</Link>
    </main></>;
}
