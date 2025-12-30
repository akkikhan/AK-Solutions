'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video,
  Play,
  Pause,
  Download,
  Loader2,
  Clock,
  Zap,
  RefreshCw,
  Sparkles,
  Film,
  X,
  AlertCircle,
  CheckCircle,
  Info,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

interface GeneratedVideo {
  id: string;
  prompt: string;
  style: string;
  duration: string;
  resolution: string;
  createdAt: Date;
  videoUrl?: string;
  thumbnailUrl?: string;
  isReal: boolean;
  model: string;
}

// Hugging Face Video Models
const videoModels = [
  { id: 'zeroscope', name: 'ZeroScope v2', description: 'High quality text-to-video', recommended: true },
  { id: 'modelscope', name: 'ModelScope', description: 'Fast generation' },
  { id: 'animatediff', name: 'AnimateDiff', description: 'Animation style' },
];

const styleOptions = [
  { id: 'cinematic', name: 'Cinematic', description: 'Film-like quality', prompt: ', cinematic, movie quality, dramatic lighting' },
  { id: 'animation', name: 'Animation', description: '2D/3D animated', prompt: ', animated, cartoon style, vibrant colors' },
  { id: 'documentary', name: 'Documentary', description: 'Real-world footage', prompt: ', documentary style, realistic, natural' },
  { id: 'abstract', name: 'Abstract', description: 'Artistic visuals', prompt: ', abstract art, surreal, artistic' },
  { id: 'commercial', name: 'Commercial', description: 'Marketing & ads', prompt: ', commercial quality, polished, professional' },
  { id: 'social', name: 'Social Media', description: 'Short-form', prompt: ', trending, viral, eye-catching' },
];

const durationOptions = [
  { id: '4', name: '4 seconds', credits: 10, frames: 24 },
  { id: '8', name: '8 seconds', credits: 18, frames: 48 },
];

const resolutionOptions = [
  { id: '320p', name: '320p (Fast)', width: 576, height: 320 },
  { id: '480p', name: '480p (Balanced)', width: 768, height: 480 },
];

const samplePrompts = [
  "A rocket launching into space with dramatic lighting and smoke",
  "Ocean waves crashing on a tropical beach at sunset, golden hour",
  "A futuristic city with flying cars and neon lights at night",
  "A beautiful flower blooming in time-lapse, nature documentary",
  "Northern lights dancing across a snowy mountain landscape",
];

