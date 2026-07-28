import { redirect } from 'next/navigation';
import { requireRole } from '../../lib/auth';
import { getCmsContent, getPricing, listRenterMessages } from '../../lib/cms';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';
export default async function AdminPage(){
  const user = await requireRole('admin'); if(!user) redirect('/login');
  return <AdminDashboard content={await getCmsContent()} pricing={await getPricing()} renterMessages={await listRenterMessages()} />;
}