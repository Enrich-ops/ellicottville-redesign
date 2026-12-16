import Link from 'next/link';
import { getPostImage, posts } from '../../lib/posts';
import SiteNav from '../components/SiteNav';

export const metadata = {
  alternates: { canonical: '/blog' },
  title: 'Ellicottville Vacation Rental Guides | The Maples Blog',
  description: 'Local Ellicottville guides for vacation rentals, skiing, restaurants, Holiday Valley, HoliMont, family trips, fall foliage, and group getaways.'
};

export default function BlogIndex(){
  return <>
    <SiteNav links={[{href:'/', label:'Home'}, {href:'/blog', label:'Guides'}, {href:'/booking', label:'Book direct', button:true}]} />
    <main className="blog-index">
      <section className="blog-hero">
        <div className="eyebrow">Ellicottville travel guides</div>
        <h1>Plan Your Trip While At The Maples.</h1>
        <p className="lead">Guides for skiing, restaurants, family trips, fall weekends, Holiday Valley, HoliMont, and group stays at The Maples.</p>
      </section>
      <section className="post-grid">
        {posts.map(post => <Link className="post-card" href={`/blog/${post.slug}`} key={post.slug}>
          <img loading="lazy" src={getPostImage(post.slug)} alt="" />
          <span>{post.category}</span>
          <h2>{post.title}</h2>
          <p>{post.description}</p>
          <b>Read guide →</b>
        </Link>)}
      </section>
    </main>
  </>;
}
