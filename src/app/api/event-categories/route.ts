import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get('activeOnly') === 'true';
    return NextResponse.json(await db.getEventCategories(activeOnly));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.title || !body.description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }
    const created = await db.createEventCategory({
      title: body.title.trim(),
      description: body.description.trim(),
      coverImage: body.coverImage || '/images/hero_mandapam.jpg',
      galleryImages: Array.isArray(body.galleryImages) ? body.galleryImages : [],
      availableServiceIds: Array.isArray(body.availableServiceIds) ? body.availableServiceIds : [],
      startingPrice: body.startingPrice ? Number(body.startingPrice) : undefined,
      isActive: body.isActive !== false,
      displayOrder: Number(body.displayOrder) || 99,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
