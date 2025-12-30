'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PenTool,
  Eraser,
  Save,
  Download,
  RefreshCw,
  Sparkles,
  Zap,
  Type,
  Shapes,
  Image as ImageIcon,
  Undo,
  Redo,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

const drawingTools = [
  { id: 'pen', name: 'Pen', icon: PenTool },
  { id: 'eraser', name: 'Eraser', icon: Eraser },
  { id: 'text', name: 'Text', icon: Type },
  { id: 'shapes', name: 'Shapes', icon: Shapes },
];

export default function WhiteboardPage() {
  const { user, updateCredits } = useAuthStore();
  const [selectedTool, setSelectedTool] = useState('pen');
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleAIGenerate = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsGenerating(false);
    updateCredits(-3);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-600/20">
            <PenTool className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Whiteboard</h1>
            <p className="text-sm text-slate-400">AI-powered whiteboard and sketching</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          3 credits per generation
        </Badge>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Toolbar */}
        <Card variant="glass" className="lg:col-span-1">
          <h3 className="text-sm font-semibold text-slate-400 mb-4">Tools</h3>
          <div className="space-y-2">
            {drawingTools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => setSelectedTool(tool.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all
                  ${selectedTool === tool.id
                    ? 'bg-teal-600/20 text-teal-400 border border-teal-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }
                `}
              >
                <tool.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{tool.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-800">
            <h3 className="text-sm font-semibold text-slate-400 mb-4">AI Actions</h3>
            <Button
              variant="primary"
              fullWidth
              onClick={handleAIGenerate}
              isLoading={isGenerating}
              leftIcon={!isGenerating && <Sparkles className="w-4 h-4" />}
              size="sm"
            >
              {isGenerating ? 'Generating...' : 'Generate Sketch'}
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-800 space-y-2">
            <Button variant="secondary" fullWidth size="sm" leftIcon={<Undo className="w-4 h-4" />}>
              Undo
            </Button>
            <Button variant="secondary" fullWidth size="sm" leftIcon={<Redo className="w-4 h-4" />}>
              Redo
            </Button>
            <Button variant="secondary" fullWidth size="sm" leftIcon={<RefreshCw className="w-4 h-4" />}>
              Clear
            </Button>
            <Button variant="primary" fullWidth size="sm" leftIcon={<Download className="w-4 h-4" />}>
              Export
            </Button>
          </div>
        </Card>

        {/* Canvas */}
        <Card variant="glass" padding="none" className="lg:col-span-3">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-white font-medium">Canvas</h3>
            <div className="flex items-center gap-2">
              <Badge variant="default" size="sm">1920x1080</Badge>
            </div>
          </div>
          <div className="relative bg-slate-900 aspect-video">
            <canvas
              ref={canvasRef}
              className="w-full h-full cursor-crosshair"
              style={{ background: 'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)', backgroundSize: '20px 20px' }}
            />
            {isGenerating && (
              <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
                <div className="text-center">
                  <Sparkles className="w-12 h-12 text-blue-400 mx-auto mb-3 animate-pulse" />
                  <p className="text-slate-300">AI is generating your sketch...</p>
                </div>
              </div>
            )}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-slate-800/90 backdrop-blur rounded-lg p-3">
                <p className="text-xs text-slate-400 text-center">
                  Start drawing or use AI to generate sketches from descriptions
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

