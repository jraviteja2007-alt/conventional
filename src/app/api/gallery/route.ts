import { NextRequest, NextResponse } from 'next/server';
import { db, DEFAULT_GALLERY } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    const gallery = db.getGallery(category || undefined);
    return NextResponse.json({
      success: true,
      count: gallery.length,
      gallery,
    });
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch gallery items', gallery: DEFAULT_GALLERY },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, category, imageUrl, caption } = body;

    if (!title || !imageUrl) {
      return NextResponse.json(
        { success: false, error: 'Title and Image URL are required' },
        { status: 400 }
      );
    }

    const newItem = db.addGalleryItem({
      title: title.trim(),
      category: (category || 'MANDAPAM').toUpperCase(),
      imageUrl: imageUrl.trim(),
      caption: (caption || '').trim(),
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Photo added successfully to gallery',
        item: newItem,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding gallery image:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add gallery photo' },
      { status: 500 }
    );
  }
}
