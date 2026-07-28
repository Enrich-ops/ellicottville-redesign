import { NextResponse } from 'next/server';
import { currentUser, requireRole } from '../../../lib/auth';
import { listRenterMessages, sendRenterMessage } from '../../../lib/cms';
export async function GET(){ const user = await currentUser(); if(!user) return NextResponse.json({error:'Unauthorized'}, {status:401}); return NextResponse.json(user.role === 'admin' ? await listRenterMessages() : await listRenterMessages(user.email)); }
export async function POST(req){
  if(!await requireRole('admin')) return NextResponse.json({error:'Unauthorized'}, {status:401});
  try { const body = await req.json(); return NextResponse.json(await sendRenterMessage(body)); }
  catch (error) { return NextResponse.json({error: error.message}, {status:500}); }
}