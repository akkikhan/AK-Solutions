'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, RefreshCw, Cpu } from 'lucide-react';

interface ProviderStatus {
  name: string;
  available: boolean;
  models: string[];
  defaultModel: string | null;
  lastChecked: string;
  error?: string;
}

interface ProvidersStatusResponse {
  providers: ProviderStatus[];
  primaryProvider: string | null;
  timestamp: string;
}

export function ProviderStatusBadge() {
  const [status, setStatus] = useState<ProvidersStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/providers/status');
      if (!response.ok) throw new Error('Failed to fetch status');
      const data = await response.json();
      setStatus(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    // Refresh every 30 seconds
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !status) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-full text-sm">
        <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
        <span className="text-gray-400">Checking...</span>
      </div>
    );
  }

  if (error || !status) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-red-900/50 rounded-full text-sm">
        <XCircle className="w-4 h-4 text-red-400" />
        <span className="text-red-400">Error</span>
      </div>
    );
  }

  const availableCount = status.providers.filter(p => p.available).length;
  const totalCount = status.providers.length;

  if (availableCount === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-red-900/50 rounded-full text-sm cursor-pointer group relative">
        <XCircle className="w-4 h-4 text-red-400" />
        <span className="text-red-400">No AI Available</span>
        <ProviderTooltip status={status} />
      </div>
    );
  }

  if (availableCount < totalCount) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-900/50 rounded-full text-sm cursor-pointer group relative">
        <AlertCircle className="w-4 h-4 text-yellow-400" />
        <span className="text-yellow-400">{status.primaryProvider}</span>
        <ProviderTooltip status={status} />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-green-900/50 rounded-full text-sm cursor-pointer group relative">
      <CheckCircle className="w-4 h-4 text-green-400" />
      <span className="text-green-400">{status.primaryProvider}</span>
      <ProviderTooltip status={status} />
    </div>
  );
}

function ProviderTooltip({ status }: { status: ProvidersStatusResponse }) {
  return (
    <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-gray-900 border border-gray-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
      <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
        <Cpu className="w-4 h-4" />
        AI Providers
      </h4>
      <div className="space-y-2">
        {status.providers.map((provider) => (
          <div key={provider.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              {provider.available ? (
                <CheckCircle className="w-3 h-3 text-green-400" />
              ) : (
                <XCircle className="w-3 h-3 text-red-400" />
              )}
              <span className="capitalize text-gray-300">{provider.name}</span>
            </div>
            {provider.available && provider.defaultModel && (
              <span className="text-gray-500 truncate max-w-[100px]">
                {provider.defaultModel}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 pt-2 border-t border-gray-700 text-xs text-gray-500">
        Updated: {new Date(status.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
}

export function ProviderStatusCard() {
  const [status, setStatus] = useState<ProvidersStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch('/api/providers/status');
        if (response.ok) {
          setStatus(await response.json());
        }
      } catch (err) {
        console.error('Failed to fetch provider status:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <div className="animate-pulse flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-700 rounded-lg"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-700 rounded w-24 mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-32"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="bg-red-900/20 rounded-xl p-4 border border-red-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-900/50 rounded-lg flex items-center justify-center">
            <XCircle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h3 className="font-medium text-red-400">Service Unavailable</h3>
            <p className="text-sm text-red-400/70">Could not check AI status</p>
          </div>
        </div>
      </div>
    );
  }

  const availableProviders = status.providers.filter(p => p.available);

  return (
    <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-purple-400" />
          AI Providers
        </h3>
        <span className="text-xs text-gray-500">
          {availableProviders.length}/{status.providers.length} online
        </span>
      </div>
      
      <div className="space-y-3">
        {status.providers.map((provider) => (
          <div 
            key={provider.name}
            className={`flex items-center justify-between p-2 rounded-lg ${
              provider.available 
                ? 'bg-green-900/20 border border-green-800/50' 
                : 'bg-gray-900/50 border border-gray-700/50'
            }`}
          >
            <div className="flex items-center gap-2">
              {provider.available ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <XCircle className="w-4 h-4 text-gray-500" />
              )}
              <span className={`font-medium capitalize ${
                provider.available ? 'text-white' : 'text-gray-500'
              }`}>
                {provider.name}
              </span>
            </div>
            
            {provider.available && (
              <div className="text-right">
                <span className="text-xs text-gray-400 block">
                  {provider.models.length} models
                </span>
                {provider.defaultModel && (
                  <span className="text-xs text-purple-400">
                    {provider.defaultModel.split(':')[0]}
                  </span>
                )}
              </div>
            )}
            
            {!provider.available && provider.error && (
              <span className="text-xs text-red-400 truncate max-w-[150px]">
                {provider.error}
              </span>
            )}
          </div>
        ))}
      </div>
      
      {status.primaryProvider && (
        <div className="mt-4 pt-3 border-t border-gray-700">
          <p className="text-xs text-gray-400">
            Active: <span className="text-purple-400 capitalize">{status.primaryProvider}</span>
          </p>
        </div>
      )}
    </div>
  );
}








