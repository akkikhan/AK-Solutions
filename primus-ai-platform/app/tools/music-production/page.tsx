'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Music,
  Play,
  Pause,
  Download,
  Upload,
  Settings,
  Zap,
  Loader2,
  Waves,
  Volume2,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

const genres = [
  { id: 'electronic', name: 'Electronic', emoji: '🎵' },
  { id: 'rock', name: 'Rock', emoji: '🎸' },
  { id: 'jazz', name: 'Jazz', emoji: '🎷' },
  { id: 'classical', name: 'Classical', emoji: '🎹' },
  { id: 'hip-hop', name: 'Hip-Hop', emoji: '🎤' },
  { id: 'ambient', name: 'Ambient', emoji: '🌊' },
];

const moods = [
  { id: 'energetic', name: 'Energetic' },
  { id: 'calm', name: 'Calm' },
  { id: 'happy', name: 'Happy' },
  { id: 'melancholic', name: 'Melancholic' },
  { id: 'dramatic', name: 'Dramatic' },
];

export default function MusicProductionPage() {
  const { user, updateCredits } = useAuthStore();
  const [selectedGenre, setSelectedGenre] = useState('electronic');
  const [selectedMood, setSelectedMood] = useState('energetic');
  const [duration, setDuration] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [generatedTracks, setGeneratedTracks] = useState<any[]>([]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    const newTrack = {
      id: `track-${Date.now()}`,
      genre: selectedGenre,
      mood: selectedMood,
      duration,
      createdAt: new Date(),
    };
    
    setGeneratedTracks([newTrack, ...generatedTracks]);
    setIsGenerating(false);
    updateCredits(-6);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-600/20">
            <Music className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Music Production</h1>
            <p className="text-sm text-slate-400">AI-assisted music production and generation</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          6 credits per track
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Controls */}
        <Card variant="glass" className="lg:col-span-2">
          <div className="space-y-6">
            {/* Genre Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Genre</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {genres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => setSelectedGenre(genre.id)}
                    className={`
                      p-4 rounded-xl text-center transition-all
                      ${selectedGenre === genre.id
                        ? 'bg-purple-600/20 border-2 border-purple-500'
                        : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-700'
                      }
                    `}
                  >
                    <span className="text-2xl block mb-1">{genre.emoji}</span>
                    <span className="text-xs text-white">{genre.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mood Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Mood</label>
              <div className="flex flex-wrap gap-2">
                {moods.map((mood) => (
                  <button
                    key={mood.id}
                    onClick={() => setSelectedMood(mood.id)}
                    className={`
                      px-4 py-2 rounded-xl text-sm transition-all
                      ${selectedMood === mood.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }
                    `}
                  >
                    {mood.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Duration: {duration} seconds
              </label>
              <input
                type="range"
                min="10"
                max="120"
                step="10"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full h-3 rounded-lg appearance-none bg-slate-700 cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>10s</span>
                <span>120s</span>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              variant="primary"
              fullWidth
              onClick={handleGenerate}
              isLoading={isGenerating}
              leftIcon={!isGenerating && <Music className="w-5 h-5" />}
              className="bg-purple-600 hover:bg-purple-500"
            >
              {isGenerating ? 'Generating Music...' : 'Generate Track'}
            </Button>
          </div>
        </Card>

        {/* Player */}
        <Card variant="gradient">
          <h3 className="text-lg font-semibold text-white mb-4">Player</h3>
          <div className="aspect-square rounded-xl bg-slate-900 flex items-center justify-center mb-4">
            {isGenerating ? (
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-3" />
                <p className="text-sm text-slate-400">Creating your track...</p>
              </div>
            ) : generatedTracks.length > 0 ? (
              <div className="text-center">
                <Waves className="w-16 h-16 text-purple-400 mx-auto mb-3" />
                <p className="text-white font-medium">{generatedTracks[0].genre}</p>
                <p className="text-sm text-slate-400">{generatedTracks[0].mood}</p>
              </div>
            ) : (
              <Music className="w-16 h-16 text-slate-600" />
            )}
          </div>

          {generatedTracks.length > 0 && (
            <>
              <div className="flex items-center justify-center gap-3 mb-4">
                <button className="p-2 rounded-lg hover:bg-slate-800 text-slate-400">
                  <SkipBack className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center hover:bg-purple-500"
                >
                  {isPlaying ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white ml-0.5" />}
                </button>
                <button className="p-2 rounded-lg hover:bg-slate-800 text-slate-400">
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <Button variant="primary" fullWidth size="sm" leftIcon={<Download className="w-4 h-4" />}>
                  Download MP3
                </Button>
                <Button variant="secondary" fullWidth size="sm" leftIcon={<Download className="w-4 h-4" />}>
                  Download WAV
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Generated Tracks */}
      {generatedTracks.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Generated Tracks</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {generatedTracks.map((track) => (
              <Card key={track.id} variant="glass">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-purple-600/20 flex items-center justify-center">
                    <Music className="w-8 h-8 text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium capitalize">{track.genre}</p>
                    <p className="text-sm text-slate-400 capitalize">{track.mood}</p>
                    <p className="text-xs text-slate-500">{track.duration}s</p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Play className="w-4 h-4" />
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

