import { NextRequest, NextResponse } from 'next/server';
import { uploadFile } from '@/lib/services/storage-service';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const userId = formData.get('userId') as string | null;
    const toolId = formData.get('toolId') as string | null;
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    // Check file size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'File too large. Maximum size is 50MB.' },
        { status: 400 }
      );
    }
    
    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Upload file
    const metadata = await uploadFile(buffer, {
      userId,
      filename: file.name,
      mimeType: file.type,
      toolId: toolId || undefined,
      expiresIn: 30 * 24 * 60 * 60, // 30 days default expiration
    });
    
    return NextResponse.json({
      success: true,
      file: {
        id: metadata.id,
        url: metadata.url,
        filename: metadata.originalName,
        size: metadata.size,
        mimeType: metadata.mimeType,
        createdAt: metadata.createdAt,
      },
    });
    
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

// Also support base64 uploads for AI-generated content
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { data, userId, filename, mimeType, toolId } = body;
    
    if (!data) {
      return NextResponse.json(
        { success: false, error: 'No data provided' },
        { status: 400 }
      );
    }
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    // Handle base64 data
    let buffer: Buffer;
    if (data.startsWith('data:')) {
      // Data URL format: data:image/png;base64,iVBORw0...
      const matches = data.match(/^data:([^;]+);base64,(.+)$/);
      if (!matches) {
        return NextResponse.json(
          { success: false, error: 'Invalid data URL format' },
          { status: 400 }
        );
      }
      buffer = Buffer.from(matches[2], 'base64');
    } else {
      // Raw base64
      buffer = Buffer.from(data, 'base64');
    }
    
    // Upload file
    const metadata = await uploadFile(buffer, {
      userId,
      filename: filename || `generated-${Date.now()}`,
      mimeType: mimeType || 'application/octet-stream',
      toolId,
      expiresIn: 30 * 24 * 60 * 60,
    });
    
    return NextResponse.json({
      success: true,
      file: {
        id: metadata.id,
        url: metadata.url,
        filename: metadata.originalName,
        size: metadata.size,
        mimeType: metadata.mimeType,
        createdAt: metadata.createdAt,
      },
    });
    
  } catch (error) {
    console.error('Base64 upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}








