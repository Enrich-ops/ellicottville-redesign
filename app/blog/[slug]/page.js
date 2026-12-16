import { stays } from '../../../lib/stays';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, getPostImage, getRelatedPosts, posts } from '../../../lib/posts';
import SiteNav from '../../components/SiteNav';

export function generateStaticParams(){ return posts.map(post => ({ slug: post.slug })); }

export async function generateMetadata({ params }){
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} | The Maples`,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: `https://ellicottvillerental.com/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      url: `/blog/${post.slug}`,
      images: [getPostImage(post.slug)]
    }
  };
}

export default async function BlogPost({ params }){
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const related = getRelatedPosts(post.slug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    image: new URL(getPostImage(post.slug),'https://ellicottvillerental.com').href,
    description: post.description,
    author: { '@type': 'Organization', name: 'The Maples Ellicottville Rental' },
    publisher: { '@type': 'Organization', name: 'Ellicottville Rental' },
    mainEntityOfPage: `https://ellicottvillerental.com/blog/${post.slug}`
  };
  return <>
    <SiteNav links={[{href:'/', label:'Home'}, {href:'/blog', label:'Guides'}, {href:'/booking', label:'Book direct', button:true}]} />
    <main className="article-wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="article">
        <Link className="back-link" href="/blog">← All Ellicottville guides</Link>
        <div className="eyebrow">{post.category}</div>
        <h1>{post.title}</h1>
        <img className="article-hero-img" src={getPostImage(post.slug)} alt={post.title} />
        <p className="article-intro">{post.intro}</p>
        <div className="article-cta"><b>Need a private Ellicottville rental?</b><span>The Maples sleeps up to 12 guests near Holiday Valley, HoliMont, restaurants, and the village.</span><Link className="btn" href="/booking">Check availability</Link></div>
        {post.sections.map(section => <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.body?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {section.resource && <p><a style={{textDecoration:'underline'}} href={section.resource[1]}>{section.resource[0]}</a></p>}
          {section.bullets && <ul>{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
        </section>)}
        <section>
          <h2>Stay at The Maples</h2>
          {stays.filter(stay => stay.guide === post.slug).map(stay => <Link key={stay.slug} href={'/stays/' + stay.slug} style={{textDecoration:'underline'}}>{stay.heading}</Link>)}
          <p>If you are searching for an Ellicottville vacation rental, The Maples gives your group privacy, space to gather, a hot tub, pond views, and quick access to the best things to do in town.</p>
          <p><Link className="btn" href="/booking">Book direct</Link></p>
        </section>
      </article>
      {related.length > 0 && <aside className="related-posts"><h2>Related guides</h2>{related.map(item => <Link href={`/blog/${item.slug}`} key={item.slug}>{item.title}</Link>)}</aside>}
    </main>
  </>;
}
