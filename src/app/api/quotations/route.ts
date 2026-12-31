import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    const email = searchParams.get('email');
    const enquiryId = searchParams.get('enquiryId');

    let list = await db.getQuotations();

    if (phone) {
      const cleanPhone = phone.replace(/\D/g, '');
      list = list.filter((q) => q.customerPhone.replace(/\D/g, '').includes(cleanPhone));
    }

    if (email) {
      list = list.filter(
        (q) => q.customerEmail && q.customerEmail.toLowerCase() === email.toLowerCase()
      );
    }

    if (enquiryId) {
      list = list.filter((q) => q.enquiryId === enquiryId);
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
        { error: 'Customer name, phone, and event category are required' },
        { status: 400 }
      );
    }

    const lineItems = Array.isArray(body.lineItems) ? body.lineItems : [];
    const additionalCharges = Array.isArray(body.additionalCharges) ? body.additionalCharges : [];

    const itemsSum = lineItems.reduce((sum: number, item: any) => sum + (Number(item.total) || 0), 0);
    const chargesSum = additionalCharges.reduce(
      (sum: number, chg: any) => sum + (Number(chg.amount) || 0),
      0
    );
    const subtotal = itemsSum + chargesSum;
    const discountAmount = Math.max(0, Number(body.discountAmount) || 0);
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxPercent = Number(body.taxPercent ?? 18);
    const taxAmount = Math.round((taxable * taxPercent) / 100);
    const finalAmount = taxable + taxAmount;

    const created = await db.createQuotation({
      enquiryId: body.enquiryId || undefined,
      customerName: body.customerName.trim(),
      customerPhone: body.customerPhone.trim(),
      customerEmail: body.customerEmail?.trim() || '',
      eventCategory: body.eventCategory,
      eventDate: body.eventDate || '',
      guestCount: body.guestCount ? Number(body.guestCount) : undefined,
      location: body.location || '',
      hallId: body.hallId || undefined,
      hallName: body.hallName || undefined,
      lineItems,
      additionalCharges,
      discountAmount,
      discountNote: body.discountNote || '',
      taxPercent,
      taxAmount,
      subtotal,
      finalAmount,
      termsAndConditions:
        body.termsAndConditions ||
        '1. This quotation is an estimate and does not constitute a confirmed booking.\n2. Booking confirmation requires formal approval and advance payment.',
      validTill:
        body.validTill || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: body.status || 'DRAFT',
      notes: body.notes || '',
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
