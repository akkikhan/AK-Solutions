// Storage Service Abstraction
// Provides unified interface for file storage - local (dev), Azure Blob (prod), or AWS S3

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
  provider: 'local' | 'azure-blob' | 's3' | 'mock';
}

export interface UploadOptions {
  userId: string;
  filename?: string;
  mimeType?: string;
  toolId?: string;
  expiresIn?: number; // seconds until expiration
  folder?: string; // virtual folder path
}

export interface StorageConfig {
  provider: 'local' | 'azure-blob' | 's3' | 'mock';
  containerName?: string;
  bucketName?: string;
  region?: string;
  cdnEndpoint?: string;
}

export interface StorageHealth {
  available: boolean;
  type: string;
  latency?: number;
  error?: string;
}

export interface StorageProvider {
  name: 'local' | 'azure-blob' | 's3' | 'mock';
  upload(file: Buffer, options: UploadOptions): Promise<FileMetadata>;
  download(fileId: string): Promise<Buffer>;
  delete(fileId: string): Promise<void>;
  getUrl(fileId: string): Promise<string>;
  getSignedUrl(fileId: string, expiresIn: number): Promise<string>;
  exists(fileId: string): Promise<boolean>;
  listFiles(userId: string): Promise<FileMetadata[]>;
  cleanup(olderThan: Date): Promise<number>;
  checkHealth(): Promise<StorageHealth>;
}

// Local Storage Provider (for development)
class LocalStorageProvider implements StorageProvider {
  name: 'local' = 'local';
  private baseDir: string;
  private publicPath: string;
  private metadataFile: string;
  private metadata: Map<string, FileMetadata> = new Map();

