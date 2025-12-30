'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Book,
  Code,
  Zap,
  Search,
  ChevronRight,
  FileText,
  Terminal,
  Settings,
  Key,
  MessageSquare,
  Image,
  Mic,
  Video,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';

const quickLinks = [
  { name: 'Getting Started', href: '/docs/getting-started', icon: Zap, description: 'Quick introduction to Primus' },
  { name: 'API Reference', href: '/docs/api', icon: Code, description: 'Complete API documentation' },
  { name: 'Tutorials', href: '/docs/tutorials', icon: Book, description: 'Step-by-step guides' },
  { name: 'SDKs', href: '/docs/sdks', icon: Terminal, description: 'Client libraries' },
];

const categories = [
  {
    name: 'Guides',
    icon: Book,
    items: [
      { name: 'Introduction', href: '/docs/introduction' },
      { name: 'Quick Start', href: '/docs/quickstart' },
      { name: 'Authentication', href: '/docs/auth' },
      { name: 'Rate Limits', href: '/docs/rate-limits' },
      { name: 'Error Handling', href: '/docs/errors' },
    ],
  },
  {
    name: 'AI Tools',
    icon: Zap,
    items: [
      { name: 'Chat Completions', href: '/docs/chat', icon: MessageSquare },
      { name: 'Image Generation', href: '/docs/images', icon: Image },
      { name: 'Text to Speech', href: '/docs/tts', icon: Mic },
      { name: 'Video Generation', href: '/docs/video', icon: Video },
    ],
  },
  {
    name: 'API Reference',
    icon: Code,
    items: [
      { name: 'Endpoints', href: '/docs/api/endpoints' },
      { name: 'Parameters', href: '/docs/api/parameters' },
      { name: 'Response Format', href: '/docs/api/responses' },
      { name: 'Webhooks', href: '/docs/api/webhooks' },
    ],
  },
  {
    name: 'Resources',
    icon: FileText,
    items: [
      { name: 'Examples', href: '/docs/examples' },
      { name: 'Best Practices', href: '/docs/best-practices' },
      { name: 'FAQ', href: '/docs/faq' },
      { name: 'Changelog', href: '/docs/changelog' },
    ],
  },
];

const codeExample = `import { PrimusAI } from 'primus-ai-sdk';

const primus = new PrimusAI({
  apiKey: process.env.PRIMUS_API_KEY,
});

// Generate a chat response
const response = await primus.chat.completions.create({
  model: 'primus-gpt-4',
  messages: [
    { role: 'user', content: 'Hello, Primus!' }
  ]
});

console.log(response.choices[0].message.content);`;

export default function DocsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(codeExample);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 pattern-grid opacity-20" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Badge variant="primary" size="md" className="mb-4">Documentation</Badge>
            <h1 className="text-5xl font-bold text-white mb-6">
              Build with Primus AI
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
              Everything you need to integrate powerful AI capabilities into your applications
            </p>
            <div className="max-w-xl mx-auto">
              <Input
                placeholder="Search documentation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-5 h-5" />}
                className="text-lg"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickLinks.map((link, index) => (
              <motion.div
                key={link.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={link.href}>
                  <Card variant="glass" className="group cursor-pointer h-full">
                    <div className="flex items-start gap-4">
                      <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400 group-hover:bg-teal-600/20 transition-colors">
                        <link.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white group-hover:text-teal-400 transition-colors">
                          {link.name}
                        </h3>
                        <p className="text-sm text-slate-400">{link.description}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <nav className="sticky top-24 space-y-6">
              {categories.map((category) => (
                <div key={category.name}>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    <category.icon className="w-4 h-4" />
                    {category.name}
                  </h3>
                  <ul className="space-y-2">
                    {category.items.map((item) => (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className="block px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-12">
            {/* Introduction */}
            <section>
              <h2 className="text-3xl font-bold text-white mb-4">Welcome to Primus AI</h2>
              <p className="text-lg text-slate-400 mb-6">
                Primus Solutions provides a powerful suite of AI tools that you can integrate 
                into your applications. From text generation to image creation, voice synthesis 
                to video production, our APIs give you access to cutting-edge AI capabilities.
              </p>
              <div className="flex gap-4">
                <Link href="/register">
                  <Button variant="primary" rightIcon={<Key className="w-4 h-4" />}>
                    Get API Key
                  </Button>
                </Link>
                <Link href="/docs/quickstart">
                  <Button variant="outline">
                    Quick Start Guide
                  </Button>
                </Link>
              </div>
            </section>

            {/* Code Example */}
            <section>
              <h3 className="text-2xl font-semibold text-white mb-4">Quick Example</h3>
              <Card variant="bordered" padding="none" className="overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    <span className="text-sm text-slate-400 ml-2">index.js</span>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-4 h-4 text-green-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 overflow-x-auto">
                  <code className="text-sm text-slate-300">{codeExample}</code>
                </pre>
              </Card>
            </section>

            {/* Features Overview */}
            <section>
              <h3 className="text-2xl font-semibold text-white mb-6">Available APIs</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { name: 'Chat Completions', description: 'Generate human-like text responses', icon: MessageSquare, badge: 'Popular' },
                  { name: 'Image Generation', description: 'Create images from text prompts', icon: Image, badge: 'New' },
                  { name: 'Text to Speech', description: 'Convert text to natural speech', icon: Mic },
                  { name: 'Video Generation', description: 'Create videos from descriptions', icon: Video, badge: 'Beta' },
                ].map((api) => (
                  <Card key={api.name} variant="glass" className="group cursor-pointer">
                    <div className="flex items-start gap-4">
                      <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                        <api.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-white">{api.name}</h4>
                          {api.badge && (
                            <Badge variant={api.badge === 'Beta' ? 'warning' : 'primary'} size="sm">
                              {api.badge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-400">{api.description}</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-teal-400 transition-colors" />
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* SDKs */}
            <section>
              <h3 className="text-2xl font-semibold text-white mb-6">Official SDKs</h3>
              <div className="flex flex-wrap gap-3">
                {['Python', 'Node.js', 'Go', 'Ruby', 'PHP', 'Java', '.NET', 'Rust'].map((sdk) => (
                  <Link key={sdk} href={`/docs/sdks/${sdk.toLowerCase().replace('.', '-')}`}>
                    <Badge 
                      variant="default" 
                      size="md" 
                      className="cursor-pointer hover:bg-slate-700 transition-colors"
                    >
                      {sdk}
                    </Badge>
                  </Link>
                ))}
              </div>
            </section>

            {/* Help */}
            <section>
              <Card variant="gradient">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">Need Help?</h3>
                    <p className="text-slate-400">
                      Our team is here to help you build amazing things with Primus AI.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="secondary">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Discord
                    </Button>
                    <Button variant="primary">
                      Contact Support
                    </Button>
                  </div>
                </div>
              </Card>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}

