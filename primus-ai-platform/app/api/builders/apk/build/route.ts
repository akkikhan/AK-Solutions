import { NextRequest, NextResponse } from 'next/server';
import { AndroidBuilder } from '@/lib/services/android-builder';
import * as fs from 'fs/promises';
import * as path from 'path';

export const maxDuration = 600; // Allow up to 10 minutes

export async function POST(request: NextRequest) {
  let projectPath: string | null = null;
  
  try {
    const body = await request.json();
    const { name, packageName, template, screens, permissions, code, manifest, gradle } = body;

    if (!name || !packageName || !code || !manifest || !gradle) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const builder = new AndroidBuilder();
    
    // Check if SDK is available
    const sdkAvailable = await builder.checkSDK();
    if (!sdkAvailable) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Android SDK not found. Please run setup-android-sdk.ps1 script first.',
          sdkRequired: true
        },
        { status: 500 }
      );
    }

    // Create project
    projectPath = await builder.createProject({
      name,
      packageName,
      minSdk: 21,
      targetSdk: 34,
      screens: screens || [],
      permissions: permissions || [],
      code,
      manifest,
      gradle,
    });

    // Build APK
    const apkPath = await builder.buildAPK(projectPath);

    // Read APK file
    const apkBuffer = await fs.readFile(apkPath);
    const apkBase64 = apkBuffer.toString('base64');

    // Cleanup project (optional - you might want to keep it for debugging)
    // await builder.cleanup(projectPath);

    return NextResponse.json({
      success: true,
      apk: apkBase64,
      filename: `${name.toLowerCase().replace(/\s+/g, '-')}.apk`,
      size: apkBuffer.length,
    });
  } catch (error: any) {
    // Cleanup on error
    if (projectPath) {
      try {
        const builder = new AndroidBuilder();
        await builder.cleanup(projectPath);
      } catch (cleanupError) {
        console.error('Cleanup failed:', cleanupError);
      }
    }

    console.error('APK build error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to build APK',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}











