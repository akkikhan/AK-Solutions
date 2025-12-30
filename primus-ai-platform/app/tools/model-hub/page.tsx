'use client';

import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Code, 
  Image, 
  Video, 
  Mic, 
  Volume2, 
  Brain, 
  Database,
  Eye,
  Shield,
  CheckCircle,
  XCircle,
  Download,
  RefreshCw,
  Zap,
  HardDrive,
  Cpu,
  Activity,
  Search,
  Filter,
  MessageSquare,
} from 'lucide-react';

// Types
interface AIModel {
  id: string;
  name: string;
  displayName: string;
  provider: string;
  category: string[];
  size: string;
  description: string;
  isInstalled: boolean;
  license?: string;
}

interface ProviderStatus {
  ollama: boolean;
  'local-sd': boolean;
  'local-tts': boolean;
  'azure-foundry': boolean;
  huggingface: boolean;
}

interface ModelHubData {
  models: AIModel[];
  totalCount: number;
  installedCount: number;
  providerStatus: ProviderStatus;
  recommendations: {
    chat?: AIModel;
    code?: AIModel;
    vision?: AIModel;
    imageGen?: AIModel;
    embedding?: AIModel;
  };
}

// Category icons
const getCategoryIcon = (category: string) => {
  const icons: Record<string, React.ReactNode> = {
    'chat': <MessageSquare className="w-4 h-4" />,
    'code': <Code className="w-4 h-4" />,
    'vision': <Eye className="w-4 h-4" />,
    'image-gen': <Image className="w-4 h-4" />,
    'video-gen': <Video className="w-4 h-4" />,
    'voice-tts': <Volume2 className="w-4 h-4" />,
    'voice-stt': <Mic className="w-4 h-4" />,
    'embedding': <Database className="w-4 h-4" />,
    'reasoning': <Brain className="w-4 h-4" />,
    'uncensored': <Shield className="w-4 h-4" />,
  };
  return icons[category] || <Bot className="w-4 h-4" />;
};

// Provider colors
const getProviderColor = (provider: string) => {
  const colors: Record<string, string> = {
    'ollama': 'bg-cyan-500',
    'azure-foundry': 'bg-blue-500',
    'huggingface': 'bg-yellow-500',
    'local-sd': 'bg-purple-500',
    'local-tts': 'bg-green-500',
  };
  return colors[provider] || 'bg-gray-500';
};

