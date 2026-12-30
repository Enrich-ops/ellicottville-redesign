export const publicPath=path=>/^\/(?:privacy|blog(?:\/[a-z0-9-]+)?|stays\/[a-z0-9-]+|booking(?:\/(?:cancelled|success))?|ellicottville-vacation-rental-with-hot-tub)?\/?$/.test(path);
const sources=['google','bing','duckduckgo','yahoo','instagram','facebook','houfy','airbnb','vrbo','ellicottvilleny','enchantedmountains','maples_qa'];
export function cleanSource(value){
  return [...sources,'campaign','other_referral','unknown'].includes(value)?value:'unknown';
}
export function sourceFor(href,ref){
  const source=new URL(href).searchParams.get('utm_source')?.toLowerCase();
  if(source) return sources.includes(source)?source:'campaign';
  if(!ref) return 'unknown';
  const host=new URL(ref).hostname;
  if(/(^|\.)(stripe|ellicottvillerental)\.com$/.test(host)) return 'unknown';
  return sources.find(s=>host===s+'.com'||host.endsWith('.'+s+'.com')||host===s+'.ca'||host.endsWith('.'+s+'.ca'))||'other_referral';
}
