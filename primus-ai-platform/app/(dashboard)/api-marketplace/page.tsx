'use client';

import React, { useState } from 'react';
import {
  Key,
  Copy,
  Check,
  Plus,
  Trash2,
  Activity,
  Code,
  Globe,
  Zap,
  CreditCard,
  BarChart,
  ArrowRight,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

const availableApis = [
  {
    id: 'text-generation',
    name: 'Text Generation API',
    description: 'Access state-of-the-art LLMs for chat, completion, and analysis.',
    price: '$0.002 / 1k tokens',
    status: 'Active',
    icon: Code,
  },
  {
    id: 'image-generation',
    name: 'Image Generation API',
    description: 'Generate high-quality images from text prompts.',
    price: '$0.04 / image',
    status: 'Active',
    icon: Zap,
  },
  {
    id: 'voice-synthesis',
    name: 'Voice Synthesis API',
    description: 'Convert text to lifelike speech with custom voices.',
    price: '$0.06 / minute',
    status: 'Beta',
    icon: Activity,
  },
];

const mockKeys = [
  { id: 'pk_live_59...', name: 'Production Key', created: '2024-12-15', lastUsed: 'Just now' },
  { id: 'pk_test_82...', name: 'Development Key', created: '2024-12-20', lastUsed: '2 hours ago' },
];

export default function ApiMarketplacePage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">API Marketplace</h1>
          <p className="text-slate-400">
            Manage your API keys and explore available endpoints.
          </p>
        </div>
        <Button variant="primary">
          <Globe className="w-4 h-4 mr-2" />
          View Documentation
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card variant="glass" padding="sm" className="relative overflow-hidden">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-teal-500/10 rounded-lg">
                <Activity className="w-5 h-5 text-teal-400" />
              </div>
              <span className="text-slate-400 text-sm">Total Requests</span>
            </div>
            <div className="text-2xl font-bold text-white">1.2M</div>
            <div className="text-xs text-teal-400 mt-1 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> +12% this month
            </div>
          </div>
        </Card>
        <Card variant="glass" padding="sm">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Key className="w-5 h-5 text-purple-400" />
              </div>
              <span className="text-slate-400 text-sm">Active Keys</span>
            </div>
            <div className="text-2xl font-bold text-white">{mockKeys.length}</div>
            <div className="text-xs text-purple-400 mt-1">2 keys in use</div>
          </div>
        </Card>
        <Card variant="glass" padding="sm">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-orange-500/10 rounded-lg">
                <CreditCard className="w-5 h-5 text-orange-400" />
              </div>
              <span className="text-slate-400 text-sm">Monthly Cost</span>
            </div>
            <div className="text-2xl font-bold text-white">$45.20</div>
            <div className="text-xs text-slate-500 mt-1">Next invoice: Jan 1st</div>
          </div>
        </Card>
      </div>

      {/* API Keys Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Your API Keys</h2>
          <Button variant="secondary" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Create New Key
          </Button>
        </div>
        <Card variant="glass" padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400">
              <thead className="bg-slate-800/50 text-slate-200 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Key Token</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4">Last Used</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {mockKeys.map((key) => (
                  <tr key={key.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{key.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <code className="bg-black/30 px-2 py-1 rounded text-teal-400 font-mono">
                          {key.id}
                        </code>
                        <button
                          onClick={() => handleCopy(key.id)}
                          className="p-1 hover:text-white transition-colors"
                        >
                          {copiedId === key.id ? (
                            <Check className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">{key.created}</td>
                    <td className="px-6 py-4">{key.lastUsed}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-red-400 hover:text-red-300 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Available APIs */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Available APIs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableApis.map((api) => (
            <Card key={api.id} variant="gradient" className="hover:border-teal-500/50 cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-lg bg-teal-500/10 text-teal-400 group-hover:bg-teal-500/20 transition-colors">
                  <api.icon className="w-6 h-6" />
                </div>
                <Badge variant={api.status === 'Active' ? 'success' : 'warning'}>
                  {api.status}
                </Badge>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{api.name}</h3>
              <p className="text-sm text-slate-400 mb-4 h-10">
                {api.description}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                <span className="text-sm text-slate-500">{api.price}</span>
                <Button variant="ghost" size="sm" className="text-teal-400 pr-0 hover:text-teal-300">
                  Subscribe <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
function TrendingUp({ className }: { className?: string }) {
  return <BarChart className={className} />;
}
