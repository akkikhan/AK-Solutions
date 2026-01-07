import { NextRequest, NextResponse } from 'next/server';
import { downloadFile, deleteFile, getFileUrl, storageService } from '@/lib/services/storage-service';

interface RouteParams {
  params: Promise<{ fileId: string }>;
}

// Get file info or download
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { fileId } = await params;
    const download = request.nextUrl.searchParams.get('download') === 'true';

    // Check if file exists
    const exists = await storageService.exists(fileId);
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }

    if (download) {
      // Return the actual file
      const buffer = await downloadFile(fileId);
      return new NextResponse(buffer as any as BodyInit, {
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${fileId}"`,
        },
      });
    } else {
      // Return file info
      const url = await getFileUrl(fileId);
      return NextResponse.json({
        success: true,
        file: {
          id: fileId,
          url,
        },
      });
    }
  } catch (error) {
    console.error('Get file error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get file' },
      { status: 500 }
    );
  }
}

// Delete file
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { fileId } = await params;

    // Check if file exists
    const exists = await storageService.exists(fileId);
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }

    await deleteFile(fileId);

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    console.error('Delete file error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}








