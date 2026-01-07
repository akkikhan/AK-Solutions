---
id: custom-tools
title: "Tutorial: Create Custom AI Tools"
sidebar_label: Custom AI Tools
---

# Tutorial: Create Custom AI Tools

Learn how to extend Primus AI Platform with your own custom AI tools.

## What You'll Learn

- Understanding the tool architecture
- Creating a new tool page
- Building the API endpoint
- Connecting to AI providers

## Prerequisites

- Local development environment set up
- Understanding of Next.js and React
- Completed previous tutorials

## Tool Architecture

Every tool in Primus AI Platform consists of:

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   UI Component  │ --> │   API Endpoint  │ --> │   AI Provider   │
│  (app/tools/)   │     │   (app/api/)    │     │  (lib/services) │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## Example: Email Writer Tool

Let's build a custom tool that helps users write professional emails.

### Step 1: Create the API Endpoint

```typescript
// app/api/tools/email-writer/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { generateText } from '@/lib/services/ai-provider';

export async function POST(request: Request) {
  // 1. Check authentication
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // 2. Parse request body
  const body = await request.json();
  const { 
    purpose,      // e.g., "follow-up", "introduction", "request"
    recipient,    // e.g., "client", "manager", "colleague"
    tone,         // e.g., "formal", "friendly", "urgent"
    keyPoints,    // Array of points to include
    context       // Additional context
  } = body;

  // 3. Validate input
  if (!purpose || !recipient) {
    return NextResponse.json(
      { error: 'Purpose and recipient are required' },
      { status: 400 }
    );
  }

  // 4. Build the prompt
  const prompt = `Write a professional email with the following specifications:

Purpose: ${purpose}
Recipient: ${recipient}
Tone: ${tone || 'professional'}
Key Points to Include:
${keyPoints?.map((p: string, i: number) => `${i + 1}. ${p}`).join('\n') || 'None specified'}

Additional Context: ${context || 'None'}

Generate a complete email with:
- Subject line
- Greeting
- Body (2-3 paragraphs)
- Professional closing
- Signature placeholder [Your Name]

Format the response as:
SUBJECT: [subject line]

[email body]`;

  // 5. Generate with AI
  try {
    const result = await generateText(prompt, {
      temperature: 0.7,
      maxTokens: 1000,
    });

    if (!result.success) {
      throw new Error(result.error || 'Generation failed');
    }

    // 6. Parse the response
    const content = result.content;
    const subjectMatch = content.match(/SUBJECT:\s*(.+)/);
    const subject = subjectMatch ? subjectMatch[1].trim() : 'No Subject';
    const emailBody = content.replace(/SUBJECT:\s*.+\n*/, '').trim();

    // 7. Return structured response
    return NextResponse.json({
      success: true,
      email: {
        subject,
        body: emailBody,
      },
      metadata: {
        provider: result.provider,
        model: result.model,
        latency: result.latency,
      },
    });
  } catch (error) {
    console.error('Email generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate email' },
      { status: 500 }
    );
  }
}
```

### Step 2: Create the UI Component

```tsx
// app/tools/email-writer/page.tsx
'use client';

import { useState } from 'react';

const purposes = [
  { value: 'follow-up', label: 'Follow-up' },
  { value: 'introduction', label: 'Introduction' },
  { value: 'request', label: 'Request' },
  { value: 'thank-you', label: 'Thank You' },
  { value: 'apology', label: 'Apology' },
  { value: 'announcement', label: 'Announcement' },
];

const recipients = [
  { value: 'client', label: 'Client' },
  { value: 'manager', label: 'Manager' },
  { value: 'colleague', label: 'Colleague' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'team', label: 'Team' },
];

const tones = [
  { value: 'formal', label: 'Formal' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'casual', label: 'Casual' },
];

export default function EmailWriterPage() {
  const [purpose, setPurpose] = useState('follow-up');
  const [recipient, setRecipient] = useState('client');
  const [tone, setTone] = useState('formal');
  const [keyPoints, setKeyPoints] = useState(['']);
  const [context, setContext] = useState('');
  const [result, setResult] = useState<{ subject: string; body: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addKeyPoint = () => {
    setKeyPoints([...keyPoints, '']);
  };

  const updateKeyPoint = (index: number, value: string) => {
    const updated = [...keyPoints];
    updated[index] = value;
    setKeyPoints(updated);
  };

  const removeKeyPoint = (index: number) => {
    setKeyPoints(keyPoints.filter((_, i) => i !== index));
  };

  const generateEmail = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/tools/email-writer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose,
          recipient,
          tone,
          keyPoints: keyPoints.filter(p => p.trim()),
          context,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate email');
      }

      setResult(data.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">📧 Email Writer</h1>
      <p className="text-gray-600 mb-8">
        Generate professional emails in seconds. Just specify the purpose, 
        recipient, and key points.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="space-y-6">
          {/* Purpose */}
          <div>
            <label className="block text-sm font-medium mb-2">Purpose</label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full p-3 border rounded-lg"
            >
              {purposes.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          {/* Recipient */}
          <div>
            <label className="block text-sm font-medium mb-2">Recipient</label>
            <select
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full p-3 border rounded-lg"
            >
              {recipients.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Tone */}
          <div>
            <label className="block text-sm font-medium mb-2">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full p-3 border rounded-lg"
            >
              {tones.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Key Points */}
          <div>
            <label className="block text-sm font-medium mb-2">Key Points</label>
            {keyPoints.map((point, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={point}
                  onChange={(e) => updateKeyPoint(index, e.target.value)}
                  placeholder={`Point ${index + 1}`}
                  className="flex-1 p-3 border rounded-lg"
                />
                {keyPoints.length > 1 && (
                  <button
                    onClick={() => removeKeyPoint(index)}
                    className="px-3 text-red-500"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={addKeyPoint}
              className="text-blue-500 text-sm"
            >
              + Add another point
            </button>
          </div>

          {/* Context */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Additional Context (optional)
            </label>
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Any additional details..."
              className="w-full p-3 border rounded-lg h-24"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={generateEmail}
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Email'}
          </button>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}
        </div>

        {/* Output */}
        <div>
          {result ? (
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">Generated Email</h3>
                <button
                  onClick={() => copyToClipboard(`Subject: ${result.subject}\n\n${result.body}`)}
                  className="text-blue-500 text-sm"
                >
                  Copy All
                </button>
              </div>
              
              <div className="mb-4">
                <label className="text-xs text-gray-500">Subject</label>
                <p className="font-medium">{result.subject}</p>
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Body</label>
                <div className="whitespace-pre-wrap mt-1">{result.body}</div>
              </div>
            </div>
          ) : (
            <div className="border rounded-lg p-8 bg-gray-50 text-center text-gray-500">
              Your generated email will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

### Step 3: Add to Navigation

Update the sidebar or navigation to include your new tool.

### Step 4: Test Your Tool

1. Start the development server: `npm run dev`
2. Navigate to `/tools/email-writer`
3. Fill in the form and generate an email

## Best Practices

1. **Validate all inputs** before sending to AI
2. **Handle errors gracefully** with user-friendly messages
3. **Show loading states** during generation
4. **Cache results** when appropriate
5. **Log usage** for analytics

## What's Next?

- [Deployment Guide](/docs/deployment/overview)
- [Configuration Guide](/docs/configuration/ai-providers)
- [API Reference](/docs/api/overview)
