import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const settings = await db.getSettings();
    return NextResponse.json(settings);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const updated = await db.updateSettings(body);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
