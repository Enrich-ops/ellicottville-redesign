import { redirect } from 'next/navigation';
import { getPost } from '../../../lib/posts';

export function generateStaticParams(){ return []; }

export default async function OldPostRedirect({ params }){
  const { slug } = await params;
  const post = getPost(slug);
  redirect(post ? `/blog/${slug}` : '/blog');
}
