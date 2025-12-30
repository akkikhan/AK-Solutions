// Storage Service Abstraction
// Provides unified interface for file storage - local (dev) or Azure Blob (prod)

import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

// Types
export interface FileMetadata {
  id: string;
  userId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
  toolId?: string;
  createdAt: Date;
  expiresAt?: Date;
}

export interface UploadOptions {
  userId: string;
  filename?: string;
  mimeType?: string;
  toolId?: string;
  expiresIn?: number; // seconds until expiration
}

export interface StorageProvider {
  name: 'local' | 'azure-blob' | 's3';
  upload(file: Buffer, options: UploadOptions): Promise<FileMetadata>;
  download(fileId: string): Promise<Buffer>;
  delete(fileId: string): Promise<void>;
  getUrl(fileId: string): Promise<string>;
  getSignedUrl(fileId: string, expiresIn: number): Promise<string>;
  exists(fileId: string): Promise<boolean>;
  listFiles(userId: string): Promise<FileMetadata[]>;
  cleanup(olderThan: Date): Promise<number>;
}

// Local Storage Provider (for development)
class LocalStorageProvider implements StorageProvider {
  name: 'local' = 'local';
  private baseDir: string;
  private publicPath: string;
  private metadataFile: string;
  private metadata: Map<string, FileMetadata> = new Map();

  constructor() {
    // Store files in public/uploads for easy access during dev
    this.baseDir = path.join(process.cwd(), 'public', 'uploads');
    this.publicPath = '/uploads';
    this.metadataFile = path.join(this.baseDir, '.metadata.json');
    this.ensureDirectories();
    this.loadMetadata();
  }

