import { NextResponse } from 'next/server';
import { requireRole } from '../../../lib/auth';
import { getPricing, savePricing } from '../../../lib/cms';
export async function GET(){ return NextResponse.json(await getPricing()); }
export async function POST(req){
  if(!await requireRole('admin')) return NextResponse.json({error:'Unauthorized'}, {status:401});
  try { return NextResponse.json(await savePricing(await req.json())); }
  catch (error) { return NextResponse.json({error: error.message}, {status:500}); }
}