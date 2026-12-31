import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get('activeOnly') === 'true';
    const categoryId = searchParams.get('categoryId');
    let list = await db.getEventPackages(activeOnly);
    if (categoryId) {
      list = list.filter((p) => p.eventCategoryId === categoryId);
    }
    return NextResponse.json(list);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.eventCategoryId) {
      return NextResponse.json(
        { error: 'Package name and event category are required' },
        { status: 400 }
      );
    }
    const category = await db.getEventCategoryById(body.eventCategoryId);
    const created = await db.createEventPackage({
      name: body.name.trim(),
      eventCategoryId: body.eventCategoryId,
      eventCategoryName: body.eventCategoryName || category?.title || 'Custom Events',
      badge: body.badge || '',
      description: body.description || '',
      includedServices: Array.isArray(body.includedServices) ? body.includedServices : [],
      optionalAddons: Array.isArray(body.optionalAddons) ? body.optionalAddons : [],
      pricingType: body.pricingType === 'FIXED' ? 'FIXED' : 'CUSTOM_QUOTE',
      price: body.pricingType === 'FIXED' && body.price ? Number(body.price) : undefined,
      images: Array.isArray(body.images) ? body.images : [],
      isActive: body.isActive !== false,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
