'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Presentation,
  Plus,
  FileText,
  Image,
  Sparkles,
  Download,
  Save,
  Zap,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store/auth-store';

const templates = [
  { id: 'business', name: 'Business', color: 'from-blue-500 to-blue-700' },
  { id: 'creative', name: 'Creative', color: 'from-purple-500 to-pink-500' },
  { id: 'minimal', name: 'Minimal', color: 'from-gray-500 to-gray-700' },
  { id: 'modern', name: 'Modern', color: 'from-teal-500 to-cyan-500' },
];

export default function PresentationMakerPage() {
  const { user, updateCredits } = useAuthStore();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('business');
  const [slides, setSlides] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!title.trim() || !topic.trim()) return;
    
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const newSlides = Array.from({ length: 5 }, (_, i) => ({
      id: `slide-${i}`,
      title: `Slide ${i + 1}`,
      content: `Content for slide ${i + 1} about ${topic}`,
    }));
    
    setSlides(newSlides);
    setIsGenerating(false);
    updateCredits(-3);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-600/20">
            <Presentation className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Slides</h1>
            <p className="text-sm text-slate-400">AI-powered presentation creation</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          3 credits per presentation
        </Badge>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <Card variant="glass" className="lg:col-span-1">
          <div className="space-y-6">
            <div>
              <Input
                label="Presentation Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Presentation"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Topic</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Describe what the presentation should cover..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Template</label>
              <div className="grid grid-cols-2 gap-2">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTemplate(t.id)}
                    className={`
                      p-3 rounded-xl text-center transition-all border-2
                      ${selectedTemplate === t.id
                        ? 'border-indigo-500'
                        : 'border-slate-700'
                      }
                    `}
                  >
                    <div className={`w-full h-8 rounded-lg bg-gradient-to-r ${t.color} mb-2`} />
                    <p className="text-xs text-white">{t.name}</p>
                  </button>
                ))}
              </div>
            </div>
            <Button
              variant="primary"
              fullWidth
              onClick={handleGenerate}
              isLoading={isGenerating}
              disabled={!title.trim() || !topic.trim()}
              leftIcon={!isGenerating && <Sparkles className="w-5 h-5" />}
              className="bg-indigo-600 hover:bg-indigo-500"
            >
              {isGenerating ? 'Generating...' : 'Generate Presentation'}
            </Button>
          </div>
        </Card>

        {/* Main Editor */}
        <Card variant="glass" padding="none" className="lg:col-span-3">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="p-2 rounded-lg hover:bg-slate-700 text-slate-400">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm text-slate-400">
                Slide {currentSlide + 1} of {slides.length || 1}
              </span>
              <button className="p-2 rounded-lg hover:bg-slate-700 text-slate-400">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" leftIcon={<Save className="w-4 h-4" />}>
                Save
              </Button>
              <Button variant="primary" size="sm" leftIcon={<Download className="w-4 h-4" />}>
                Export PPTX
              </Button>
            </div>
          </div>
          <div className="p-8">
            {slides.length > 0 ? (
              <div className="aspect-video bg-gradient-to-br from-indigo-900/50 to-slate-900 rounded-xl flex items-center justify-center border border-slate-800">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white mb-4">{slides[currentSlide]?.title}</h2>
                  <p className="text-slate-400">{slides[currentSlide]?.content}</p>
                </div>
              </div>
            ) : (
              <div className="aspect-video bg-gradient-to-br from-indigo-900/50 to-slate-900 rounded-xl flex items-center justify-center border border-slate-800">
                <div className="text-center">
                  <Presentation className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No slides yet</p>
                  <p className="text-sm text-slate-500">Enter a topic and generate your presentation</p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

