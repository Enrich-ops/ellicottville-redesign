import { NextResponse } from 'next/server';
import { requireRole } from '../../../lib/auth';
import { getCmsContent, saveCmsContent } from '../../../lib/cms';
export async function GET(){ return NextResponse.json(await getCmsContent()); }
export async function POST(req){
  if(!await requireRole('admin')) return NextResponse.json({error:'Unauthorized'}, {status:401});
  try { return NextResponse.json(await saveCmsContent(await req.json())); }
  catch (error) { return NextResponse.json({error: error.message}, {status:500}); }
}