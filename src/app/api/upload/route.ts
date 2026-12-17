import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const ALLOWED_VIDEO_EXTS = new Set(['.mp4', '.webm']);
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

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

      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { success: false, message: 'File size must be between 1 byte and 20 MB' },
          { status: 400 }
        );
      }

      const rawExt = (path.extname(file.name) || '.jpg').toLowerCase();
      const isAllowed = ALLOWED_IMAGE_EXTS.has(rawExt) || ALLOWED_VIDEO_EXTS.has(rawExt);
      if (!isAllowed) {
        return NextResponse.json(
          {
            success: false,
            message: 'Unsupported file type. Allowed: jpg, jpeg, png, webp, gif, mp4, webm.',
          },
          { status: 400 }
        );
      }

      const ext = rawExt;
      const cleanBase = path
        .basename(file.name, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 30);
      const filename = `ae_${cleanBase || 'media'}_${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, filename);

      let publicUrl = `/uploads/${filename}`;
      try {
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        fs.writeFileSync(filePath, buffer);
      } catch (writeErr) {
        console.warn('Filesystem write not permitted, using Data URL fallback', writeErr);
        const mimeType = MIME_BY_EXT[ext] || 'image/jpeg';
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

      const match = dataUrl.match(/^data:(image|video)\/(jpeg|jpg|png|webp|gif|mp4|webm);base64,(.+)$/i);
      if (!match) {
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid or unsupported base64 media format (allowed: jpg, png, webp, gif, mp4, webm)',
          },
          { status: 400 }
        );
      }

      const subtype = match[2].toLowerCase();
      const ext = `.${subtype === 'jpeg' ? 'jpg' : subtype}`;
      const base64Data = match[3];
      const buffer = Buffer.from(base64Data, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { success: false, message: 'Media payload exceeds 20 MB limit' },
          { status: 400 }
        );
      }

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
