import { NextRequest, NextResponse } from 'next/server';
import { iOSBuilder } from '@/lib/services/ios-builder';
import * as fs from 'fs/promises';
import * as path from 'path';
import archiver from 'archiver';
import { Readable } from 'stream';

export const maxDuration = 600; // Allow up to 10 minutes

export async function POST(request: NextRequest) {
  let projectPath: string | null = null;
  
  try {
    const body = await request.json();
    const { name, bundleId, template, uiFramework, screens, capabilities, code, infoPlist } = body;

    if (!name || !bundleId || !code || !infoPlist) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const builder = new iOSBuilder();
    
    // Create project structure
    projectPath = await builder.createProject({
      name,
      bundleId,
      uiFramework: uiFramework || 'swiftui',
      screens: screens || [],
      capabilities: capabilities || [],
      code,
      infoPlist,
    });

    // Create ZIP file
    const zipPath = `${projectPath}.zip`;
    await createZipArchive(projectPath, zipPath);

    // Read ZIP file
    const zipBuffer = await fs.readFile(zipPath);
    const zipBase64 = zipBuffer.toString('base64');

    // Cleanup
    await fs.rm(zipPath, { force: true });

    return NextResponse.json({
      success: true,
      zip: zipBase64,
      filename: `${name.toLowerCase().replace(/\s+/g, '-')}-ios-project.zip`,
      size: zipBuffer.length,
      note: 'This project can be opened in Xcode on macOS. iOS apps cannot be built on Windows.',
    });
  } catch (error: any) {
    // Cleanup on error
    if (projectPath) {
      try {
        await fs.rm(projectPath, { recursive: true, force: true });
      } catch (cleanupError) {
        console.error('Cleanup failed:', cleanupError);
      }
    }

    console.error('iOS project creation error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to create iOS project',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

async function createZipArchive(sourceDir: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const fs = require('fs');
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => resolve());
    archive.on('error', (err: Error) => reject(err));

    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

