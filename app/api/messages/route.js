import { NextResponse } from 'next/server';
import { addMessage, listMessages, updateMessage } from '../../../lib/messages';

export async function GET(){ return NextResponse.json({ messages: await listMessages() }); }

export async function POST(req){
  const body = await req.json();
  const message = await addMessage({ type:'contact', ...body });
  return NextResponse.json({ ok:true, message });
}

export async function PATCH(req){
  const body = await req.json();
  if (!body.id) return NextResponse.json({ ok:false, error:'Missing message id.' }, { status:400 });
  const message = await updateMessage(body.id, {
    status: body.status,
    ownerNotes: body.ownerNotes,
    reply: body.reply
  });
  if (!message) return NextResponse.json({ ok:false, error:'Message not found.' }, { status:404 });
  return NextResponse.json({ ok:true, message });
}
