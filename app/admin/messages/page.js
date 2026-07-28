import { listMessages } from '../../../lib/messages';
import SiteNav from '../../components/SiteNav';
import AdminInbox from './AdminInbox';

export const dynamic = 'force-dynamic';

export default async function OwnerInbox(){
  const messages = await listMessages();
  return <><SiteNav links={[{href:'/booking', label:'Booking'}, {href:'/', label:'Home'}]} />
    <main className="admin-wrap"><div className="eyebrow">Owner backend</div><h1 style={{fontFamily:'Georgia,serif',fontSize:58,margin:'10px 0'}}>Guest messages & booking inquiries</h1><p className="lead">Simple owner inbox with statuses, private notes, and reply logging. In production this should be password-protected, backed by Postgres/Supabase/Neon, and connected to email/SMS sending.</p>
    <AdminInbox initialMessages={messages} />
    </main></>;
}
