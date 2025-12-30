'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Radio,
  Play,
  Pause,
  Download,
  Upload,
  Mic,
  Music,
  Zap,
  Loader2,
  Plus,
  Trash2,
  Volume2,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store/auth-store';

const topics = [
  'Technology',
  'Business',
  'Science',
  'History',
  'Entertainment',
  'Sports',
  'Health',
  'Education',
];

const voices = [
  { id: 'male-professional', name: 'Male Professional' },
  { id: 'female-warm', name: 'Female Warm' },
  { id: 'male-casual', name: 'Male Casual' },
  { id: 'female-energetic', name: 'Female Energetic' },
];

export default function PodcastGeneratorPage() {
  const { user, updateCredits } = useAuthStore();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('Technology');
  const [duration, setDuration] = useState(10);
  const [selectedVoice, setSelectedVoice] = useState('male-professional');
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!title.trim()) return;
    
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const newEpisode = {
      id: `episode-${Date.now()}`,
      title,
      topic,
      duration,
      voice: selectedVoice,
      createdAt: new Date(),
    };
    
    setEpisodes([newEpisode, ...episodes]);
    setIsGenerating(false);
    updateCredits(-6);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-orange-600/20">
            <Radio className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Podcast Generator</h1>
            <p className="text-sm text-slate-400">Quickly generates AI voice podcasts</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          6 credits per episode
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Generation Panel */}
        <Card variant="glass" className="lg:col-span-2">
          <div className="space-y-6">
            <Input
              label="Podcast Title"
              placeholder="e.g., The Future of AI Technology"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Topic</label>
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className={`
                      px-4 py-2 rounded-xl text-sm transition-all
                      ${topic === t
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }
                    `}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Duration: {duration} minutes
              </label>
              <input
                type="range"
                min="5"
                max="60"
                step="5"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full h-3 rounded-lg appearance-none bg-slate-700 cursor-pointer accent-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Voice</label>
              <div className="grid grid-cols-2 gap-2">
                {voices.map((voice) => (
                  <button
                    key={voice.id}
                    onClick={() => setSelectedVoice(voice.id)}
                    className={`
                      p-3 rounded-xl text-left transition-all
                      ${selectedVoice === voice.id
                        ? 'bg-orange-600/20 border-2 border-orange-500'
                        : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-700'
                      }
                    `}
                  >
                    <Mic className={`w-5 h-5 mb-2 ${
                      selectedVoice === voice.id ? 'text-orange-400' : 'text-slate-400'
                    }`} />
                    <p className="text-sm text-white">{voice.name}</p>
                  </button>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={handleGenerate}
              isLoading={isGenerating}
              disabled={!title.trim()}
              leftIcon={!isGenerating && <Radio className="w-5 h-5" />}
              className="bg-orange-600 hover:bg-orange-500"
            >
              {isGenerating ? 'Generating Podcast...' : 'Generate Podcast'}
            </Button>
          </div>
        </Card>

        {/* Player */}
        <Card variant="gradient">
          <h3 className="text-lg font-semibold text-white mb-4">Player</h3>
          {episodes.length > 0 ? (
            <>
              <div className="aspect-square rounded-xl bg-slate-900 flex items-center justify-center mb-4">
                <Radio className="w-16 h-16 text-orange-400" />
              </div>
              <h4 className="text-white font-medium mb-1">{episodes[0].title}</h4>
              <p className="text-sm text-slate-400 mb-4">{episodes[0].topic} • {episodes[0].duration} min</p>
              <div className="flex items-center justify-center gap-3 mb-4">
                <button
                  onClick={() => setIsPlaying(isPlaying === episodes[0].id ? null : episodes[0].id)}
                  className="w-12 h-12 rounded-full bg-orange-600 flex items-center justify-center hover:bg-orange-500"
                >
                  {isPlaying === episodes[0].id ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white ml-0.5" />
                  )}
                </button>
              </div>
              <div className="space-y-2">
                <Button variant="primary" fullWidth size="sm" leftIcon={<Download className="w-4 h-4" />}>
                  Download MP3
                </Button>
              </div>
            </>
          ) : (
            <div className="aspect-square rounded-xl bg-slate-900 flex items-center justify-center">
              <div className="text-center">
                <Radio className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No episodes yet</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Episodes List */}
      {episodes.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Generated Episodes</h2>
          <div className="space-y-3">
            {episodes.map((episode) => (
              <Card key={episode.id} variant="glass">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsPlaying(isPlaying === episode.id ? null : episode.id)}
                    className={`
                      w-12 h-12 rounded-full flex items-center justify-center transition-all
                      ${isPlaying === episode.id
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-orange-600/20 hover:text-orange-400'
                      }
                    `}
                  >
                    {isPlaying === episode.id ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5 ml-0.5" />
                    )}
                  </button>
                  <div className="flex-1">
                    <h3 className="text-white font-medium">{episode.title}</h3>
                    <p className="text-sm text-slate-400">{episode.topic} • {episode.duration} minutes</p>
                  </div>
                  <Button variant="ghost" size="sm" leftIcon={<Download className="w-4 h-4" />}>
                    Download
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

