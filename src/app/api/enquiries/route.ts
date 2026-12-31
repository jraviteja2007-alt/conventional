import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import { normaliseIndianMobile, validateContactAndEvent } from '@/lib/booking-rules';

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
    const errors = validateContactAndEvent({
      customerName: body.name,
      customerPhone: body.phone,
      customerEmail: body.email,
      eventDate: body.tentativeDate || undefined,
      guestCount: body.guestCount,
    });
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: Object.values(errors)[0], errors }, { status: 400 });
    }
    const newEnq = await db.createEnquiry({
      ...body,
      phone: normaliseIndianMobile(body.phone) as string,
    });
    return NextResponse.json(newEnq, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
