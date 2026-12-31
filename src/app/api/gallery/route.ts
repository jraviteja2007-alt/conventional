import { NextRequest, NextResponse } from 'next/server';
import { db, DEFAULT_GALLERY } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const approvedOnly = searchParams.get('approvedOnly') === 'true';

    const gallery = await db.getGallery(category || undefined, approvedOnly);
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
    const { title, category, imageUrl, videoUrl, mediaType, caption, isApproved } = body;

    if (!title || (!imageUrl && !videoUrl)) {
      return NextResponse.json(
        { success: false, error: 'Title and media URL (image or video) are required' },
        { status: 400 }
      );
    }

    const newItem = await db.addGalleryItem({
      title: title.trim(),
      category: (category || 'Convention Hall').trim(),
      imageUrl: (imageUrl || '/images/hero_mandapam.jpg').trim(),
      videoUrl: videoUrl ? videoUrl.trim() : undefined,
      mediaType: mediaType === 'video' ? 'video' : 'image',
      caption: (caption || '').trim(),
      isApproved: isApproved !== false,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Media item added successfully to gallery',
        item: newItem,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding gallery item:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add gallery item' },
      { status: 500 }
    );
  }
}
