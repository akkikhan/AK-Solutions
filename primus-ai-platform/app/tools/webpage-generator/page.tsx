'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Globe,
  Sparkles,
  Download,
  Eye,
  Code,
  Zap,
  Loader2,
  Palette,
  Layout,
  Smartphone,
  Monitor,
  User,
  FileText,
  Briefcase,
  ShoppingBag,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

const websiteTypes = [
  { id: 'landing', name: 'Landing Page', icon: Globe },
  { id: 'portfolio', name: 'Portfolio', icon: User },
  { id: 'blog', name: 'Blog', icon: FileText },
  { id: 'business', name: 'Business', icon: Briefcase },
  { id: 'ecommerce', name: 'E-commerce', icon: ShoppingBag },
];

const styles = [
  { id: 'modern', name: 'Modern', color: 'from-blue-500 to-purple-500' },
  { id: 'minimal', name: 'Minimal', color: 'from-gray-500 to-gray-700' },
  { id: 'creative', name: 'Creative', color: 'from-pink-500 to-orange-500' },
  { id: 'professional', name: 'Professional', color: 'from-teal-500 to-blue-500' },
];

export default function WebpageGeneratorPage() {
  const { user, updateCredits } = useAuthStore();
  const [prompt, setPrompt] = useState('');
  const [selectedType, setSelectedType] = useState('landing');
  const [selectedStyle, setSelectedStyle] = useState('modern');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPages, setGeneratedPages] = useState<any[]>([]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    const newPage = {
      id: `page-${Date.now()}`,
      prompt,
      type: selectedType,
      style: selectedStyle,
      createdAt: new Date(),
    };
    
    setGeneratedPages([newPage, ...generatedPages]);
    setIsGenerating(false);
    updateCredits(-5);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-600/20">
            <Globe className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Web Page Generator</h1>
            <p className="text-sm text-slate-400">Create web pages easily without programming</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          5 credits per page
        </Badge>
      </div>

      {/* Generation Panel */}
      <Card variant="glass">
        <div className="space-y-6">
          {/* Prompt */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Describe your website
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A modern portfolio website for a graphic designer with dark theme, showcasing projects, about section, and contact form..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Website Type */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Website Type</label>
            <div className="grid sm:grid-cols-5 gap-2">
              {websiteTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`
                    p-4 rounded-xl text-center transition-all
                    ${selectedType === type.id
                      ? 'bg-indigo-600/20 border-2 border-indigo-500'
                      : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-700'
                    }
                  `}
                >
                  <type.icon className={`w-6 h-6 mx-auto mb-2 ${
                    selectedType === type.id ? 'text-indigo-400' : 'text-slate-400'
                  }`} />
                  <p className="text-xs text-white">{type.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Design Style</label>
            <div className="grid sm:grid-cols-4 gap-2">
              {styles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`
                    p-4 rounded-xl text-center transition-all border-2
                    ${selectedStyle === style.id
                      ? 'border-indigo-500'
                      : 'border-slate-700 hover:border-slate-600'
                    }
                  `}
                >
                  <div className={`w-full h-12 rounded-lg bg-gradient-to-r ${style.color} mb-2`} />
                  <p className="text-xs text-white">{style.name}</p>
                </button>
              ))}
            </div>
          </div>

          <Button
            variant="primary"
            fullWidth
            onClick={handleGenerate}
            isLoading={isGenerating}
            disabled={!prompt.trim()}
            leftIcon={!isGenerating && <Sparkles className="w-5 h-5" />}
            className="bg-indigo-600 hover:bg-indigo-500"
          >
            {isGenerating ? 'Generating Website...' : 'Generate Website'}
          </Button>
        </div>
      </Card>

      {/* Generated Pages */}
      {generatedPages.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Generated Websites</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {generatedPages.map((page) => (
              <Card key={page.id} variant="glass" className="group cursor-pointer">
                <div className="aspect-video bg-gradient-to-br from-indigo-900/50 to-slate-900 rounded-lg mb-4 flex items-center justify-center">
                  <div className="text-center">
                    <Globe className="w-12 h-12 text-indigo-400 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">{page.type}</p>
                  </div>
                </div>
                <p className="text-sm text-white line-clamp-2 mb-3">{page.prompt}</p>
                <div className="flex items-center justify-between">
                  <Badge variant="default" size="sm">{page.style}</Badge>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Code className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

