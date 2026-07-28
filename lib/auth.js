import { cookies } from 'next/headers';

const COOKIE = 'maples_session';
const users = [
  { id: 'admin', role: 'admin', name: 'Owner Admin', email: process.env.ADMIN_EMAIL || 'admin@ellicottvillerental.com', password: process.env.ADMIN_PASSWORD || 'admin123' },
  { id: 'renter-demo', role: 'renter', name: 'Demo Renter', email: process.env.DEMO_RENTER_EMAIL || 'guest@example.com', password: process.env.DEMO_RENTER_PASSWORD || 'guest123' }
];

export async function login(email, password) {
  const user = users.find(u => u.email.toLowerCase() === String(email || '').toLowerCase() && u.password === password);
  if (!user) return null;
  const jar = await cookies();
  jar.set(COOKIE, JSON.stringify({ id: user.id, role: user.role, name: user.name, email: user.email }), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
  return { id: user.id, role: user.role, name: user.name, email: user.email };
}

export async function logout() { (await cookies()).delete(COOKIE); }
export async function currentUser() { try { const value = (await cookies()).get(COOKIE)?.value; return value ? JSON.parse(value) : null; } catch { return null; } }
export async function requireRole(role) { const user = await currentUser(); if (!user || (role && user.role !== role)) return null; return user; }