export default function ModelHubPage() {
  const [data, setData] = useState<ModelHubData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [showInstalledOnly, setShowInstalledOnly] = useState(false);

  // Fetch models
  const fetchModels = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/models');
      if (!response.ok) throw new Error('Failed to fetch models');
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  // Filter models
  const filteredModels = data?.models.filter(model => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!model.displayName.toLowerCase().includes(query) &&
          !model.description.toLowerCase().includes(query) &&
          !model.name.toLowerCase().includes(query)) {
        return false;
      }
    }
    
    // Category filter
    if (selectedCategory !== 'all' && !model.category.includes(selectedCategory)) {
      return false;
    }
    
    // Provider filter
    if (selectedProvider !== 'all' && model.provider !== selectedProvider) {
      return false;
    }
    
    // Installed filter
    if (showInstalledOnly && !model.isInstalled) {
      return false;
    }
    
    return true;
  }) || [];

  // Categories list
  const categories = [
    { id: 'all', name: 'All', icon: <Bot className="w-4 h-4" /> },
    { id: 'chat', name: 'Chat', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'code', name: 'Code', icon: <Code className="w-4 h-4" /> },
    { id: 'vision', name: 'Vision', icon: <Eye className="w-4 h-4" /> },
    { id: 'image-gen', name: 'Image', icon: <Image className="w-4 h-4" /> },
    { id: 'embedding', name: 'Embedding', icon: <Database className="w-4 h-4" /> },
    { id: 'reasoning', name: 'Reasoning', icon: <Brain className="w-4 h-4" /> },
    { id: 'uncensored', name: 'Uncensored', icon: <Shield className="w-4 h-4" /> },
  ];

  const providers = [
    { id: 'all', name: 'All Providers' },
    { id: 'ollama', name: 'Ollama' },
    { id: 'local-sd', name: 'Local SD' },
    { id: 'azure-foundry', name: 'Azure Foundry' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading Model Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Zap className="w-8 h-8 text-cyan-400" />
                Primus AI Model Hub
              </h1>
              <p className="text-slate-400 mt-1">
                Universal AI Model Management - {data?.installedCount || 0} of {data?.totalCount || 0} models installed
              </p>
            </div>
            <button
              onClick={fetchModels}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>

          {/* Provider Status Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            {Object.entries(data?.providerStatus || {}).map(([provider, isOnline]) => (
              <div
                key={provider}
                className={`p-4 rounded-xl border ${
                  isOnline 
                    ? 'bg-emerald-500/10 border-emerald-500/30' 
                    : 'bg-red-500/10 border-red-500/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white capitalize">
                    {provider.replace('-', ' ')}
                  </span>
                  {isOnline ? (
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                </div>
                <p className={`text-xs mt-1 ${isOnline ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isOnline ? 'Online' : 'Offline'}
                </p>
              </div>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-cyan-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {cat.icon}
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Provider Filter */}
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              {providers.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            {/* Installed Only Toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showInstalledOnly}
                onChange={(e) => setShowInstalledOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500"
              />
              <span className="text-slate-300 text-sm">Installed Only</span>
            </label>
          </div>
        </div>

        {/* Models Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModels.map(model => (
            <div
              key={model.id}
              className={`p-4 rounded-xl border transition-all hover:scale-[1.02] ${
                model.isInstalled
                  ? 'bg-slate-800/80 border-slate-700 hover:border-cyan-500/50'
                  : 'bg-slate-800/40 border-slate-700/50 opacity-75'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${model.isInstalled ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                  <h3 className="font-semibold text-white">{model.displayName}</h3>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded ${getProviderColor(model.provider)} text-white`}>
                  {model.provider}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                {model.description}
              </p>

              {/* Categories */}
              <div className="flex flex-wrap gap-1 mb-3">
                {model.category.map(cat => (
                  <span
                    key={cat}
                    className="flex items-center gap-1 text-xs px-2 py-0.5 bg-slate-700 text-slate-300 rounded"
                  >
                    {getCategoryIcon(cat)}
                    {cat}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <HardDrive className="w-4 h-4" />
                  {model.size}
                </div>
                
                {model.isInstalled ? (
                  <span className="flex items-center gap-1 text-sm text-emerald-400">
                    <CheckCircle className="w-4 h-4" />
                    Installed
                  </span>
                ) : (
                  <button className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300">
                    <Download className="w-4 h-4" />
                    Install
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredModels.length === 0 && (
          <div className="text-center py-12">
            <Bot className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No models found</h3>
            <p className="text-slate-400">Try adjusting your filters or search query</p>
          </div>
        )}

        {/* Recommendations Section */}
        {data?.recommendations && (
          <div className="mt-8 p-6 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl border border-cyan-500/20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-cyan-400" />
              Recommended Models
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {data.recommendations.chat && (
                <div className="p-3 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Best for Chat</p>
                  <p className="text-white font-medium">{data.recommendations.chat.displayName}</p>
                </div>
              )}
              {data.recommendations.code && (
                <div className="p-3 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Best for Code</p>
                  <p className="text-white font-medium">{data.recommendations.code.displayName}</p>
                </div>
              )}
              {data.recommendations.vision && (
                <div className="p-3 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Best for Vision</p>
                  <p className="text-white font-medium">{data.recommendations.vision.displayName}</p>
                </div>
              )}
              {data.recommendations.imageGen && (
                <div className="p-3 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-slate-400 mb-1">Best for Images</p>
                  <p className="text-white font-medium">{data.recommendations.imageGen.displayName}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}





