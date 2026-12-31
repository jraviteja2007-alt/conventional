import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get('activeOnly') === 'true';
    return NextResponse.json(await db.getEventServices(activeOnly));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.description) {
      return NextResponse.json({ error: 'Name and description are required' }, { status: 400 });
    }
    const created = await db.createEventService({
      name: body.name.trim(),
      categoryLabel: body.categoryLabel || 'General',
      description: body.description.trim(),
      iconName: body.iconName || 'Sparkles',
      estimatedRateNote: body.estimatedRateNote || '',
      isActive: body.isActive !== false,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
