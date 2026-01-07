import { NextRequest, NextResponse } from 'next/server';
import { listUserFiles } from '@/lib/services/storage-service';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    const files = await listUserFiles(userId);
    
    return NextResponse.json({
      success: true,
      files: files.map(f => ({
        id: f.id,
        url: f.url,
        filename: f.originalName,
        size: f.size,
        mimeType: f.mimeType,
        toolId: f.toolId,
        createdAt: f.createdAt,
        expiresAt: f.expiresAt,
      })),
      total: files.length,
    });
  } catch (error) {
    console.error('List files error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to list files' },
      { status: 500 }
    );
  }
}








