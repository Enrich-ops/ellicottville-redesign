'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';

const tag='G-L5B3DV6545';
const key='maples-analytics';
function allowed(){
  try {return localStorage.getItem(key)==='yes' && window.location.hostname==='ellicottvillerental.com';}
  catch {return false;}
}
function start(){
  if(!allowed() || window.gtag) return;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments);};
  window.gtag('js',new Date());
  const page=new URL(location.origin+location.pathname);
  const params=new URLSearchParams(location.search);
  for(const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid']){
    const value=params.get(name);
    if(value && !value.includes('@')) page.searchParams.set(name,value);
  }
  const ref=document.referrer ? new URL(document.referrer).origin : '';
  window.gtag('config',tag,{page_location:page.href,page_referrer:ref,ignore_referrer:ref==='https://checkout.stripe.com',
    allow_google_signals:false,allow_ad_personalization_signals:false});
  const script=document.createElement('script');
  script.async=true;
  script.referrerPolicy='origin';
  script.src='https://www.googletagmanager.com/gtag/js?id='+tag;
  document.head.appendChild(script);
}
export function trackStay(name,value,transaction){
  try {
    if(!allowed()) return;
    start();
    window.gtag('event',name,{currency:'USD',value,...(transaction?{transaction_id:transaction}:{}),
      items:[{item_id:'maples',item_name:'The Maples stay',price:value,quantity:1}]});
  } catch { /* Analytics must never interrupt checkout. */ }
}
export function Purchase({transaction,value}){
  useEffect(()=>{
    function report(){
      if(!allowed()) return;
      const marker='purchase-'+transaction;
      try {if(sessionStorage.getItem(marker)) return;} catch {}
      trackStay('purchase',value,transaction);
      try {sessionStorage.setItem(marker,'1');} catch {}
    }
    report();
    window.addEventListener('maples-consent',report);
    return ()=>window.removeEventListener('maples-consent',report);
  },[transaction,value]);
  return null;
}
export default function Analytics(){
  const path=usePathname();
  const [choice,setChoice]=useState('loading');
  useEffect(()=>{
    if(location.hostname!=='ellicottvillerental.com'||/^\/(admin|login|renter|logout)(\/|$)/.test(path)) return;
    try {setChoice(localStorage.getItem(key));start();} catch {}
  },[path]);
  function choose(value){
    try {localStorage.setItem(key,value);} catch {}
    setChoice(value);
    if(value==='yes'){start();window.dispatchEvent(new Event('maples-consent'));}
    else if(window.gtag) location.reload();
  }
  if(choice==='loading') return null;
  if(choice) return <button style={{display:'block',margin:'12px auto',cursor:'pointer'}} onClick={()=>setChoice(null)}>Cookie settings</button>;
  return <aside aria-label="Analytics cookies" style={{position:'fixed',bottom:12,left:12,right:12,zIndex:150,maxWidth:490,padding:18,background:'#fffdf8',color:'#1e3328',borderRadius:16,boxShadow:'0 5px 25px #0003'}}>
    <p style={{marginTop:0}}>May we use Google Analytics cookies to see how guests find The Maples and which visits lead to bookings? You can book either way.</p>
    <button className="btn" onClick={()=>choose('yes')}>Allow analytics</button>{' '}
    <button className="btn alt" onClick={()=>choose('no')}>Decline</button>
  </aside>;
}
