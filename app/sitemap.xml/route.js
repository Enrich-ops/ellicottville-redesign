import { stays } from '../../lib/stays';
import { posts } from '../../lib/posts';

export async function GET(){
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://ellicottvillerental.com';
  const staticUrls = ['', '/booking', '/blog', '/ellicottville-vacation-rental-with-hot-tub'];
  const urls = [...staticUrls, ...stays.map(stay => "/stays/" + stay.slug), ...posts.map(post => `/blog/${post.slug}`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(path => `  <url><loc>${base}${path}</loc><changefreq>${path.startsWith('/blog') ? 'monthly' : 'weekly'}</changefreq><priority>${path === '' ? '1.0' : path === '/blog' ? '0.9' : '0.8'}</priority></url>`).join('\n')}\n</urlset>`;
  return new Response(body, { headers: { 'content-type': 'application/xml' } });
}
