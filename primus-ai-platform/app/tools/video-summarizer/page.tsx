'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Upload,
  Play,
  Download,
  Sparkles,
  Zap,
  Loader2,
  Video,
  Clock,
  CheckCircle,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store/auth-store';

export default function VideoSummarizerPage() {
  const { user, updateCredits } = useAuthStore();
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [summary, setSummary] = useState('');
  const [keyMoments, setKeyMoments] = useState<string[]>([]);

  const handleProcess = async () => {
    if (!videoFile && !videoUrl.trim()) return;
    
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setSummary('This video discusses the main topic with several key points. The presenter covers important concepts and provides examples throughout the duration.');
    setKeyMoments([
      '0:15 - Introduction to the topic',
      '2:30 - Main concept explained',
      '5:45 - Examples provided',
      '8:20 - Key takeaways',
    ]);
    
    setIsProcessing(false);
    updateCredits(-3);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-600/20">
            <FileText className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Video Summarizer</h1>
            <p className="text-sm text-slate-400">One-click summary of video content</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          3 credits per video
        </Badge>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input */}
        <Card variant="glass">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Upload Video or Enter URL
              </label>
              <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-blue-500 transition-colors mb-4">
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="video-upload"
                />
                <label htmlFor="video-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-white font-medium mb-1">Click to upload video</p>
                  <p className="text-sm text-slate-400">or drag and drop</p>
                </label>
              </div>
              {videoFile && (
                <div className="p-3 bg-slate-800 rounded-lg flex items-center gap-3">
                  <Video className="w-5 h-5 text-blue-400" />
                  <div className="flex-1">
                    <p className="text-sm text-white">{videoFile.name}</p>
                    <p className="text-xs text-slate-400">
                      {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              )}
              <div className="relative mt-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-slate-900 text-slate-500">or</span>
                </div>
              </div>
              <Input
                placeholder="Enter video URL (YouTube, Vimeo, etc.)"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="mt-4"
              />
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={handleProcess}
              isLoading={isProcessing}
              disabled={!videoFile && !videoUrl.trim()}
              leftIcon={!isProcessing && <Sparkles className="w-5 h-5" />}
              className="bg-blue-600 hover:bg-blue-500"
            >
              {isProcessing ? 'Processing Video...' : 'Generate Summary'}
            </Button>
          </div>
        </Card>

        {/* Results */}
        <Card variant="glass">
          <h3 className="text-lg font-semibold text-white mb-4">Summary</h3>
          {isProcessing ? (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
              <p className="text-slate-400">Analyzing video content...</p>
            </div>
          ) : summary ? (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-slate-400 mb-2">Summary</h4>
                <p className="text-slate-300">{summary}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-400 mb-2">Key Moments</h4>
                <ul className="space-y-2">
                  {keyMoments.map((moment, index) => (
                    <li key={index} className="flex items-start gap-2 text-slate-300">
                      <CheckCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{moment}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="secondary" fullWidth leftIcon={<Download className="w-4 h-4" />}>
                Download Summary
              </Button>
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">Summary will appear here</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

