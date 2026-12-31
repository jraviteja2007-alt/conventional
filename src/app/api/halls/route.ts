import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const halls = await db.getHalls();
    return NextResponse.json(halls);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
