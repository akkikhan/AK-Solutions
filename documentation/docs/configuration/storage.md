---
id: storage
title: Storage Configuration
sidebar_label: Storage
---

# Storage Configuration

## File Storage

### Local Storage (Default)

Files are stored in the `public/uploads` directory:

```typescript
// lib/services/storage-service.ts
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
```

### Cloud Storage (Production)

For production, configure cloud storage:

#### AWS S3

```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
```

#### Azure Blob Storage

```env
AZURE_STORAGE_CONNECTION_STRING=your-connection-string
AZURE_STORAGE_CONTAINER=uploads
```

## File Limits

| Setting | Default | Description |
|---------|---------|-------------|
| Max file size | 10MB | Maximum upload size |
| Allowed types | images, pdf, docs | Accepted file types |
| Retention | 30 days | Auto-delete after |

## Generated Content Storage

AI-generated content (images, audio, video) is stored temporarily:

```
public/
├── uploads/          # User uploads
├── generated/        # AI generated files
│   ├── images/
│   ├── audio/
│   └── video/
```

## Cleanup

Implement automatic cleanup for temporary files:

```typescript
// scripts/cleanup.ts
const MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

async function cleanupOldFiles() {
  const files = await fs.readdir(generatedDir);
  for (const file of files) {
    const stats = await fs.stat(path.join(generatedDir, file));
    if (Date.now() - stats.mtime.getTime() > MAX_AGE) {
      await fs.unlink(path.join(generatedDir, file));
    }
  }
}
```
