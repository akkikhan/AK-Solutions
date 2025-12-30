'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Key,
  Plus,
  Copy,
  Check,
  Trash2,
  Eye,
  EyeOff,
  Calendar,
  Zap,
  Clock,
  AlertCircle,
  ExternalLink,
  BookOpen,
  Calculator,
  DollarSign,
  Monitor,
  HelpCircle,
  MessageCircle,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { APIKey } from '@/lib/types/api-key';

// Mock API Keys
const mockAPIKeys: APIKey[] = [
  {
    id: 'key-1',
    name: 'Production API Key',
    key: 'pk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    createdAt: new Date('2024-01-15'),
    expiresAt: null, // Eternal
    quota: null, // Unlimited
    dailyQuota: null, // Unlimited
    usedQuota: 0,
    usedDailyQuota: 0,
    isActive: true,
    lastUsed: new Date(),
  },
  {
    id: 'key-2',
    name: 'Development Key',
    key: 'pk_test_yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy',
    createdAt: new Date('2024-12-01'),
    expiresAt: new Date('2025-01-01'),
    quota: 10000,
    dailyQuota: 1000,
    usedQuota: 2500,
    usedDailyQuota: 150,
    isActive: true,
  },
];

export default function APIKeysPage() {
  const [apiKeys, setApiKeys] = useState<APIKey[]>(mockAPIKeys);
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    expiresAt: null as Date | null,
    quota: null as number | null,
    dailyQuota: null as number | null,
    quotaUnlimited: true,
    dailyQuotaUnlimited: true,
    expirationType: 'eternal' as 'eternal' | '1month' | '1day' | '1hour' | 'custom',
  });

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleKeyVisibility = (id: string) => {
    const newVisible = new Set(visibleKeys);
    if (newVisible.has(id)) {
      newVisible.delete(id);
    } else {
      newVisible.add(id);
    }
    setVisibleKeys(newVisible);
  };

  const generateAPIKey = (): string => {
    const prefix = formData.name.toLowerCase().includes('test') ? 'pk_test_' : 'pk_live_';
    const random = Array.from({ length: 32 }, () => 
      Math.random().toString(36).charAt(2)
    ).join('');
    return prefix + random;
  };

  const handleCreateKey = () => {
    if (!formData.name.trim()) {
      alert('Please enter an API name');
      return;
    }

    let expiresAt: Date | null = null;
    if (formData.expirationType === '1month') {
      expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    } else if (formData.expirationType === '1day') {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 1);
    } else if (formData.expirationType === '1hour') {
      expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 1);
    } else if (formData.expirationType === 'custom' && formData.expiresAt) {
      expiresAt = formData.expiresAt;
    }

    const newKey: APIKey = {
      id: `key-${Date.now()}`,
      name: formData.name,
      key: generateAPIKey(),
      createdAt: new Date(),
      expiresAt,
      quota: formData.quotaUnlimited ? null : formData.quota,
      dailyQuota: formData.dailyQuotaUnlimited ? null : formData.dailyQuota,
      usedQuota: 0,
      usedDailyQuota: 0,
      isActive: true,
    };

    setApiKeys([...apiKeys, newKey]);
    setShowAddForm(false);
    setFormData({
      name: '',
      expiresAt: null,
      quota: null,
      dailyQuota: null,
      quotaUnlimited: true,
      dailyQuotaUnlimited: true,
      expirationType: 'eternal',
    });
  };

  const handleDeleteKey = (id: string) => {
    if (confirm('Are you sure you want to delete this API key?')) {
      setApiKeys(apiKeys.filter(key => key.id !== id));
    }
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return 'Never';
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getExpirationDate = (type: string): Date | null => {
    if (type === 'eternal') return null;
    const date = new Date();
    if (type === '1month') date.setMonth(date.getMonth() + 1);
    else if (type === '1day') date.setDate(date.getDate() + 1);
    else if (type === '1hour') date.setHours(date.getHours() + 1);
    return date;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">API Keys</h1>
          <p className="text-slate-400">
            Manage your API keys for accessing Primus Solutions APIs
          </p>
        </div>
        <Button 
          variant="primary" 
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setShowAddForm(!showAddForm)}
        >
          Add API Key
        </Button>
      </div>

      {/* Dashboard Overview */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card variant="gradient">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Balance</p>
              <p className="text-2xl font-bold text-white">0.00 PTC</p>
            </div>
            <Button variant="primary" size="sm">Go Top Up</Button>
          </div>
        </Card>
        <Card variant="glass">
          <div>
            <p className="text-sm text-slate-400 mb-1">Price</p>
            <Button variant="outline" size="sm" fullWidth>View Price</Button>
          </div>
        </Card>
        <Card variant="glass">
          <div>
            <p className="text-sm text-slate-400 mb-1">API Base URL</p>
            <code className="text-sm text-white font-mono">https://api.primussolutions.ai</code>
          </div>
        </Card>
        <Card variant="glass">
          <div>
            <p className="text-sm text-slate-400 mb-1">API Documentation</p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" leftIcon={<BookOpen className="w-3 h-3" />}>
                Tutorial
              </Button>
              <Button variant="ghost" size="sm" leftIcon={<Calculator className="w-3 h-3" />}>
                Calculator
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Features Banner */}
      <Card variant="bordered" className="bg-yellow-900/20 border-yellow-700/50">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-yellow-200">
              <strong>Features:</strong> Primus Solutions aims to provide a friendly API platform for novice users and developers, 
              offering pay-as-you-go services to simplify the development process. Our APIs are designed to be easy to integrate 
              and use, with comprehensive documentation and support.{' '}
              <button className="text-yellow-400 hover:underline">Read All</button>
            </p>
          </div>
        </div>
      </Card>

      {/* Add API Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card variant="bordered" className="border-teal-500/50">
            <h2 className="text-xl font-semibold text-white mb-6">Add API Key</h2>
            
            <div className="space-y-6">
              {/* API Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  * API Name
                </label>
                <Input
                  placeholder="API Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              {/* Expired Time */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Expired Time
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <Input
                      type="datetime-local"
                      value={formData.expirationType === 'custom' && formData.expiresAt 
                        ? formData.expiresAt.toISOString().slice(0, 16)
                        : formData.expirationType !== 'eternal' && formData.expirationType !== 'custom'
                        ? getExpirationDate(formData.expirationType)?.toISOString().slice(0, 16) || ''
                        : ''
                      }
                      onChange={(e) => {
                        if (e.target.value) {
                          setFormData({ 
                            ...formData, 
                            expiresAt: new Date(e.target.value),
                            expirationType: 'custom'
                          });
                        }
                      }}
                      leftIcon={<Calendar className="w-5 h-5" />}
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {['eternal', '1month', '1day', '1hour'].map((type) => (
                      <Button
                        key={type}
                        variant={formData.expirationType === type ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() => {
                          setFormData({ 
                            ...formData, 
                            expirationType: type as any,
                            expiresAt: getExpirationDate(type)
                          });
                        }}
                      >
                        {type === 'eternal' ? 'Eternal' : 
                         type === '1month' ? '1 Month' :
                         type === '1day' ? '1 Day' : '1 Hour'}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quota */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-slate-300">
                    Quota?
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-400">Unlimited</span>
                    <button
                      onClick={() => setFormData({ ...formData, quotaUnlimited: !formData.quotaUnlimited })}
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        formData.quotaUnlimited ? 'bg-teal-600' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          formData.quotaUnlimited ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                {!formData.quotaUnlimited && (
                  <Input
                    type="number"
                    placeholder="Please enter the quota limit"
                    value={formData.quota || ''}
                    onChange={(e) => setFormData({ ...formData, quota: e.target.value ? Number(e.target.value) : null })}
                    rightIcon={<span className="text-slate-400 text-sm">PTC</span>}
                  />
                )}
              </div>

              {/* Daily Quota */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-slate-300">
                    Daily Quota?
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-400">Unlimited</span>
                    <button
                      onClick={() => setFormData({ ...formData, dailyQuotaUnlimited: !formData.dailyQuotaUnlimited })}
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        formData.dailyQuotaUnlimited ? 'bg-teal-600' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          formData.dailyQuotaUnlimited ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                {!formData.dailyQuotaUnlimited && (
                  <Input
                    type="number"
                    placeholder="Please enter the quota limit"
                    value={formData.dailyQuota || ''}
                    onChange={(e) => setFormData({ ...formData, dailyQuota: e.target.value ? Number(e.target.value) : null })}
                    rightIcon={<span className="text-slate-400 text-sm">PTC</span>}
                  />
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button variant="primary" onClick={handleCreateKey} fullWidth>
                  Create API Key
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* API Keys List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Your API Keys</h2>
        {apiKeys.length === 0 ? (
          <Card variant="glass">
            <div className="text-center py-12">
              <Key className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 mb-4">No API keys yet</p>
              <Button variant="primary" onClick={() => setShowAddForm(true)}>
                Create Your First API Key
              </Button>
            </div>
          </Card>
        ) : (
          apiKeys.map((apiKey, index) => (
            <motion.div
              key={apiKey.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card variant="glass" className="hover:border-teal-500/30 transition-colors">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-white">{apiKey.name}</h3>
                        {apiKey.isActive ? (
                          <Badge variant="success" size="sm">Active</Badge>
                        ) : (
                          <Badge variant="warning" size="sm">Inactive</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <span>Created: {formatDate(apiKey.createdAt)}</span>
                        {apiKey.lastUsed && (
                          <span>Last used: {formatDate(apiKey.lastUsed)}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleKeyVisibility(apiKey.id)}
                        className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                      >
                        {visibleKeys.has(apiKey.id) ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleCopy(apiKey.key, apiKey.id)}
                        className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                      >
                        {copiedId === apiKey.id ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDeleteKey(apiKey.id)}
                        className="p-2 rounded-lg hover:bg-red-900/30 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* API Key */}
                  <div className="bg-slate-900 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <code className="text-sm font-mono text-slate-300 flex-1">
                        {visibleKeys.has(apiKey.id) ? apiKey.key : '••••••••••••••••••••••••••••'}
                      </code>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid md:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
                    <div>
                      <p className="text-xs text-slate-400 mb-1">Expires</p>
                      <p className="text-sm text-white">{formatDate(apiKey.expiresAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-1">Quota</p>
                      <div className="text-sm text-white">
                        {apiKey.quota === null ? (
                          'Unlimited'
                        ) : (
                          <>
                            {apiKey.usedQuota.toLocaleString()} / {apiKey.quota.toLocaleString()} PTC
                            <div className="w-full bg-slate-800 rounded-full h-2 mt-1">
                              <div
                                className="bg-teal-600 h-2 rounded-full"
                                style={{ width: `${Math.min((apiKey.usedQuota / apiKey.quota) * 100, 100)}%` }}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-1">Daily Quota</p>
                      <div className="text-sm text-white">
                        {apiKey.dailyQuota === null ? (
                          'Unlimited'
                        ) : (
                          <>
                            {apiKey.usedDailyQuota.toLocaleString()} / {apiKey.dailyQuota.toLocaleString()} PTC
                            <div className="w-full bg-slate-800 rounded-full h-2 mt-1">
                              <div
                                className="bg-purple-600 h-2 rounded-full"
                                style={{ width: `${Math.min((apiKey.usedDailyQuota / apiKey.dailyQuota) * 100, 100)}%` }}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed right-6 bottom-6 flex flex-col gap-3 z-50">
        <Button
          variant="primary"
          size="sm"
          className="rounded-full w-12 h-12 p-0 shadow-lg"
          title="Contact Us"
        >
          <MessageCircle className="w-5 h-5" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full w-12 h-12 p-0 shadow-lg"
          title="Price List"
        >
          <DollarSign className="w-5 h-5" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full w-12 h-12 p-0 shadow-lg"
          title="Token Calculator"
        >
          <Calculator className="w-5 h-5" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full w-12 h-12 p-0 shadow-lg"
          title="Client"
        >
          <Monitor className="w-5 h-5" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full w-12 h-12 p-0 shadow-lg"
          title="Help Center"
        >
          <HelpCircle className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

