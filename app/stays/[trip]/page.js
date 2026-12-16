import StayDetails from '../../components/StayDetails';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteNav from '../../components/SiteNav';
import { stays } from '../../../lib/stays';
import styles from './stay.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => stays.map(({slug}) => ({trip:slug}));

async function getStay(params) {
  const {trip} = await params;
  return stays.find(item => item.slug === trip) || notFound();
}

export async function generateMetadata({params}) {
  const {title, description, slug, image} = await getStay(params);
  const url = '/stays/' + slug;
  return {title, description, alternates:{canonical:url}, openGraph:{title,description,url,images:[image]}};
}

export default async function Stay({params}) {
  const stay = await getStay(params);
  return <>
    <SiteNav links={[{href:'/',label:'The home'},{href:'/#gallery',label:'Photos'},{href:'/booking',label:'Check dates',button:true}]} />
    <main className={styles.page}>
      <header className={styles.hero}>
        <div>
          <div className="eyebrow">The Maples &middot; Ellicottville, NY</div>
          <h1>{stay.heading}</h1>
          <p>{stay.intro}</p>
          <Link className="btn" href="/booking">Check dates and rates</Link>
        </div>
        <div className={styles.picture}><Image fill priority sizes="(max-width: 800px) 90vw, 46vw" style={{objectFit:'cover'}} src={stay.image} alt={stay.alt}/></div>
      </header>
      <nav className={styles.links} aria-label="Explore the house">
        <Link href="/#gallery">Tour all 28 photos</Link>
        <Link href="/#floor-plans">Explore both floor plans</Link>
        <Link href={'/blog/' + stay.guide}>{stay.guideLabel}</Link>
      </nav>
      <div className={styles.notes}>
        {stay.sections.map(([title,body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      </div>
      <StayDetails />
      <Link className="btn" href="/booking">See your stay total</Link>
    </main>
  </>;
}
