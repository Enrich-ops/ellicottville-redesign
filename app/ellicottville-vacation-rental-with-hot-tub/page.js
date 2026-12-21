import Image from 'next/image';
import Link from 'next/link';
import SiteNav from '../components/SiteNav';
export const metadata={
  title:'Ellicottville Vacation Rental with a Private Hot Tub',
  description:'Book The Maples in Ellicottville, NY. Enjoy a private year-round outdoor hot tub, five bedrooms and eight acres near Holiday Valley for up to 12 guests.',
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
      <h2>Comparing Ellicottville cabins with hot tubs?</h2>
      <p className="lead">The Maples is a whole-house rental about a five-minute drive from the village. If you’re choosing between a few small cabins and one place for everyone, you can share meals here and split up for the evening. Start a bubble hockey tournament in one room while others settle in by the fire.</p>
      <h3>Will we share the hot tub with other guests?</h3>
      <p className="lead">No. The outdoor hot tub is reserved for your group and included in your stay. It’s available year-round, including ski season. Pack a swimsuit, a robe and shoes for the walk back inside.</p>
      <h3>How does the house work for a group of 12?</h3>
      <p className="lead">The house has five bedrooms, two full bathrooms on the first floor and a third full bathroom upstairs. If everyone wants to get ready for dinner after a soak, you can split up between floors. Take a look at the <Link style={{textDecoration:'underline'}} href="/#gallery">bedroom photos</Link> and <Link style={{textDecoration:'underline'}} href="/stays/large-groups">group lodging details</Link> before assigning rooms.</p>
      <h3>What if we arrive at different times?</h3>
      <p className="lead">Check-in starts at 3 pm. If part of the group is coming in late, plan a meal at the house and save the village for the next day. Quiet hours run from 10 pm to 7 am, so plan your evening soak with that in mind. Checkout is at 11 am.</p>
      <Link className="btn alt" href="/#gallery">Tour the house</Link>{' '}<Link className="btn" href="/booking">See your stay total</Link>
    </main></>;
}
