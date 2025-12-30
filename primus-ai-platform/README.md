# Primus Solutions - AI Platform

A comprehensive AI-powered platform providing text generation, image creation, voice synthesis, video production, and more. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

### AI Applications
- **Primus Chat** - Advanced conversational AI
- **Primus Imagine** - AI image generation
- **Primus Voice** - Text-to-speech synthesis
- **Primus Video** - AI video generation
- **Primus Docs** - AI-powered document editor
- **Primus Avatar** - AI avatar creation
- **Primus Code** - AI coding assistant

### Platform Features
- User authentication and authorization
- Credit-based payment system
- API marketplace
- Admin dashboard
- User profile and settings
- Responsive design
- Dark mode support

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **UI Components**: Custom component library

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd primus-ai-platform
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
primus-ai-platform/
├── app/                    # Next.js app router pages
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/      # Dashboard pages
│   ├── (tools)/           # AI tool pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── ui/                # UI components
│   ├── layout/            # Layout components
│   └── features/          # Feature components
├── lib/                   # Utilities and helpers
│   ├── mock-data/         # Mock data for development
│   ├── store/             # Zustand stores
│   ├── types/             # TypeScript types
│   └── utils/             # Utility functions
└── public/                # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Demo Credentials

For testing purposes, use:
- Email: `demo@primussolutions.ai`
- Password: `demo123`

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Features in Development

- Real AI model integrations
- Database connections
- Payment processing
- Email notifications
- Advanced analytics

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
