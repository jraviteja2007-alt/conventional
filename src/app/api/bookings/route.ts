import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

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

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Input validation
    if (!body.hallId || !body.customerName || !body.customerPhone || !body.eventDate || !body.timeSlot) {
      return NextResponse.json(
        { error: 'Missing required booking fields (hall, customer name, phone, date, slot)' },
        { status: 400 }
      );
    }

    const newBooking = await db.createBooking(body);
    return NextResponse.json(newBooking, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
