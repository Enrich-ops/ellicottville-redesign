'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {inject,pageview} from '@vercel/analytics';
import {sourceFor,publicPath} from '../../lib/attribution.mjs';

const tag='G-L5B3DV6545';
const key='maples-analytics';
let current='',firstSource='',started=false;
const purchases=new Set();

function choice(){
  if(navigator.globalPrivacyControl || navigator.doNotTrack==='1') return 'no';
  try {return localStorage.getItem(key)??'regional';} catch {return 'limited';}
}
function enabled(){
  return location.hostname==='ellicottvillerental.com' && publicPath(location.pathname) && choice()!=='no';
}
function start(){
  if(started) return;
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  const mode=choice();
  const privacy={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  // Set both defaults before initializing. Explicit preferences never use the regional rule.
  if(mode==='regional'){
    window.gtag('consent','default',{...privacy,region:['US'],analytics_storage:'granted'});
  }
  window.gtag('consent','default',{...privacy,analytics_storage:mode==='yes'?'granted':'denied'});
  window.gtag('set','ads_data_redaction',true);
  window.gtag('js',new Date());
  started=true;
  const script=document.createElement('script');
  script.async=true;
  script.referrerPolicy='origin';
  script.src='https://www.googletagmanager.com/gtag/js?id='+tag;
  document.head.appendChild(script);
  try {
    inject({disableAutoTrack:true,beforeSend:event=>{
      if(!enabled()) return null;
      const url=new URL(event.url,location.origin);
      if(!publicPath(url.pathname)) return null;
      return {...event,url:url.origin+url.pathname};
    }});
  } catch {}
}
export function bookingSource(){
  try {return enabled() ? firstSource||sourceFor(location.href,document.referrer) : 'unknown';}
  catch {return 'unknown';}
}
function visit(){
  try {
    if(!enabled()){current='';return;}
    const path=location.pathname;
    if(current===path) return;
    const ref=current ? location.origin+current : document.referrer ? new URL(document.referrer).origin : '';
    const page=new URL(location.origin+path);
    if(!firstSource){
      firstSource=sourceFor(location.href,document.referrer);
      const params=new URLSearchParams(location.search);
      for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
        const value=params.get(k);
        if(value && /^[a-zA-Z0-9 _.-]{1,70}$/.test(value)) page.searchParams.set(k,value);
      }
    }
    start();
    current=path;
    try {pageview({route:path,path});} catch {}
    const fields={page_location:page.href,page_referrer:ref,page_title:document.title,
      ignore_referrer:ref==='https://checkout.stripe.com'};
    window.gtag('config',tag,{...fields,send_page_view:false,cookie_expires:2592000,cookie_update:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    window.gtag('event','page_view',{...fields,send_to:tag});
  } catch { /* Never block navigation. */ }
}
// Record each activation independently of validation, navigation and payment.
export function trackBookingClick(name){
  try {
    if(!enabled() || !['book_now_click','review_booking_click'].includes(name)) return;
    visit();
    window.gtag('event',name,{send_to:tag,page_location:location.origin+location.pathname});
  } catch { /* A blocked tag must never block a booking. */ }
}
export function trackStay(name,value,transaction,done){
  try {
    if(!enabled()){done?.();return;}
    visit();
    window.gtag('event',name,{send_to:tag,currency:'USD',value,...(transaction?{transaction_id:transaction}:{}),
      ...(done?{event_callback:done,event_timeout:650}:{}),
      items:[{item_id:'maples',item_name:'The Maples stay',price:value,quantity:1}]});
  } catch {done?.();}
}
export function leaveForPayment(url,value){
  return new Promise(resolve=>{
  let sent=false;
  const go=()=>{if(!sent){sent=true;window.location.assign(url);resolve();}};
  setTimeout(go,750);
  trackStay('payment_redirect',value,null,go);
  });
}
export function Purchase({transaction,value}){
  useEffect(()=>{
    if(!enabled() || purchases.has(transaction)) return;
    const marker='purchase-'+transaction;
    try {if(choice()==='yes' && sessionStorage.getItem(marker)) return;} catch {}
    purchases.add(transaction);
    trackStay('purchase',value,transaction);
    try {if(choice()==='yes') sessionStorage.setItem(marker,'1');} catch {}
  },[transaction,value]);
  return null;
}
export default function Analytics(){
  const path=usePathname();
  const [mode,setMode]=useState('');
  useEffect(()=>{setMode(choice());visit();},[path]);
  if(!mode || !publicPath(path)) return null;
  function choose(value){
    try {
      localStorage.setItem(key,value);
      if(value!=='yes'){
        for(const item of document.cookie.split(';')){
          const name=item.trim().split('=')[0];
          if(name==='_ga'||name==='_ga_L5B3DV6545'){
            for(const scope of ['','; Domain=ellicottvillerental.com']) document.cookie=name+'=; Max-Age=0; Path=/'+scope;
          }
        }
      }
      location.reload();
    } catch {setMode('blocked');}
  }
  return <div style={{maxWidth:660,margin:'16px auto',padding:'0 20px',fontSize:14}}>
    <a href="/privacy" style={{textDecoration:'underline'}}>Privacy policy</a>
    <details>
    <summary style={{cursor:'pointer'}}>Analytics preferences</summary>
    <p>We use Vercel and Google Analytics to count visits and understand how guests find the house. We use first-party analytics cookies by default in the United States. Elsewhere we start without them. We keep advertising features off. Your choice does not affect booking.</p>
    <p>{mode==='no'?'Analytics off':mode==='yes'?'Analytics cookies allowed':mode==='regional'?'Using regional defaults':mode==='blocked'?'Your browser could not save this preference.':'Cookieless measurement'}</p>
    {(navigator.globalPrivacyControl || navigator.doNotTrack==='1') ? <p>Your browser privacy signal has turned analytics off.</p> : <>
    <button onClick={()=>choose('limited')}>Without cookies</button>{' '}
    <button onClick={()=>choose('yes')}>Allow analytics cookies</button>{' '}
    <button onClick={()=>choose('no')}>Turn analytics off</button>
    </>}
    </details>
  </div>;
}
