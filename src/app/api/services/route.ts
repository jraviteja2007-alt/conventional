import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const services = await db.getServices();
    return NextResponse.json(services);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
