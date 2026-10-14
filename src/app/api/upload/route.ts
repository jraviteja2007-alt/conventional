import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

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
      const filename = `cvr_${cleanBase || 'photo'}_${Date.now()}${ext.toLowerCase()}`;
      const filePath = path.join(uploadsDir, filename);

      let publicUrl = `/uploads/${filename}`;
      try {
        fs.writeFileSync(filePath, buffer);
      } catch (writeErr) {
        console.warn('Filesystem write not permitted, using Data URL fallback', writeErr);
        const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.gif' ? 'image/gif' : 'image/jpeg';
        publicUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
      }

      return NextResponse.json({
        success: true,
        url: publicUrl,
        filename,
        size: buffer.length,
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

      // Format: data:image/png;base64,...
      const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (!match) {
        return NextResponse.json(
          { success: false, message: 'Invalid base64 image data' },
          { status: 400 }
        );
      }

      const ext = `.${match[1] === 'jpeg' ? 'jpg' : match[1]}`;
      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, 'base64');

      const cleanBase = customName
        ? customName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30)
        : 'device_photo';
      const filename = `cvr_${cleanBase}_${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, filename);

      let publicUrl = `/uploads/${filename}`;
      try {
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