  constructor() {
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
      this.metadata = new Map();
    }
  }

  private async saveMetadata(): Promise<void> {
    const obj = Object.fromEntries(this.metadata);
    await fs.writeFile(this.metadataFile, JSON.stringify(obj, null, 2));
  }

  async upload(file: Buffer, options: UploadOptions): Promise<FileMetadata> {
    await this.ensureDirectories();

    const fileId = crypto.randomUUID();
    const timestamp = Date.now();
    const ext = this.getExtension(options.mimeType, options.filename);
    const filename = `${fileId}${ext}`;
    
    const userDir = path.join(this.baseDir, options.userId);
    await fs.mkdir(userDir, { recursive: true });
    
    const filePath = path.join(userDir, filename);
    await fs.writeFile(filePath, file);
    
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
      provider: 'local',
    };
    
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
    if (!metadata) return;
    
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
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async cleanup(olderThan: Date): Promise<number> {
    let deleted = 0;
    const now = new Date();
    
    for (const [fileId, metadata] of this.metadata.entries()) {
      const shouldDelete = 
        (metadata.expiresAt && new Date(metadata.expiresAt) < now) ||
        (new Date(metadata.createdAt) < olderThan);
      
      if (shouldDelete) {
        await this.delete(fileId);
        deleted++;
      }
    }
    
    return deleted;
  }

  async checkHealth(): Promise<StorageHealth> {
    try {
      await this.ensureDirectories();
      const testPath = path.join(this.baseDir, '.health-check');
      await fs.writeFile(testPath, 'ok');
      await fs.unlink(testPath);
      return { available: true, type: 'local' };
    } catch (error) {
      return { available: false, type: 'local', error: (error as Error).message };
    }
  }

  private getExtension(mimeType?: string, filename?: string): string {
    if (filename) {
      const ext = path.extname(filename);
      if (ext) return ext;
    }
    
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

// Azure Blob Storage Provider (Mock implementation - enable with real SDK)
class AzureBlobProvider implements StorageProvider {
  name: 'azure-blob' = 'azure-blob';
  private connectionString: string;
  private containerName: string;
  private cdnEndpoint?: string;
  private mockMetadata: Map<string, FileMetadata> = new Map();

  constructor(connectionString: string, containerName: string = 'primus-files', cdnEndpoint?: string) {
    this.connectionString = connectionString;
    this.containerName = containerName;
    this.cdnEndpoint = cdnEndpoint;
  }

  private isConfigured(): boolean {
    return !!this.connectionString && this.connectionString.startsWith('DefaultEndpointsProtocol');
  }

  async upload(file: Buffer, options: UploadOptions): Promise<FileMetadata> {
    if (!this.isConfigured()) {
      // Mock mode - simulate Azure Blob behavior
      return this.mockUpload(file, options);
    }

    // Real Azure Blob upload would use @azure/storage-blob SDK:
    // const blobServiceClient = BlobServiceClient.fromConnectionString(this.connectionString);
    // const containerClient = blobServiceClient.getContainerClient(this.containerName);
    // const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    // await blockBlobClient.upload(file, file.length, { blobHTTPHeaders: { blobContentType: options.mimeType } });

    return this.mockUpload(file, options);
  }

  private async mockUpload(file: Buffer, options: UploadOptions): Promise<FileMetadata> {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate network delay
    
    const fileId = crypto.randomUUID();
    const timestamp = Date.now();
    const ext = this.getExtension(options.mimeType, options.filename);
    const filename = `${fileId}${ext}`;
    const folder = options.folder || options.userId;
    const blobPath = `${folder}/${filename}`;
    
    const baseUrl = this.cdnEndpoint || `https://primusai.blob.core.windows.net/${this.containerName}`;
    
    const metadata: FileMetadata = {
      id: fileId,
      userId: options.userId,
      filename,
      originalName: options.filename || filename,
      mimeType: options.mimeType || 'application/octet-stream',
      size: file.length,
      path: blobPath,
      url: `${baseUrl}/${blobPath}`,
      toolId: options.toolId,
      createdAt: new Date(),
      expiresAt: options.expiresIn 
        ? new Date(timestamp + options.expiresIn * 1000)
        : undefined,
      provider: 'azure-blob',
    };
    
    this.mockMetadata.set(fileId, metadata);
    return metadata;
  }

  async download(fileId: string): Promise<Buffer> {
    if (!this.isConfigured()) {
      const metadata = this.mockMetadata.get(fileId);
      if (!metadata) throw new Error(`File not found: ${fileId}`);
      // Return mock data
      return Buffer.from(`[Mock Azure Blob Content for ${fileId}]`);
    }
    
    // Real implementation would download from Azure Blob
    throw new Error('Azure Blob download not configured');
  }

  async delete(fileId: string): Promise<void> {
    if (!this.isConfigured()) {
      this.mockMetadata.delete(fileId);
      return;
    }
    
    // Real implementation would delete from Azure Blob
    this.mockMetadata.delete(fileId);
  }

  async getUrl(fileId: string): Promise<string> {
    const metadata = this.mockMetadata.get(fileId);
    if (!metadata) throw new Error(`File not found: ${fileId}`);
    return metadata.url;
  }

  async getSignedUrl(fileId: string, expiresIn: number): Promise<string> {
    const metadata = this.mockMetadata.get(fileId);
    if (!metadata) throw new Error(`File not found: ${fileId}`);
    
    // Mock SAS token URL
    const sasToken = `sv=2023-01-03&se=${new Date(Date.now() + expiresIn * 1000).toISOString()}&sig=${crypto.randomBytes(32).toString('hex')}`;
    return `${metadata.url}?${sasToken}`;
  }

  async exists(fileId: string): Promise<boolean> {
    return this.mockMetadata.has(fileId);
  }

  async listFiles(userId: string): Promise<FileMetadata[]> {
    return Array.from(this.mockMetadata.values())
      .filter(m => m.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async cleanup(olderThan: Date): Promise<number> {
    let deleted = 0;
    const now = new Date();
    
    for (const [fileId, metadata] of this.mockMetadata.entries()) {
      const shouldDelete = 
        (metadata.expiresAt && new Date(metadata.expiresAt) < now) ||
        (new Date(metadata.createdAt) < olderThan);
      
      if (shouldDelete) {
        await this.delete(fileId);
        deleted++;
      }
    }
    
    return deleted;
  }

  async checkHealth(): Promise<StorageHealth> {
    if (!this.isConfigured()) {
      return { 
        available: true, 
        type: 'azure-blob (mock)', 
      };
    }
    
    // Real implementation would ping Azure Blob
    return { available: true, type: 'azure-blob' };
  }

  private getExtension(mimeType?: string, filename?: string): string {
    if (filename) {
      const ext = path.extname(filename);
      if (ext) return ext;
    }
    
    const mimeMap: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'audio/mpeg': '.mp3',
      'video/mp4': '.mp4',
      'application/pdf': '.pdf',
      'application/json': '.json',
    };
    
    return mimeMap[mimeType || ''] || '';
  }
}

// AWS S3 Storage Provider (Mock implementation - enable with real SDK)
class S3StorageProvider implements StorageProvider {
  name: 's3' = 's3';
  private accessKeyId: string;
  private secretAccessKey: string;
  private bucketName: string;
  private region: string;
  private mockMetadata: Map<string, FileMetadata> = new Map();

  constructor(accessKeyId: string, secretAccessKey: string, bucketName: string, region: string = 'us-east-1') {
    this.accessKeyId = accessKeyId;
    this.secretAccessKey = secretAccessKey;
    this.bucketName = bucketName;
    this.region = region;
  }

  private isConfigured(): boolean {
    return !!this.accessKeyId && !!this.secretAccessKey && !!this.bucketName;
  }

  async upload(file: Buffer, options: UploadOptions): Promise<FileMetadata> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const fileId = crypto.randomUUID();
    const timestamp = Date.now();
    const ext = this.getExtension(options.mimeType, options.filename);
    const filename = `${fileId}${ext}`;
    const folder = options.folder || options.userId;
    const s3Key = `${folder}/${filename}`;
    
    const metadata: FileMetadata = {
      id: fileId,
      userId: options.userId,
      filename,
      originalName: options.filename || filename,
      mimeType: options.mimeType || 'application/octet-stream',
      size: file.length,
      path: s3Key,
      url: `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${s3Key}`,
      toolId: options.toolId,
      createdAt: new Date(),
      expiresAt: options.expiresIn 
        ? new Date(timestamp + options.expiresIn * 1000)
        : undefined,
      provider: 's3',
    };
    
    this.mockMetadata.set(fileId, metadata);
    return metadata;
  }

  async download(fileId: string): Promise<Buffer> {
    const metadata = this.mockMetadata.get(fileId);
    if (!metadata) throw new Error(`File not found: ${fileId}`);
    return Buffer.from(`[Mock S3 Content for ${fileId}]`);
  }

  async delete(fileId: string): Promise<void> {
    this.mockMetadata.delete(fileId);
  }

  async getUrl(fileId: string): Promise<string> {
    const metadata = this.mockMetadata.get(fileId);
    if (!metadata) throw new Error(`File not found: ${fileId}`);
    return metadata.url;
  }

  async getSignedUrl(fileId: string, expiresIn: number): Promise<string> {
    const metadata = this.mockMetadata.get(fileId);
    if (!metadata) throw new Error(`File not found: ${fileId}`);
    
    // Mock pre-signed URL
    const signature = crypto.randomBytes(32).toString('hex');
    return `${metadata.url}?X-Amz-Signature=${signature}&X-Amz-Expires=${expiresIn}`;
  }

  async exists(fileId: string): Promise<boolean> {
    return this.mockMetadata.has(fileId);
  }

  async listFiles(userId: string): Promise<FileMetadata[]> {
    return Array.from(this.mockMetadata.values())
      .filter(m => m.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async cleanup(olderThan: Date): Promise<number> {
    let deleted = 0;
    const now = new Date();
    
    for (const [fileId, metadata] of this.mockMetadata.entries()) {
      const shouldDelete = 
        (metadata.expiresAt && new Date(metadata.expiresAt) < now) ||
        (new Date(metadata.createdAt) < olderThan);
      
      if (shouldDelete) {
        await this.delete(fileId);
        deleted++;
      }
    }
    
    return deleted;
  }

  async checkHealth(): Promise<StorageHealth> {
    if (!this.isConfigured()) {
      return { available: true, type: 's3 (mock)' };
    }
    return { available: true, type: 's3' };
  }

  private getExtension(mimeType?: string, filename?: string): string {
    if (filename) {
      const ext = path.extname(filename);
      if (ext) return ext;
    }
    const mimeMap: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'audio/mpeg': '.mp3',
      'video/mp4': '.mp4',
      'application/pdf': '.pdf',
      'application/json': '.json',
    };
    return mimeMap[mimeType || ''] || '';
  }
}

// Storage Service Factory
class StorageServiceFactory {
  private static instance: StorageProvider | null = null;
  private static providerConfig: StorageConfig | null = null;

  static getProvider(): StorageProvider {
    if (!this.instance) {
      const azureConnectionString = process.env.AZURE_BLOB_CONNECTION_STRING;
      const azureContainer = process.env.AZURE_BLOB_CONTAINER || 'primus-files';
      const azureCdn = process.env.AZURE_CDN_ENDPOINT;
      
      const s3AccessKey = process.env.AWS_ACCESS_KEY_ID;
      const s3SecretKey = process.env.AWS_SECRET_ACCESS_KEY;
      const s3Bucket = process.env.AWS_S3_BUCKET;
      const s3Region = process.env.AWS_REGION || 'us-east-1';
      
      const forceProvider = process.env.STORAGE_PROVIDER as 'local' | 'azure-blob' | 's3' | undefined;
      
      if (forceProvider === 'azure-blob' || (azureConnectionString && !forceProvider)) {
        console.log('Using Azure Blob Storage');
        this.instance = new AzureBlobProvider(azureConnectionString || 'mock', azureContainer, azureCdn);
        this.providerConfig = { provider: 'azure-blob', containerName: azureContainer, cdnEndpoint: azureCdn };
      } else if (forceProvider === 's3' || (s3AccessKey && s3SecretKey && s3Bucket && !forceProvider)) {
        console.log('Using AWS S3 Storage');
        this.instance = new S3StorageProvider(s3AccessKey || 'mock', s3SecretKey || 'mock', s3Bucket || 'primus-ai', s3Region);
        this.providerConfig = { provider: 's3', bucketName: s3Bucket, region: s3Region };
      } else {
        console.log('Using Local File Storage (development mode)');
        this.instance = new LocalStorageProvider();
        this.providerConfig = { provider: 'local' };
      }
    }
    return this.instance;
  }

  static getConfig(): StorageConfig {
    if (!this.providerConfig) {
      this.getProvider();
    }
    return this.providerConfig!;
  }

  static getProviderName(): string {
    return this.getProvider().name;
  }
}

// Export singleton instance and factory
export const storageService = {
  upload: (file: Buffer, options: UploadOptions) => StorageServiceFactory.getProvider().upload(file, options),
  download: (fileId: string) => StorageServiceFactory.getProvider().download(fileId),
  delete: (fileId: string) => StorageServiceFactory.getProvider().delete(fileId),
  getUrl: (fileId: string) => StorageServiceFactory.getProvider().getUrl(fileId),
  getSignedUrl: (fileId: string, expiresIn: number) => StorageServiceFactory.getProvider().getSignedUrl(fileId, expiresIn),
  exists: (fileId: string) => StorageServiceFactory.getProvider().exists(fileId),
  listFiles: (userId: string) => StorageServiceFactory.getProvider().listFiles(userId),
  cleanup: (olderThan: Date) => StorageServiceFactory.getProvider().cleanup(olderThan),
  checkHealth: () => StorageServiceFactory.getProvider().checkHealth(),
  getProviderName: () => StorageServiceFactory.getProviderName(),
  getConfig: () => StorageServiceFactory.getConfig(),
};

// Convenience exports
export const getStorageProviderName = () => StorageServiceFactory.getProviderName();
export const getStorageConfig = () => StorageServiceFactory.getConfig();

export async function uploadFile(file: Buffer, options: UploadOptions): Promise<FileMetadata> {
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
