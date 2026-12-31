import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await db.getGalleryItem(id);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, item });
  } catch (error) {
    console.error('Error fetching gallery item:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updated = await db.updateGalleryItem(id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Photo not found to update' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Photo replaced / updated successfully',
      item: updated,
    });
  } catch (error) {
    console.error('Error updating gallery photo:', error);
    return NextResponse.json({ success: false, error: 'Failed to update photo' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await db.deleteGalleryItem(id);

    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Photo not found or already deleted' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Photo deleted successfully from website gallery',
    });
  } catch (error) {
    console.error('Error deleting gallery photo:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete photo' }, { status: 500 });
  }
}
