import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const enquiries = await db.getEnquiries();
    return NextResponse.json(enquiries);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.phone || !body.message) {
      return NextResponse.json({ error: 'Name, phone, and message are required' }, { status: 400 });
    }
    const newEnq = await db.createEnquiry(body);
    return NextResponse.json(newEnq, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
