import { permanentRedirect, notFound } from 'next/navigation';
import { getPost } from '../../../lib/posts';

export function generateStaticParams(){ return []; }

export default async function OldPostRedirect({ params }){
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  permanentRedirect(`/blog/${slug}`);
}
