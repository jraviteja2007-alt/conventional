import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { code, amount } = await req.json();
    if (!code || typeof amount !== 'number') {
      return NextResponse.json({ error: 'Coupon code and total amount are required' }, { status: 400 });
    }

    const result = await db.validateCoupon(code, amount);
    if (!result.valid) {
      return NextResponse.json({ valid: false, message: result.message }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