export default function VideoGeneratorPage() {
  const { user, updateCredits } = useAuthStore();
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('zeroscope');
  const [selectedStyle, setSelectedStyle] = useState('cinematic');
  const [selectedDuration, setSelectedDuration] = useState('4');
  const [selectedResolution, setSelectedResolution] = useState('320p');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<GeneratedVideo | null>(null);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'generating' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);

  const currentDuration = durationOptions.find(d => d.id === selectedDuration);
  const currentResolution = resolutionOptions.find(r => r.id === selectedResolution);
  const currentCredits = currentDuration?.credits || 10;

  // Helper to create animated GIF from frames
  const createAnimatedGifFromFrames = async (frames: string[], fps: number): Promise<string> => {
    // Create a canvas-based animation
    // For simplicity, return the first frame as a preview
    // In production, you'd use a library like gif.js
    if (frames.length === 0) return '';
    
    // Return first frame as thumbnail, store all frames
    return frames[0];
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setStatus('generating');
    setStatusMessage('Connecting to Local AI Video Generation...');
    setProgress(0);

    const stylePrompt = styleOptions.find(s => s.id === selectedStyle)?.prompt || '';
    const fullPrompt = prompt.trim() + stylePrompt;

    try {
      // First check if local SD server is available
      const healthCheck = await fetch('/api/local/image').catch(() => null);
      
      if (!healthCheck || !healthCheck.ok) {
        // Try using local animated video API
        setStatusMessage('Checking local AI server...');
      }

      setStatusMessage(`Generating animated video frames (${selectedDuration}s)...`);
      setProgress(10);

      // Simulate progress updates
      let currentProgress = 10;
      const progressInterval = setInterval(() => {
        currentProgress = Math.min(currentProgress + 10, 85);
        setProgress(currentProgress);
        setStatusMessage(`Generating frames... ${Math.floor(currentProgress)}%`);
      }, 5000);

      // Call local animated video API
      const response = await fetch('/api/generate/animated-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: fullPrompt,
          duration: parseInt(selectedDuration),
          fps: 2, // 2 frames per second for efficiency
          width: 512,
          height: 512,
          style: selectedStyle,
        }),
      });

      clearInterval(progressInterval);

      const data = await response.json();

      if (data.success && data.frames && data.frames.length > 0) {
        setProgress(90);
        setStatusMessage('Processing frames...');

        // Use first frame as thumbnail/preview
        const thumbnailUrl = data.frames[0];
        
        // Store all frames for animation playback
        const newVideo: GeneratedVideo = {
          id: `video-${Date.now()}`,
          prompt: prompt.trim(),
          style: selectedStyle,
          duration: `${data.duration || selectedDuration}s`,
          resolution: selectedResolution,
          createdAt: new Date(),
          videoUrl: thumbnailUrl, // First frame as preview
          thumbnailUrl: thumbnailUrl,
          isReal: true,
          model: 'local-sd-animated',
        };
        
        // Store frames in localStorage for playback
        try {
          localStorage.setItem(`video-frames-${newVideo.id}`, JSON.stringify({
            frames: data.frames,
            fps: data.fps || 2,
          }));
        } catch {
          // localStorage might be full
        }

        setGeneratedVideos(prev => [newVideo, ...prev]);
        setStatus('success');
        setStatusMessage(`Video generated successfully! ${data.frameCount} frames at ${data.fps} fps`);
        setProgress(100);
        updateCredits(-currentCredits);
      } else {
        // Handle error response with details
        const errorMsg = data.error || 'Failed to generate video';
        const hint = data.hint || '';
        
        let fullErrorMsg = errorMsg;
        if (hint) {
          fullErrorMsg += `\n\nHint: ${hint}`;
        }
        
        throw new Error(fullErrorMsg);
      }
    } catch (error: any) {
      console.error('Video generation error:', error);
      setStatus('error');
      
      // Extract error message and details
      let errorMessage = error.message || 'Failed to generate video.';
      
      // Check if it's a local server error
      if (errorMessage.includes('Local Video Generation server not running')) {
        errorMessage += '\n\nTo start the server:\npython scripts/local-video-server.py\n\nOr use:\n.\scripts\start-local-services.ps1';
      }
      
      // If error is a JSON string, try to parse it
      try {
        const errorObj = JSON.parse(errorMessage);
        if (errorObj.error) {
          errorMessage = errorObj.error;
          if (errorObj.details) {
            errorMessage += `\n\nDetails: ${JSON.stringify(errorObj.details, null, 2)}`;
          }
          if (errorObj.alternatives) {
            errorMessage += `\n\nSuggestions: ${errorObj.alternatives.join(', ')}`;
          }
          if (errorObj.hint) {
            errorMessage += `\n\nHint: ${errorObj.hint}`;
          }
        }
      } catch {
        // Not JSON, use as-is
      }
      
      setStatusMessage(errorMessage);
      
      // Add placeholder video entry
      const newVideo: GeneratedVideo = {
        id: `video-${Date.now()}`,
        prompt: prompt.trim(),
        style: selectedStyle,
        duration: `${selectedDuration}s`,
        resolution: selectedResolution,
        createdAt: new Date(),
        isReal: false,
        model: selectedModel,
      };
      setGeneratedVideos(prev => [newVideo, ...prev]);
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        setStatus('idle');
        setStatusMessage('');
        setProgress(0);
      }, 5000);
    }
  };

  const handlePlay = (video: GeneratedVideo) => {
    if (video.videoUrl && videoRef.current) {
      if (isPlaying === video.id) {
        videoRef.current.pause();
        setIsPlaying(null);
      } else {
        videoRef.current.src = video.videoUrl;
        videoRef.current.play();
        setIsPlaying(video.id);
      }
    }
  };

  const handleDownload = async (video: GeneratedVideo) => {
    if (video.videoUrl) {
      try {
        const response = await fetch(video.videoUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `primus-video-${video.id}.mp4`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (error) {
        console.error('Download error:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-red-600/20">
            <Video className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Video</h1>
            <p className="text-sm text-slate-400">AI Video Generation - Local Stable Diffusion</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">
            <CheckCircle className="w-3 h-3 mr-1" />
            LOCAL GPU
          </Badge>
          <Badge variant="accent">
            <Zap className="w-3 h-3 mr-1" />
            {currentCredits} credits
          </Badge>
        </div>
      </div>

      {/* Info Banner */}
      <Card variant="bordered" className="border-yellow-500/30 bg-yellow-900/10">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-yellow-200">
              <strong>Note:</strong> AI video generation requires significant GPU resources. 
              First generation may take 2-5 minutes while the model loads. Subsequent generations are faster.
            </p>
          </div>
        </div>
      </Card>

      {/* Model Selection */}
      <Card variant="bordered" className="border-red-500/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">AI Model</h3>
          <Badge variant="primary" size="sm">Hugging Face</Badge>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {videoModels.map((model) => (
            <button
              key={model.id}
              onClick={() => setSelectedModel(model.id)}
              className={`p-3 rounded-xl text-left transition-all ${
                selectedModel === model.id
                  ? 'bg-red-600/20 border-2 border-red-500'
                  : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <p className="font-medium text-white text-sm">{model.name}</p>
                {model.recommended && (
                  <Badge variant="success" size="sm">Best</Badge>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">{model.description}</p>
            </button>
          ))}
        </div>
      </Card>

      {/* Generation Panel */}
      <Card variant="glass">
        <div className="space-y-6">
          {/* Prompt Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Describe your video
            </label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A cinematic shot of a mountain landscape at golden hour with clouds rolling over peaks..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-red-500 resize-none"
              />
              <button
                onClick={() => setPrompt(samplePrompts[Math.floor(Math.random() * samplePrompts.length)])}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs text-slate-300 hover:text-white transition-colors"
              >
                Try sample
              </button>
            </div>
          </div>

          {/* Style Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Video Style</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {styleOptions.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`p-3 rounded-xl text-center transition-all ${
                    selectedStyle === style.id
                      ? 'bg-red-600/20 border-2 border-red-500 text-white'
                      : 'bg-slate-800/50 border border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <p className="font-medium text-sm">{style.name}</p>
                  <p className="text-xs mt-0.5 opacity-70">{style.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Options Row */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Duration</label>
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-red-500"
              >
                {durationOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} ({opt.credits} credits)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Resolution</label>
              <select
                value={selectedResolution}
                onChange={(e) => setSelectedResolution(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-red-500"
              >
                {resolutionOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button
                variant="primary"
                fullWidth
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                isLoading={isGenerating}
                leftIcon={!isGenerating && <Film className="w-5 h-5" />}
                className="bg-red-600 hover:bg-red-500"
              >
                {isGenerating ? 'Generating...' : 'Generate Video'}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Status/Progress */}
      <AnimatePresence>
        {status !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card
              variant="bordered"
              className={`${
                status === 'success' ? 'border-green-500/50 bg-green-900/20' :
                status === 'error' ? 'border-red-500/50 bg-red-900/20' :
                'border-red-500/50 bg-red-900/20'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  {(status === 'generating' || status === 'loading') ? (
                    <Loader2 className="w-5 h-5 text-red-400 animate-spin shrink-0 mt-0.5" />
                  ) : status === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <pre className={`text-sm whitespace-pre-wrap break-words ${
                      status === 'success' ? 'text-green-300' :
                      status === 'error' ? 'text-red-300' :
                      'text-red-300'
                    }`}>
                      {statusMessage}
                    </pre>
                  </div>
                </div>
                {(status === 'generating' || status === 'loading') && (
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-red-600 to-orange-500"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden video element for playback */}
      <video ref={videoRef} className="hidden" onEnded={() => setIsPlaying(null)} />

      {/* Generated Videos */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Generated Videos</h2>
        
        {generatedVideos.length === 0 ? (
          <Card variant="bordered" className="text-center py-12">
            <Film className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No videos generated yet</p>
            <p className="text-sm text-slate-500">Describe a scene and create your first AI video</p>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {generatedVideos.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  variant="glass"
                  padding="none"
                  className="group cursor-pointer overflow-hidden"
                  onClick={() => setSelectedVideo(video)}
                >
                  {/* Video Preview */}
                  <div className="aspect-video bg-gradient-to-br from-red-900/50 to-slate-900 relative">
                    {video.videoUrl ? (
                      <video
                        src={video.videoUrl}
                        className="w-full h-full object-cover"
                        muted
                        loop
                        onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                        onMouseLeave={(e) => {
                          (e.target as HTMLVideoElement).pause();
                          (e.target as HTMLVideoElement).currentTime = 0;
                        }}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center p-4">
                          <Video className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                          <p className="text-xs text-slate-500 line-clamp-2">{video.prompt}</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Real AI Label */}
                    <div className="absolute top-2 left-2">
                      <Badge 
                        variant={video.isReal ? 'success' : 'warning'} 
                        size="sm"
                      >
                        {video.isReal ? 'Real AI' : 'Pending'}
                      </Badge>
                    </div>
                    
                    {/* Play Overlay */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button className="w-16 h-16 rounded-full bg-red-600/80 flex items-center justify-center">
                        <Play className="w-8 h-8 text-white ml-1" />
                      </button>
                    </div>

                    {/* Duration Badge */}
                    <div className="absolute bottom-2 right-2">
                      <Badge variant="default" size="sm">
                        <Clock className="w-3 h-3 mr-1" />
                        {video.duration}
                      </Badge>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <p className="text-sm text-white line-clamp-1">{video.prompt}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Badge variant="default" size="sm">{video.style}</Badge>
                        <span>{video.resolution}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Video Preview Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute -top-12 right-0 p-2 text-white hover:text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
              <Card variant="glass" padding="none" className="overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-red-900/50 to-slate-900 relative">
                  {selectedVideo.videoUrl ? (
                    <video
                      src={selectedVideo.videoUrl}
                      className="w-full h-full object-contain"
                      controls
                      autoPlay
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center p-8">
                        <Video className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-lg text-white mb-2">{selectedVideo.prompt}</p>
                        <p className="text-sm text-slate-400">Video generation pending or failed</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Real AI Label */}
                  <div className="absolute top-4 left-4">
                    <Badge 
                      variant={selectedVideo.isReal ? 'success' : 'warning'} 
                      size="sm"
                    >
                      <Sparkles className="w-3 h-3 mr-1" />
                      {selectedVideo.isReal ? 'Real AI Generated' : 'Pending'}
                    </Badge>
                  </div>
                </div>
                <div className="p-4 border-t border-slate-800">
                  <p className="text-white mb-2">{selectedVideo.prompt}</p>
                  <p className="text-sm text-slate-400 mb-4">
                    Model: {selectedVideo.model} | {selectedVideo.duration} | {selectedVideo.resolution} | {selectedVideo.style}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        leftIcon={<Download className="w-4 h-4" />}
                        onClick={() => handleDownload(selectedVideo)}
                        disabled={!selectedVideo.videoUrl}
                      >
                        Download
                      </Button>
                      <Button variant="ghost" size="sm" leftIcon={<RefreshCw className="w-4 h-4" />}>
                        Regenerate
                      </Button>
                    </div>
                    <span className="text-sm text-slate-500">
                      Generated just now
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
