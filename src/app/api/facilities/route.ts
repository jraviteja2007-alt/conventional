import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    return NextResponse.json(await db.getFacilities());
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.title || !body.description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 });
    }
    const created = await db.createFacility({
      title: body.title.trim(),
      category: body.category || 'General',
      description: body.description.trim(),
      spec: body.spec || '',
      icon: body.icon || 'Sparkles',
      badge: body.badge || '',
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