  private async ensureDirectories(): Promise<void> {
    try {
      await fs.mkdir(this.baseDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
  }

  private async loadMetadata(): Promise<void> {
    try {
      const data = await fs.readFile(this.metadataFile, 'utf-8');
      const parsed = JSON.parse(data);
      this.metadata = new Map(Object.entries(parsed));
    } catch {
      // No metadata file yet
      this.metadata = new Map();
    }
  }

  private async saveMetadata(): Promise<void> {
    const obj = Object.fromEntries(this.metadata);
    await fs.writeFile(this.metadataFile, JSON.stringify(obj, null, 2));
  }

  async upload(file: Buffer, options: UploadOptions): Promise<FileMetadata> {
    await this.ensureDirectories();

    // Generate unique file ID
    const fileId = crypto.randomUUID();
    const timestamp = Date.now();
    
    // Determine file extension from mime type or filename
    const ext = this.getExtension(options.mimeType, options.filename);
    const filename = `${fileId}${ext}`;
    
    // Create user directory
    const userDir = path.join(this.baseDir, options.userId);
    await fs.mkdir(userDir, { recursive: true });
    
    // Save file
    const filePath = path.join(userDir, filename);
    await fs.writeFile(filePath, file);
    
    // Create metadata
    const metadata: FileMetadata = {
      id: fileId,
      userId: options.userId,
      filename,
      originalName: options.filename || filename,
      mimeType: options.mimeType || 'application/octet-stream',
      size: file.length,
      path: filePath,
      url: `${this.publicPath}/${options.userId}/${filename}`,
      toolId: options.toolId,
      createdAt: new Date(),
      expiresAt: options.expiresIn 
        ? new Date(timestamp + options.expiresIn * 1000)
        : undefined,
    };
    
    // Save metadata
    this.metadata.set(fileId, metadata);
    await this.saveMetadata();
    
    return metadata;
  }

  async download(fileId: string): Promise<Buffer> {
    const metadata = this.metadata.get(fileId);
    if (!metadata) {
      throw new Error(`File not found: ${fileId}`);
    }
    
    return await fs.readFile(metadata.path);
  }

  async delete(fileId: string): Promise<void> {
    const metadata = this.metadata.get(fileId);
    if (!metadata) {
      return; // Already deleted or doesn't exist
    }
    
    try {
      await fs.unlink(metadata.path);
    } catch {
      // File might already be deleted
    }
    
    this.metadata.delete(fileId);
    await this.saveMetadata();
  }

  async getUrl(fileId: string): Promise<string> {
    const metadata = this.metadata.get(fileId);
    if (!metadata) {
      throw new Error(`File not found: ${fileId}`);
    }
    return metadata.url;
  }

  async getSignedUrl(fileId: string, expiresIn: number): Promise<string> {
    // For local storage, just return the regular URL
    // In production with Azure Blob, this would return a SAS token URL
    return this.getUrl(fileId);
  }

  async exists(fileId: string): Promise<boolean> {
    const metadata = this.metadata.get(fileId);
    if (!metadata) return false;
    
    try {
      await fs.access(metadata.path);
      return true;
    } catch {
      return false;
    }
  }

  async listFiles(userId: string): Promise<FileMetadata[]> {
    return Array.from(this.metadata.values())
      .filter(m => m.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async cleanup(olderThan: Date): Promise<number> {
    let deleted = 0;
    const now = new Date();
    
    for (const [fileId, metadata] of this.metadata.entries()) {
      const shouldDelete = 
        (metadata.expiresAt && metadata.expiresAt < now) ||
        (metadata.createdAt < olderThan);
      
      if (shouldDelete) {
        await this.delete(fileId);
        deleted++;
      }
    }
    
    return deleted;
  }

  private getExtension(mimeType?: string, filename?: string): string {
    // Try to get from filename first
    if (filename) {
      const ext = path.extname(filename);
      if (ext) return ext;
    }
    
    // Map common mime types to extensions
    const mimeMap: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'image/svg+xml': '.svg',
      'audio/mpeg': '.mp3',
      'audio/wav': '.wav',
      'audio/ogg': '.ogg',
      'video/mp4': '.mp4',
      'video/webm': '.webm',
      'application/pdf': '.pdf',
      'application/json': '.json',
      'text/plain': '.txt',
      'text/html': '.html',
      'text/css': '.css',
      'text/javascript': '.js',
      'application/zip': '.zip',
    };
    
    return mimeMap[mimeType || ''] || '';
  }
}

// Azure Blob Storage Provider (placeholder for Phase 1.3)
class AzureBlobProvider implements StorageProvider {
  name: 'azure-blob' = 'azure-blob';
  private connectionString: string;

  constructor(connectionString: string) {
    this.connectionString = connectionString;
  }

  async upload(file: Buffer, options: UploadOptions): Promise<FileMetadata> {
    // Will be implemented in Phase 1.3
    throw new Error('Azure Blob Storage not yet implemented. Coming in Phase 1.3');
  }

  async download(fileId: string): Promise<Buffer> {
    throw new Error('Azure Blob Storage not yet implemented');
  }

  async delete(fileId: string): Promise<void> {
    throw new Error('Azure Blob Storage not yet implemented');
  }

  async getUrl(fileId: string): Promise<string> {
    throw new Error('Azure Blob Storage not yet implemented');
  }

  async getSignedUrl(fileId: string, expiresIn: number): Promise<string> {
    throw new Error('Azure Blob Storage not yet implemented');
  }

  async exists(fileId: string): Promise<boolean> {
    throw new Error('Azure Blob Storage not yet implemented');
  }

  async listFiles(userId: string): Promise<FileMetadata[]> {
    throw new Error('Azure Blob Storage not yet implemented');
  }

  async cleanup(olderThan: Date): Promise<number> {
    throw new Error('Azure Blob Storage not yet implemented');
  }
}

// Storage Service Factory
class StorageServiceFactory {
  private static instance: StorageProvider | null = null;

  static getProvider(): StorageProvider {
    if (!this.instance) {
      const azureConnectionString = process.env.AZURE_BLOB_CONNECTION_STRING;
      
      if (azureConnectionString) {
        console.log('Using Azure Blob Storage');
        this.instance = new AzureBlobProvider(azureConnectionString);
      } else {
        console.log('Using Local File Storage (development mode)');
        this.instance = new LocalStorageProvider();
      }
    }
    return this.instance;
  }

  static getProviderName(): string {
    return this.getProvider().name;
  }
}

// Export singleton instance
export const storageService = StorageServiceFactory.getProvider();
export const getStorageProviderName = () => StorageServiceFactory.getProviderName();

// Convenience functions
export async function uploadFile(
  file: Buffer, 
  options: UploadOptions
): Promise<FileMetadata> {
  return storageService.upload(file, options);
}

export async function downloadFile(fileId: string): Promise<Buffer> {
  return storageService.download(fileId);
}

export async function deleteFile(fileId: string): Promise<void> {
  return storageService.delete(fileId);
}

export async function getFileUrl(fileId: string): Promise<string> {
  return storageService.getUrl(fileId);
}

export async function listUserFiles(userId: string): Promise<FileMetadata[]> {
  return storageService.listFiles(userId);
}

export async function cleanupOldFiles(daysOld: number = 30): Promise<number> {
  const cutoff = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
  return storageService.cleanup(cutoff);
}

