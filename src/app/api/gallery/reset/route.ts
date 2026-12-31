import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST() {
  try {
    const gallery = await db.resetDefaultGallery();
    return NextResponse.json({
      success: true,
      message: 'Gallery photos restored to default seed catalog',
      gallery,
    });
  } catch (error) {
    console.error('Error resetting gallery:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reset gallery' },
      { status: 500 }
    );
  }
}
