---
id: build-chatbot
title: "Tutorial: Build a Chatbot"
sidebar_label: Build a Chatbot
---

# Tutorial: Build a Custom Chatbot

Learn how to build a fully functional chatbot using Primus AI Platform.

## What You'll Build

A customer support chatbot with:
- Custom personality and knowledge
- Conversation memory
- Fallback responses
- Integration-ready design

## Prerequisites

- Completed [API Integration](/docs/tutorials/api-integration) tutorial
- Node.js 18+ installed
- Basic JavaScript/TypeScript knowledge

## Project Setup

### Step 1: Create Project

```bash
mkdir my-chatbot
cd my-chatbot
npm init -y
npm install dotenv
```

### Step 2: Create Environment File

```bash
# .env
PRIMUS_API_KEY=your-api-key-here
PRIMUS_API_URL=https://your-domain.com/api
```

### Step 3: Create the Chatbot

```javascript
// chatbot.js
require('dotenv').config();

class CustomerSupportBot {
  constructor() {
    this.apiKey = process.env.PRIMUS_API_KEY;
    this.apiUrl = process.env.PRIMUS_API_URL;
    this.conversationHistory = [];
    
    // Define the bot's personality and knowledge
    this.systemPrompt = `You are a helpful customer support assistant for TechCorp.
    
Your responsibilities:
- Answer questions about our products
- Help with troubleshooting
- Provide pricing information
- Schedule demos

Our products:
- TechCorp Pro ($99/month): For small teams
- TechCorp Enterprise ($499/month): For large organizations
- TechCorp API ($0.01/request): For developers

Always be friendly, professional, and helpful.
If you don't know something, offer to connect the user with a human agent.`;
  }

  async chat(userMessage) {
    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    try {
      const response = await fetch(`${this.apiUrl}/generate/chat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: this.systemPrompt },
            ...this.conversationHistory
          ],
          temperature: 0.7,
          maxTokens: 500,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error?.message || 'API error');
      }

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: data.content
      });

      return data.content;
    } catch (error) {
      console.error('Chat error:', error);
      return "I'm sorry, I'm having trouble right now. Please try again or contact support@techcorp.com";
    }
  }

  reset() {
    this.conversationHistory = [];
  }

  getHistory() {
    return this.conversationHistory;
  }
}

module.exports = CustomerSupportBot;
```

## Step 4: Create CLI Interface

```javascript
// cli.js
const readline = require('readline');
const CustomerSupportBot = require('./chatbot');

const bot = new CustomerSupportBot();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🤖 TechCorp Support Bot');
console.log('Type "quit" to exit, "reset" to start over\n');

async function chat() {
  rl.question('You: ', async (input) => {
    const message = input.trim();

    if (message.toLowerCase() === 'quit') {
      console.log('Goodbye!');
      rl.close();
      return;
    }

    if (message.toLowerCase() === 'reset') {
      bot.reset();
      console.log('Conversation reset.\n');
      chat();
      return;
    }

    if (!message) {
      chat();
      return;
    }

    const response = await bot.chat(message);
    console.log(`\nBot: ${response}\n`);
    chat();
  });
}

chat();
```

## Step 5: Test Your Chatbot

```bash
node cli.js
```

### Example Conversation

```
🤖 TechCorp Support Bot
Type "quit" to exit, "reset" to start over

You: Hi, what products do you offer?

Bot: Hello! Welcome to TechCorp. We offer three main products:

1. **TechCorp Pro** ($99/month) - Perfect for small teams with up to 10 users
2. **TechCorp Enterprise** ($499/month) - Designed for large organizations with unlimited users
3. **TechCorp API** ($0.01/request) - For developers who want to integrate our technology

Would you like more details about any of these products?

You: Tell me more about the API

Bot: Great choice! The TechCorp API is designed for developers who want to integrate our 
technology into their own applications. Here are the key features:

- Pay-as-you-go pricing at $0.01 per request
- RESTful API with comprehensive documentation
- SDKs available for JavaScript, Python, and Go
- 99.9% uptime SLA
- Dedicated support for API customers

Would you like me to schedule a demo or help you get started with the API?
```

## Step 6: Add to Web Application

### Express.js Integration

```javascript
// server.js
const express = require('express');
const CustomerSupportBot = require('./chatbot');

const app = express();
app.use(express.json());

// Store bots per session (use Redis in production)
const sessions = new Map();

app.post('/api/chat', async (req, res) => {
  const { sessionId, message } = req.body;

  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, new CustomerSupportBot());
  }

  const bot = sessions.get(sessionId);
  const response = await bot.chat(message);

  res.json({ 
    response,
    history: bot.getHistory()
  });
});

app.post('/api/chat/reset', (req, res) => {
  const { sessionId } = req.body;
  
  if (sessions.has(sessionId)) {
    sessions.get(sessionId).reset();
  }

  res.json({ success: true });
});

app.listen(3001, () => {
  console.log('Chatbot server running on port 3001');
});
```

### React Component

```jsx
// ChatWidget.jsx
import { useState, useRef, useEffect } from 'react';

export default function ChatWidget() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const sessionId = useRef(Math.random().toString(36).substring(7));

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sessionId.current,
          message: userMessage
        }),
      });

      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, something went wrong. Please try again.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-widget">
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
        {loading && <div className="message assistant">Typing...</div>}
      </div>
      <div className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}
```

## Advanced Features

### Intent Detection

```javascript
async detectIntent(message) {
  const intents = {
    pricing: ['price', 'cost', 'how much', 'pricing'],
    support: ['help', 'problem', 'issue', 'not working'],
    demo: ['demo', 'trial', 'try'],
    human: ['speak to human', 'real person', 'agent'],
  };

  const lowerMessage = message.toLowerCase();
  
  for (const [intent, keywords] of Object.entries(intents)) {
    if (keywords.some(kw => lowerMessage.includes(kw))) {
      return intent;
    }
  }
  
  return 'general';
}
```

### Conversation Summary

```javascript
async summarizeConversation() {
  if (this.conversationHistory.length < 4) {
    return null;
  }

  const response = await fetch(`${this.apiUrl}/generate/text`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: `Summarize this customer support conversation in 2-3 sentences:\n\n${
        this.conversationHistory.map(m => `${m.role}: ${m.content}`).join('\n')
      }`,
    }),
  });

  const data = await response.json();
  return data.content;
}
```

## What's Next?

- [Custom AI Tools](/docs/tutorials/custom-tools)
- [Developer Guide](/docs/guides/developer-guide)
- [API Reference](/docs/api/overview)
