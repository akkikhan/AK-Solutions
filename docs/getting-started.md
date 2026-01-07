# Getting Started with Primus AI Platform

This guide will help you get up and running with Primus AI Platform quickly.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [First Run](#first-run)
5. [Your First AI Generation](#your-first-ai-generation)
6. [Next Steps](#next-steps)

---

## Prerequisites

Before installing Primus AI Platform, ensure you have the following:

### Required
- **Node.js 18+** - Download from [nodejs.org](https://nodejs.org)
- **npm** or **yarn** - Package manager (comes with Node.js)
- **Git** - For cloning the repository

### Optional (Recommended)
- **MongoDB** - For persistent data storage
  - Local installation or MongoDB Atlas (cloud)
- **Ollama** - For local AI model inference
  - Free, privacy-focused local AI
  - Download from [ollama.com](https://ollama.com)

### AI Provider API Keys (Optional)
For production use, you may want one or more of these:
- OpenAI API Key
- Anthropic API Key
- Google AI API Key
- HuggingFace API Key

---

## Installation

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd primus-solution/primus-ai-platform
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Database (MongoDB)
MONGODB_URI=mongodb://localhost:27017/primus-ai

# Authentication
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# AI Providers (Optional)
OPENAI_API_KEY=sk-your-key
ANTHROPIC_API_KEY=your-key
GOOGLE_AI_API_KEY=your-key

# Ollama (Local AI)
OLLAMA_BASE_URL=http://localhost:11434
```

---

## Configuration

### Database Setup

**Option A: Local MongoDB**
```bash
# Install MongoDB
# macOS
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env.local`

### Ollama Setup (Recommended for Local AI)

```bash
# Install Ollama
# macOS
brew install ollama

# Windows
# Download from https://ollama.com/download

# Start Ollama
ollama serve

# Pull a model (e.g., Llama 3.2)
ollama pull llama3.2:latest
```

---

## First Run

### Start the Development Server

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:3000`

### Verify Installation

You should see the Primus AI Platform landing page with:
- Navigation bar
- Hero section
- Features overview
- Pricing information
- Footer


### Login with Demo Account

1. Click "Sign In" in the navigation
2. Enter demo credentials:
   - Email: `demo@primussolutions.ai`
   - Password: `demo123`
3. Access the dashboard

---

## Your First AI Generation

### Text Generation

1. Navigate to **Tools** > **Primus Chat**
2. Enter a prompt: "Write a short poem about technology"
3. Click **Generate**
4. View your AI-generated content

### Image Generation

1. Navigate to **Tools** > **Primus Imagine**
2. Enter a prompt: "A futuristic city at sunset, digital art"
3. Click **Generate**
4. Download your AI-generated image

### Voice Generation

1. Navigate to **Tools** > **Primus Voice**
2. Enter text to convert to speech
3. Select a voice
4. Click **Generate**
5. Play or download the audio

---

## Understanding Credits

Primus uses a credit-based system:

| Action | Credits |
|--------|---------|
| Text Generation | 1-5 credits |
| Image Generation | 5-10 credits |
| Voice Generation | 3-6 credits |
| Video Generation | 10-15 credits |

New users receive **100 free credits** to explore the platform.

---

## Next Steps

Now that you're set up, explore these guides:

1. **[User Guide](./user-guide.md)** - Learn all features
2. **[Developer Guide](./developer-guide.md)** - Build with our API
3. **[API Reference](./api-reference.md)** - Complete API documentation

---

## Troubleshooting

### Common Issues

**MongoDB Connection Failed**
```
Error: MongoServerError: connect ECONNREFUSED
```
Solution: Ensure MongoDB is running (`mongod` or `brew services start mongodb-community`)

**Ollama Not Available**
```
Error: Failed to connect to Ollama
```
Solution: Start Ollama with `ollama serve` and ensure a model is pulled

**Port Already in Use**
```
Error: Port 3000 is already in use
```
Solution: Kill the process using port 3000 or use a different port:
```bash
npm run dev -- -p 3001
```

### Getting Help

- Check [FAQ](./faq.md)
- Search [GitHub Issues](https://github.com/your-repo/issues)
- Contact support@primussolutions.ai

---

**Next**: [User Guide →](./user-guide.md)
