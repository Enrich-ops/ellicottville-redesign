import { redirect } from 'next/navigation';
import { login } from '../../lib/auth';
import SiteNav from '../components/SiteNav';

export const metadata = { title: 'Guest and Owner Login | The Maples', robots: { index: false } };

async function signIn(formData) {
  'use server';
  const user = await login(formData.get('email'), formData.get('password'));
  if (!user) redirect('/login?error=1');
  redirect(user.role === 'admin' ? '/admin' : '/renter');
}

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  return <><SiteNav links={[{href:'/',label:'Home'},{href:'/booking',label:'Book Now',button:true}]} />
    <main className="login-wrap"><form action={signIn} className="login-card">
      <div className="eyebrow">Secure access</div><h1>Login</h1><p>Admin users manage the CMS, pricing calendar, and guest messages. Renters see owner messages in their guest portal.</p>
      {params?.error && <div className="quote"><b>Login failed</b><br/>Check the email and password.</div>}
      <label>Email</label><input name="email" type="email" required placeholder="ryan@ellicottvillerental.com" />
      <label>Password</label><input name="password" type="password" required placeholder="Password" />
      <button className="btn book-now-btn">Login</button>
      <small>Admin and renter access are controlled by secure environment variables.</small>
    </form></main></>;
}