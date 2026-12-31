import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    const email = searchParams.get('email');
    const status = searchParams.get('status');

    let list = await db.getEventEnquiries();

    if (phone) {
      const cleanPhone = phone.replace(/\D/g, '');
      list = list.filter((e) => e.customerPhone.replace(/\D/g, '').includes(cleanPhone));
    }

    if (email) {
      list = list.filter(
        (e) => e.customerEmail && e.customerEmail.toLowerCase() === email.toLowerCase()
      );
    }

    if (status && status !== 'ALL') {
      list = list.filter((e) => e.status === status);
    }

    return NextResponse.json(list);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.customerName || !body.customerPhone || !body.eventCategory) {
      return NextResponse.json(
        { error: 'Customer name, mobile number, and event category are required' },
        { status: 400 }
      );
    }

    const created = await db.createEventEnquiry({
      enquiryType: body.enquiryType || 'EVENT_MANAGEMENT',
      customerName: body.customerName.trim(),
      customerPhone: body.customerPhone.trim(),
      customerEmail: body.customerEmail?.trim() || '',
      eventCategory: body.eventCategory,
      preferredDate: body.preferredDate || '',
      guestCount: body.guestCount ? Number(body.guestCount) : undefined,
      preferredLocation: body.preferredLocation || '',
      hallId: body.hallId || undefined,
      hallName: body.hallName || undefined,
      timeSlot: body.timeSlot || undefined,
      requiredServiceIds: Array.isArray(body.requiredServiceIds) ? body.requiredServiceIds : [],
      requiredServiceNames: Array.isArray(body.requiredServiceNames)
        ? body.requiredServiceNames
        : [],
      packageId: body.packageId || undefined,
      packageName: body.packageName || undefined,
      estimatedBudget: body.estimatedBudget || '',
      additionalRequirements: body.additionalRequirements || '',
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
