import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  calculatePricing,
  hallCapacity,
  normaliseIndianMobile,
  validateContactAndEvent,
} from '@/lib/booking-rules';
import type { TimeSlot } from '@/types';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    const email = searchParams.get('email');
    const status = searchParams.get('status');

    let bookings = await db.getBookings();

    if (phone) {
      const cleanPhone = phone.replace(/\D/g, '');
      bookings = bookings.filter(b => b.customerPhone.replace(/\D/g, '').includes(cleanPhone));
    }

    if (email) {
      bookings = bookings.filter(b => b.customerEmail.toLowerCase() === email.toLowerCase());
    }

    if (status) {
      bookings = bookings.filter(b => b.bookingStatus === status);
    }

    return NextResponse.json(bookings);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

const VALID_SLOTS: TimeSlot[] = ['MORNING', 'EVENING', 'FULL_DAY'];

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.hallId || !body.customerName || !body.customerPhone || !body.eventDate || !body.timeSlot) {
      return NextResponse.json(
        { error: 'Missing required booking fields (hall, customer name, phone, date, slot)' },
        { status: 400 }
      );
    }
    if (!VALID_SLOTS.includes(body.timeSlot)) {
      return NextResponse.json({ error: 'Invalid time slot.' }, { status: 400 });
    }

    const hall = await db.getHallById(body.hallId);
    if (!hall) {
      return NextResponse.json({ error: 'Selected hall was not found.' }, { status: 400 });
    }

    if (body.bookingStatus === 'BLOCKED') {
      const newBooking = await db.createBooking({
        ...body,
        hallId: hall.id,
        hallName: hall.name,
        guestCount: Number(body.guestCount) || 0,
      });
      return NextResponse.json(newBooking, { status: 201 });
    }

    const guestCount = Number(body.guestCount);
    const errors = validateContactAndEvent({
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerEmail: body.customerEmail,
      emailRequired: true,
      eventDate: body.eventDate,
      dateRequired: true,
      guestCount,
      capacityFloating: hallCapacity(hall),
    });
    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { error: Object.values(errors)[0], errors },
        { status: 400 }
      );
    }

    // Availability (also rejects past dates) before creating anything.
    const availability = await db.checkAvailability(hall.id, body.eventDate, body.timeSlot);
    if (!availability.available) {
      return NextResponse.json({ error: availability.message }, { status: 409 });
    }

    // Recompute pricing on the server; never trust client-sent totals.
    const settings = await db.getSettings();
    const hallBasePrice =
      body.timeSlot === 'MORNING'
        ? hall.basePriceMorning
        : body.timeSlot === 'EVENING'
          ? hall.basePriceEvening
          : hall.basePriceFullDay;

    const pkg = body.packageId ? await db.getPackageById(body.packageId) : undefined;
    if (body.packageId && !pkg) {
      return NextResponse.json({ error: 'Selected package was not found.' }, { status: 400 });
    }

    const allServices = await db.getServices();
    const selectedServices = (Array.isArray(body.selectedServices) ? body.selectedServices : [])
      .map((sel: { id: string }) => {
        const srv = allServices.find((s) => s.id === sel.id);
        if (!srv) return null;
        return {
          id: srv.id,
          name: srv.name,
          price: srv.priceUnit === 'per_guest' ? srv.price * guestCount : srv.price,
        };
      })
      .filter(Boolean) as { id: string; name: string; price: number }[];
    const servicesTotal = selectedServices.reduce((sum, s) => sum + s.price, 0);

    const subtotalBeforeCoupon = hallBasePrice + (pkg?.price ?? 0) + servicesTotal;
    let couponDiscount = 0;
    let discountCode: string | undefined;
    const requestedCode = body.pricing?.discountCode || body.discountCode;
    if (requestedCode) {
      const coupon = await db.validateCoupon(String(requestedCode), subtotalBeforeCoupon);
      if (!coupon.valid) {
        return NextResponse.json({ error: coupon.message }, { status: 400 });
      }
      couponDiscount = coupon.discountAmount;
      discountCode = coupon.coupon?.code;
    }

    const paymentOption = body.paymentStatus === 'PAID' ? 'FULL' : 'ADVANCE';
    const pricing = {
      ...calculatePricing({
        hallBasePrice,
        packagePrice: pkg?.price ?? 0,
        servicesTotal,
        couponDiscount,
        gstPercent: settings.gstPercentage ?? 18,
        advancePercent: settings.advancePercentage ?? 25,
        paymentOption,
      }),
      discountCode,
    };

    const newBooking = await db.createBooking({
      ...body,
      hallId: hall.id,
      hallName: hall.name,
      customerName: String(body.customerName).trim(),
      customerPhone: normaliseIndianMobile(body.customerPhone) as string,
      customerEmail: String(body.customerEmail).trim(),
      guestCount,
      packageId: pkg?.id,
      packageName: pkg?.name,
      selectedServices,
      pricing,
    });
    return NextResponse.json(newBooking, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
