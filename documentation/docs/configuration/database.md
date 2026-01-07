---
id: database
title: Database Configuration
sidebar_label: Database
---

# Database Configuration

## MongoDB Setup

### Local Development

```bash
# Using Docker (recommended)
docker run -d -p 27017:27017 --name mongodb mongo:7

# Or install MongoDB locally
# macOS
brew install mongodb-community

# Ubuntu
sudo apt install mongodb
```

### Configuration

```env
MONGODB_URI=mongodb://localhost:27017/primus
```

### MongoDB Atlas (Cloud)

1. Create account at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a cluster
3. Get connection string
4. Add to environment:

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/primus
```

## Database Schema

### Collections

| Collection | Purpose |
|------------|---------|
| users | User accounts |
| conversations | Chat sessions |
| messages | Chat messages |
| apikeys | API keys |
| teams | Team management |
| auditlogs | Audit trail |

### User Schema

```typescript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  credits: Number (default: 100),
  role: 'user' | 'admin',
  provider: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Conversation Schema

```typescript
{
  userId: String,
  title: String,
  toolId: String,
  summary: String,
  metadata: Object,
  createdAt: Date,
  updatedAt: Date
}
```

## Connection Management

The platform uses connection pooling via Mongoose:

```typescript
// lib/db/connect.ts
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

let cached = global.mongoose;

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;
  
  cached.conn = await mongoose.connect(MONGODB_URI);
  return cached.conn;
}
```

## Indexes

Recommended indexes for performance:

```javascript
// Users
db.users.createIndex({ email: 1 }, { unique: true })

// Conversations
db.conversations.createIndex({ userId: 1 })
db.conversations.createIndex({ createdAt: -1 })

// Messages
db.messages.createIndex({ conversationId: 1 })
```
