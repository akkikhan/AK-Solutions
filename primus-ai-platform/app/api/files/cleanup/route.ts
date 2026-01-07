import { NextRequest, NextResponse } from 'next/server';
import { cleanupOldFiles, getStorageProviderName } from '@/lib/services/storage-service';

// Cleanup old files - should be called by a cron job or admin
export async function POST(request: NextRequest) {
  try {
    // Check for admin authorization (simple check for now)
    const authHeader = request.headers.get('authorization');
    const adminKey = process.env.ADMIN_API_KEY || 'dev-admin-key';
    
    if (authHeader !== `Bearer ${adminKey}`) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const body = await request.json().catch(() => ({}));
    const daysOld = body.daysOld || 30;
    
    const deletedCount = await cleanupOldFiles(daysOld);
    
    return NextResponse.json({
      success: true,
      message: `Cleanup complete. Deleted ${deletedCount} files older than ${daysOld} days.`,
      deletedCount,
      storageProvider: getStorageProviderName(),
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to cleanup files' },
      { status: 500 }
    );
  }
}

// Get cleanup status/info
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      storageProvider: getStorageProviderName(),
      defaultRetentionDays: 30,
      maxFileSize: '50MB',
      supportedOperations: ['upload', 'download', 'delete', 'list', 'cleanup'],
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to get cleanup info' },
      { status: 500 }
    );
  }
}








