import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');

    // Case 1: multipart/form-data upload
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return NextResponse.json(
          { success: false, message: 'No file received' },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const ext = path.extname(file.name) || '.jpg';
      const cleanBase = path
        .basename(file.name, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 30);
      const filename = `ae_${cleanBase || 'media'}_${Date.now()}${ext.toLowerCase()}`;
      const filePath = path.join(uploadsDir, filename);

      let publicUrl = `/uploads/${filename}`;
      try {
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        fs.writeFileSync(filePath, buffer);
      } catch (writeErr) {
        console.warn('Filesystem write not permitted, using Data URL fallback', writeErr);
        const lowerExt = ext.toLowerCase();
        const mimeType =
          lowerExt === '.png'
            ? 'image/png'
            : lowerExt === '.webp'
            ? 'image/webp'
            : lowerExt === '.gif'
            ? 'image/gif'
            : lowerExt === '.mp4'
            ? 'video/mp4'
            : lowerExt === '.webm'
            ? 'video/webm'
            : 'image/jpeg';
        publicUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
      }

      return NextResponse.json({
        success: true,
        url: publicUrl,
        filename,
        size: buffer.length,
        mediaType: file.type.startsWith('video/') ? 'video' : 'image',
      });
    }

    // Case 2: JSON base64 data upload
    if (contentType.includes('application/json')) {
      const body = await request.json();
      const { dataUrl, filename: customName } = body;

      if (!dataUrl || typeof dataUrl !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid data URL' },
          { status: 400 }
        );
      }

      const match = dataUrl.match(/^data:(image|video)\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (!match) {
        return NextResponse.json(
          { success: false, message: 'Invalid base64 media data' },
          { status: 400 }
        );
      }

      const ext = `.${match[2] === 'jpeg' ? 'jpg' : match[2]}`;
      const base64Data = match[3];
      const buffer = Buffer.from(base64Data, 'base64');

      const cleanBase = customName
        ? customName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30)
        : 'device_media';
      const filename = `ae_${cleanBase}_${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, filename);

      let publicUrl = `/uploads/${filename}`;
      try {
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        fs.writeFileSync(filePath, buffer);
      } catch (writeErr) {
        console.warn('Filesystem write not permitted, maintaining dataUrl', writeErr);
        publicUrl = dataUrl;
      }

      return NextResponse.json({
        success: true,
        url: publicUrl,
        filename,
        size: buffer.length,
        mediaType: match[1] === 'video' ? 'video' : 'image',
      });
    }

    return NextResponse.json(
      { success: false, message: 'Unsupported content type' },
      { status: 400 }
    );
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error while saving file' },
      { status: 500 }
    );
  }
}
