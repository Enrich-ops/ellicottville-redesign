import { redirect } from 'next/navigation';
import { currentUser } from '../../lib/auth';
import { listRenterMessages } from '../../lib/cms';
import SiteNav from '../components/SiteNav';

export const dynamic = 'force-dynamic';

export default async function RenterPortal(){
  const user = await currentUser();
  if(!user) redirect('/login');
  if(user.role === 'admin') redirect('/admin');
  const messages = await listRenterMessages(user.email);
  return <><SiteNav links={[{href:'/',label:'Home'}, {href:'/booking',label:'Book Now',button:true}, {href:'/logout',label:'Logout'}]} />
    <main className="renter-portal">
      <section className="admin-hero"><div><div className="eyebrow">Guest portal</div><h1>Welcome, {user.name}</h1><p>Your owner messages for The Maples stay will appear here and can also be delivered by email once production email is connected.</p></div></section>
      <section className="admin-card wide">
        <h2>Messages from The Maples</h2>
        {messages.length ? messages.map(m => <div className="message-mini" key={m.id}><b>{m.subject}</b><span>{new Date(m.createdAt).toLocaleString()}</span><p>{m.body}</p></div>) : <p>No messages yet.</p>}
      </section>
    </main></>;
}
