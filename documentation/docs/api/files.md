---
id: files
title: Files API
sidebar_label: Files
---

# Files API

## Upload File

```
POST /api/files/upload
Content-Type: multipart/form-data
```

### Request
```
file: (binary)
```

### Response
```json
{
  "success": true,
  "file": {
    "id": "file_123",
    "name": "document.pdf",
    "size": 102400,
    "type": "application/pdf",
    "url": "https://example.com/files/document.pdf"
  }
}
```

## List Files

```
GET /api/files/list
```

## Delete File

```
DELETE /api/files/:id
```
