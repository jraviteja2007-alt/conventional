import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { TimeSlot } from '@/types';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const hallId = searchParams.get('hallId');
    const date = searchParams.get('date');
    const slot = searchParams.get('slot') as TimeSlot | null;

    if (!hallId || !date) {
      // If only date or hallId is requested, return all bookings for that day or hall
      const allBookings = db.getBookings().filter(b => b.bookingStatus !== 'CANCELLED');
      return NextResponse.json({ bookings: allBookings });
    }

    if (!slot) {
      // Check all 3 slots (MORNING, EVENING, FULL_DAY)
      const morning = db.checkAvailability(hallId, date, 'MORNING');
      const evening = db.checkAvailability(hallId, date, 'EVENING');
      const fullDay = db.checkAvailability(hallId, date, 'FULL_DAY');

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

    const result = db.checkAvailability(hallId, date, slot);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
