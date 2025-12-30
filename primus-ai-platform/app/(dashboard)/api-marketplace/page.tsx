'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code,
  Search,
  Copy,
  Check,
  ExternalLink,
  Key,
  Zap,
  FileText,
  Lock,
  Globe,
  Terminal,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { mockAPIProducts, apiCategories } from '@/lib/mock-data/api-products';

export default function APIMarketplacePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);

  const filteredAPIs = mockAPIProducts.filter((api) => {
    const matchesSearch = api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          api.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || api.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const mockApiKey = 'pk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">API Marketplace</h1>
          <p className="text-slate-400">
            Integrate powerful AI capabilities into your applications
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" leftIcon={<BookOpen className="w-4 h-4" />}>
            Documentation
          </Button>
          <Button variant="primary" leftIcon={<Key className="w-4 h-4" />}>
            Get API Key
          </Button>
        </div>
      </div>

      {/* API Key Card */}
      <Card variant="gradient" className="relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-teal-600/20">
              <Key className="w-6 h-6 text-teal-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Your API Key</h3>
              <p className="text-sm text-slate-400">Use this key to authenticate your API requests</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg font-mono text-sm">
              <span className="text-slate-300">
                {showApiKey ? mockApiKey : '••••••••••••••••••••••••••••'}
              </span>
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="text-slate-400 hover:text-white"
              >
                {showApiKey ? <Lock className="w-4 h-4" /> : <Key className="w-4 h-4" />}
              </button>
              <button
                onClick={() => handleCopy(mockApiKey, 'api-key')}
                className="text-slate-400 hover:text-white"
              >
                {copiedId === 'api-key' ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      </Card>

      {/* Quick Start */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card variant="glass" className="hover:border-teal-500/50 transition-colors cursor-pointer">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-blue-600/20 text-blue-400">
              <Terminal className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">Quick Start</h3>
              <p className="text-sm text-slate-400">Get up and running in 5 minutes</p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="hover:border-teal-500/50 transition-colors cursor-pointer">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-purple-600/20 text-purple-400">
              <Code className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">SDK Libraries</h3>
              <p className="text-sm text-slate-400">Python, Node.js, and more</p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="hover:border-teal-500/50 transition-colors cursor-pointer">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-orange-600/20 text-orange-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">API Reference</h3>
              <p className="text-sm text-slate-400">Complete endpoint documentation</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search APIs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-5 h-5" />}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {apiCategories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`
                px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all
                ${selectedCategory === category
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }
              `}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* API List */}
      <div className="space-y-4">
        {filteredAPIs.map((api, index) => (
          <motion.div
            key={api.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card variant="glass" className="hover:border-teal-500/30 transition-colors">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-white">{api.name}</h3>
                    <Badge variant="primary" size="sm">{api.category}</Badge>
                    {api.isAvailable && (
                      <Badge variant="success" size="sm">
                        <Globe className="w-3 h-3 mr-1" />
                        Available
                      </Badge>
                    )}
                  </div>
                  <p className="text-slate-400 text-sm mb-3">{api.description}</p>
                  <div className="flex items-center gap-4">
                    <code className="px-3 py-1 bg-slate-800 rounded-lg text-sm">
                      <span className="text-teal-400">{api.method}</span>
                      <span className="text-slate-400 ml-2">{api.endpoint}</span>
                    </code>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <div className="text-right">
                    <p className="text-sm text-slate-400">Pricing</p>
                    <p className="text-lg font-semibold text-white">
                      {api.pricing.perRequest ? (
                        <>${api.pricing.perRequest}<span className="text-sm text-slate-400">/request</span></>
                      ) : (
                        <>${api.pricing.perThousandTokens}<span className="text-sm text-slate-400">/1K tokens</span></>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <FileText className="w-4 h-4 mr-1" />
                      Docs
                    </Button>
                    <Button variant="secondary" size="sm">
                      Try it
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Code Example */}
      <Card variant="bordered">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Example</h3>
        <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex gap-2">
              <button className="px-3 py-1 rounded bg-teal-600/20 text-teal-400 text-sm">Python</button>
              <button className="px-3 py-1 rounded text-slate-400 hover:text-white text-sm">Node.js</button>
              <button className="px-3 py-1 rounded text-slate-400 hover:text-white text-sm">cURL</button>
            </div>
            <button
              onClick={() => handleCopy('import requests...', 'code')}
              className="text-slate-400 hover:text-white"
            >
              {copiedId === 'code' ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
          <pre className="text-sm font-mono">
            <code className="text-slate-300">
{`import requests

response = requests.post(
    "https://api.primussolutions.ai/v1/chat/completions",
    headers={
        "Authorization": "Bearer YOUR_API_KEY",
        "Content-Type": "application/json"
    },
    json={
        "model": "primus-gpt-4",
        "messages": [
            {"role": "user", "content": "Hello, Primus!"}
        ]
    }
)

print(response.json())`}
            </code>
          </pre>
        </div>
      </Card>
    </div>
  );
}

