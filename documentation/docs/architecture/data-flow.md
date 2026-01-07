---
id: data-flow
title: Data Flow
sidebar_label: Data Flow
---

# Data Flow Architecture

This document explains how data flows through the Primus AI Platform from user interaction to AI response.

## Request Lifecycle

```
┌──────────────────────────────────────────────────────────────────┐
│                        USER INTERACTION                           │
│  User types prompt in UI  →  Clicks "Generate"                   │
└────────────────────────────────────┬─────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                               │
│  1. Form validation                                               │
│  2. Prepare request payload                                       │
│  3. Send to API endpoint                                          │
│  4. Set up streaming listener (if applicable)                     │
└────────────────────────────────────┬─────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────┐
│                        API LAYER                                  │
│  1. Parse and validate request                                    │
│  2. Authenticate user (check session/API key)                     │
│  3. Check user credits                                            │
│  4. Rate limit check                                              │
│  5. Forward to service layer                                      │
└────────────────────────────────────┬─────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                                │
│  1. Validate prompt content                                       │
│  2. Select AI provider (via router)                               │
│  3. Format request for provider                                   │
│  4. Call AI provider API                                          │
│  5. Process response                                              │
└────────────────────────────────────┬─────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────┐
│                     AI PROVIDER                                   │
│  1. Receive formatted request                                     │
│  2. Process with AI model                                         │
│  3. Return response (streaming or complete)                       │
└────────────────────────────────────┬─────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────┐
│                    RESPONSE PROCESSING                            │
│  1. Parse AI response                                             │
│  2. Deduct user credits                                           │
│  3. Save to database (conversation, message)                      │
│  4. Log audit trail                                               │
│  5. Return to client                                              │
└────────────────────────────────────┬─────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT                                     │
│  1. Receive response                                              │
│  2. Update UI                                                     │
│  3. Update local state                                            │
└──────────────────────────────────────────────────────────────────┘
```


## Text Generation Flow

### Sequence Diagram

```
Client          API Route       AI Router       Provider        Database
  │                │                │              │               │
  │  POST /api/generate/text        │              │               │
  │──────────────►│                 │              │               │
  │               │  validateRequest()             │               │
  │               │──────┐          │              │               │
  │               │◄─────┘          │              │               │
  │               │                 │              │               │
  │               │  generateText(prompt)          │               │
  │               │───────────────►│               │               │
  │               │                │  findProvider()               │
  │               │                │──────┐        │               │
  │               │                │◄─────┘        │               │
  │               │                │               │               │
  │               │                │  callProvider()               │
  │               │                │─────────────►│                │
  │               │                │              │  process()     │
  │               │                │              │──────┐         │
  │               │                │              │◄─────┘         │
  │               │                │◄─────────────│                │
  │               │◄───────────────│               │               │
  │               │                 │              │               │
  │               │  saveConversation()            │               │
  │               │─────────────────────────────────────────────►│
  │               │◄────────────────────────────────────────────│
  │               │                 │              │               │
  │◄──────────────│                 │              │               │
  │  Response     │                 │              │               │
```

### Code Example

```typescript
// app/api/generate/text/route.ts
export async function POST(request: Request) {
  // 1. Parse request
  const { prompt, model, options } = await request.json();
  
  // 2. Authenticate
  const session = await getServerSession(authOptions);
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // 3. Check credits
  const user = await User.findOne({ email: session.user?.email });
  if (user.credits < 1) {
    return Response.json({ error: 'Insufficient credits' }, { status: 402 });
  }
  
  // 4. Generate with AI router
  const result = await generateText(prompt, options);
  
  // 5. Deduct credits
  await User.updateOne(
    { _id: user._id },
    { $inc: { credits: -1 } }
  );
  
  // 6. Save conversation
  await Message.create({
    conversationId,
    role: 'assistant',
    content: result.content,
    modelName: result.model,
  });
  
  // 7. Return response
  return Response.json(result);
}
```

## Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     CREDENTIALS LOGIN                            │
└─────────────────────────────────────────────────────────────────┘

User                   NextAuth              Database          Session
 │                        │                      │                │
 │  POST /api/auth/signin │                      │                │
 │───────────────────────►│                      │                │
 │                        │  findUser(email)     │                │
 │                        │─────────────────────►│                │
 │                        │◄─────────────────────│                │
 │                        │                      │                │
 │                        │  verifyPassword()    │                │
 │                        │──────┐               │                │
 │                        │◄─────┘               │                │
 │                        │                      │                │
 │                        │  createSession()                      │
 │                        │──────────────────────────────────────►│
 │                        │                      │                │
 │  Set-Cookie: token     │                      │                │
 │◄───────────────────────│                      │                │
```

## Database Schema Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    User      │────►│ Conversation │◄────│   Message    │
│              │     │              │     │              │
│ - email      │     │ - userId     │     │ - convId     │
│ - credits    │     │ - toolId     │     │ - role       │
│ - role       │     │ - title      │     │ - content    │
└──────────────┘     └──────────────┘     └──────────────┘
       │                                         │
       │                                         │
       ▼                                         │
┌──────────────┐                                 │
│   API Key    │                                 │
│              │                                 │
│ - userId     │                                 │
│ - key        │                                 │
│ - permissions│                                 │
└──────────────┘                                 │
       │                                         │
       └─────────────────┬───────────────────────┘
                         │
                         ▼
                 ┌──────────────┐
                 │  Audit Log   │
                 │              │
                 │ - action     │
                 │ - userId     │
                 │ - timestamp  │
                 └──────────────┘
```
