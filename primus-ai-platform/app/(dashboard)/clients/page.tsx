'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Monitor,
  Smartphone,
  Download,
  Apple,
  ExternalLink,
  Check,
  Star,
  Zap,
  Box,
  Terminal,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

const clients = [
  {
    id: 'desktop',
    name: 'Primus Studio',
    description: 'Desktop client that supports multiple large language model (LLM) providers',
    platform: 'Desktop',
    icon: Monitor,
    os: ['Windows', 'macOS', 'Linux'],
    features: [
      'Multiple LLM providers',
      'Offline mode support',
      'Custom model integration',
      'Plugin system',
      'Keyboard shortcuts',
      'Dark/Light themes',
    ],
    downloadLinks: {
      windows: '#',
      macos: '#',
      linux: '#',
    },
    githubStars: '2.5K',
    version: '1.2.0',
    isPopular: true,
  },
  {
    id: 'ios',
    name: 'Primus iOS',
    description: 'A powerful AI chat iOS application that integrates multiple models',
    platform: 'iOS',
    icon: Apple,
    os: ['iOS 15+'],
    features: [
      'Native iOS experience',
      'Siri integration',
      'Widget support',
      'Apple Watch app',
      'iCloud sync',
      'Voice input',
    ],
    downloadLinks: {
      appstore: '#',
    },
    githubStars: '1.8K',
    version: '2.0.1',
    isNew: true,
  },
  {
    id: 'android',
    name: 'Primus Android',
    description: 'A powerful AI chat Android application that integrates multiple models',
    platform: 'Android',
    icon: Smartphone,
    os: ['Android 8+'],
    features: [
      'Material Design',
      'Widget support',
      'Google Assistant integration',
      'Dark mode',
      'Offline support',
      'Custom themes',
    ],
    downloadLinks: {
      playstore: '#',
      apk: '#',
    },
    githubStars: '1.5K',
    version: '1.9.5',
    isPopular: true,
  },
];

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Primus Clients</h1>
        <p className="text-slate-400">
          Download our native applications for desktop and mobile platforms
        </p>
      </div>

      {/* Clients Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {clients.map((client, index) => (
          <motion.div
            key={client.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card variant="gradient" className="h-full relative overflow-hidden">
              {client.isPopular && (
                <div className="absolute top-4 right-4">
                  <Badge variant="primary">
                    <Star className="w-3 h-3 mr-1" />
                    Popular
                  </Badge>
                </div>
              )}
              {client.isNew && (
                <div className="absolute top-4 right-4">
                  <Badge variant="accent">New</Badge>
                </div>
              )}

              <div className="text-center mb-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-600/20 to-orange-500/20 flex items-center justify-center mx-auto mb-4">
                  <client.icon className="w-10 h-10 text-teal-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">{client.name}</h2>
                <p className="text-slate-400 text-sm mb-4">{client.description}</p>
                <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                  <span>v{client.version}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    {client.githubStars}
                  </span>
                </div>
              </div>

              {/* OS Support */}
              <div className="mb-6">
                <p className="text-sm text-slate-400 mb-3">Supported Platforms</p>
                <div className="flex flex-wrap gap-2">
                  {client.os.map((os) => (
                    <Badge key={os} variant="default" size="sm">
                      {os}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="mb-6">
                <p className="text-sm text-slate-400 mb-3">Key Features</p>
                <ul className="space-y-2">
                  {client.features.slice(0, 4).map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-slate-300">
                      <Check className="w-4 h-4 text-teal-400 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Download Buttons */}
              <div className="space-y-2">
                {client.id === 'desktop' ? (
                  <>
                    <Button variant="primary" fullWidth leftIcon={<Monitor className="w-4 h-4" />}>
                      Download for Windows
                    </Button>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="secondary" size="sm" leftIcon={<Apple className="w-4 h-4" />}>
                        macOS
                      </Button>
                      <Button variant="secondary" size="sm" leftIcon={<Terminal className="w-4 h-4" />}>
                        Linux
                      </Button>
                    </div>
                  </>
                ) : client.id === 'ios' ? (
                  <Button variant="primary" fullWidth leftIcon={<Apple className="w-4 h-4" />}>
                    Download on App Store
                  </Button>
                ) : (
                  <>
                <Button variant="primary" fullWidth leftIcon={<Smartphone className="w-4 h-4" />}>
                  Get on Google Play
                </Button>
                    <Button variant="outline" fullWidth size="sm">
                      Download APK
                    </Button>
                  </>
                )}
                <Button variant="ghost" fullWidth size="sm" leftIcon={<ExternalLink className="w-4 h-4" />}>
                  View on GitHub
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* SDK Section */}
      <Card variant="glass">
        <div className="flex items-start gap-6">
          <div className="p-4 rounded-xl bg-purple-600/20">
            <Zap className="w-8 h-8 text-purple-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-semibold text-white mb-2">Primus SDK</h2>
            <p className="text-slate-400 mb-4">
              Official provider SDK for Primus Solutions that integrates with Vercel AI SDK. 
              Build your own applications using our powerful API.
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {['JavaScript', 'TypeScript', 'Python', 'Go', 'Rust'].map((lang) => (
                <Badge key={lang} variant="default">{lang}</Badge>
              ))}
            </div>
            <div className="flex gap-3">
              <Button variant="primary" leftIcon={<ExternalLink className="w-4 h-4" />}>
                View SDK Documentation
              </Button>
              <Button variant="outline" leftIcon={<ExternalLink className="w-4 h-4" />}>
                GitHub Repository
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Open Source Info */}
      <Card variant="bordered">
        <h2 className="text-xl font-semibold text-white mb-4">Open Source</h2>
        <p className="text-slate-400 mb-4">
          All Primus clients are open source and available on GitHub. We welcome contributions 
          from the community!
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { name: 'Desktop Client', stars: '2.5K', language: 'TypeScript' },
            { name: 'iOS App', stars: '1.8K', language: 'Swift' },
            { name: 'Android App', stars: '1.5K', language: 'Kotlin' },
          ].map((repo) => (
            <div key={repo.name} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
              <h3 className="text-white font-medium mb-2">{repo.name}</h3>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">{repo.language}</span>
                <span className="flex items-center gap-1 text-slate-300">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  {repo.stars}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

