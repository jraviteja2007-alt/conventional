import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hallCapacity, normaliseIndianMobile, validateContactAndEvent } from '@/lib/booking-rules';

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

    const hall = body.hallId ? await db.getHallById(body.hallId) : undefined;
    if (body.hallId && !hall) {
      return NextResponse.json({ error: 'Selected hall was not found.' }, { status: 400 });
    }
    const errors = validateContactAndEvent({
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerEmail: body.customerEmail,
      eventDate: body.preferredDate || undefined,
      guestCount: body.guestCount,
      capacityFloating: hallCapacity(hall),
    });
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: Object.values(errors)[0], errors }, { status: 400 });
    }

    const created = await db.createEventEnquiry({
      enquiryType: body.enquiryType || 'EVENT_MANAGEMENT',
      customerName: body.customerName.trim(),
      customerPhone: normaliseIndianMobile(body.customerPhone) as string,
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
