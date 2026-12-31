import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { TimeSlot } from '@/types';
import { isPastISODate, isValidISODate } from '@/lib/booking-rules';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const hallId = searchParams.get('hallId');
    const date = searchParams.get('date');
    const slot = searchParams.get('slot') as TimeSlot | null;

    if (!hallId || !date) {
      // If only date or hallId is requested, return all bookings for that day or hall
      const allBookings = (await db.getBookings()).filter(b => b.bookingStatus !== 'CANCELLED');
      return NextResponse.json({ bookings: allBookings });
    }

    if (!isValidISODate(date)) {
      return NextResponse.json({ available: false, message: 'Please select a valid event date.' }, { status: 400 });
    }
    if (isPastISODate(date)) {
      return NextResponse.json({
        available: false,
        message: 'Event date cannot be in the past. Please choose today or a future date.',
      });
    }
    if (slot && !['MORNING', 'EVENING', 'FULL_DAY'].includes(slot)) {
      return NextResponse.json({ available: false, message: 'Invalid time slot.' }, { status: 400 });
    }

    if (!slot) {
      // Check all 3 slots (MORNING, EVENING, FULL_DAY)
      const [morning, evening, fullDay] = await Promise.all([
        db.checkAvailability(hallId, date, 'MORNING'),
        db.checkAvailability(hallId, date, 'EVENING'),
        db.checkAvailability(hallId, date, 'FULL_DAY'),
      ]);

      return NextResponse.json({
        date,
        hallId,
        slots: {
          MORNING: morning,
          EVENING: evening,
          FULL_DAY: fullDay,
        },
      });
    }

    const result = await db.checkAvailability(hallId, date, slot);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
