'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Play,
  Pause,
  Download,
  Volume2,
  Loader2,
  Clock,
  Zap,
  RefreshCw,
  Copy,
  Check,
  Languages,
  AlertCircle,
  CheckCircle,
  StopCircle,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

interface GeneratedVoice {
  id: string;
  text: string;
  voice: string;
  language: string;
  duration: string;
  createdAt: Date;
  audioUrl?: string; // For HF-generated audio
  isReal: boolean;
  method: 'local' | 'huggingface' | 'browser';
}

// LOCAL TTS options (pyttsx3 server on port 5050)
const localTTSOptions = [
  { id: 'local-pyttsx3', name: 'Local TTS (pyttsx3)', description: '100% offline, fast' },
  { id: 'browser-tts', name: 'Browser TTS', description: 'Built-in, instant playback' },
];

// Browser voices (detected dynamically)
const defaultVoiceOptions = [
  { id: 'default-female', name: 'Default Female', gender: 'female', lang: 'en-US' },
  { id: 'default-male', name: 'Default Male', gender: 'male', lang: 'en-US' },
];

const languageOptions = [
  { id: 'en-US', name: 'English (US)' },
  { id: 'en-GB', name: 'English (UK)' },
  { id: 'es-ES', name: 'Spanish' },
  { id: 'fr-FR', name: 'French' },
  { id: 'de-DE', name: 'German' },
  { id: 'ja-JP', name: 'Japanese' },
  { id: 'zh-CN', name: 'Chinese' },
  { id: 'ko-KR', name: 'Korean' },
];

const sampleTexts = [
  "Welcome to Primus Solutions, where AI meets innovation.",
  "The quick brown fox jumps over the lazy dog.",
  "In a world of possibilities, AI opens new doors every day.",
  "Thank you for choosing our services. We appreciate your business.",
  "Artificial intelligence is transforming how we work, learn, and create.",
];

export default function VoiceGeneratorPage() {
  const { user, updateCredits } = useAuthStore();
  const [text, setText] = useState('');
  const [selectedModel, setSelectedModel] = useState('mms-tts');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [generatedVoices, setGeneratedVoices] = useState<GeneratedVoice[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedBrowserVoice, setSelectedBrowserVoice] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [useHuggingFace, setUseHuggingFace] = useState(true);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load browser voices on mount
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis?.getVoices() || [];
      setBrowserVoices(voices);
      if (voices.length > 0 && !selectedBrowserVoice) {
        const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
        setSelectedBrowserVoice(englishVoice.name);
      }
    };

    loadVoices();
    
    // Chrome loads voices asynchronously
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleGenerateLocal = async () => {
    if (!text.trim()) return;

    setIsGenerating(true);
    setStatus('generating');
    setStatusMessage('Connecting to LOCAL TTS server...');

    try {
      // Try local pyttsx3 server first
      const response = await fetch('/api/local/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          rate: Math.round(speed * 150), // Convert speed multiplier to WPM
        }),
      });

      const data = await response.json();

      if (data.success && data.audio) {
        const newVoice: GeneratedVoice = {
          id: `voice-${Date.now()}`,
          text: text.trim(),
          voice: 'Local pyttsx3',
          language: selectedLanguage,
          duration: `${Math.ceil(text.length / 15)}s`,
          createdAt: new Date(),
          audioUrl: data.audio,
          isReal: true,
          method: 'local',
        };
        setGeneratedVoices(prev => [newVoice, ...prev]);
        setStatus('success');
        setStatusMessage('Voice generated with LOCAL TTS!');
        updateCredits(-3);
      } else if (data.fallback === 'browser') {
        // Fallback to browser TTS
        setStatusMessage('Local TTS not running. Using browser TTS...');
        await handleGenerateBrowser();
      } else {
        throw new Error(data.error || 'Failed to generate voice locally');
      }
    } catch (error: any) {
      console.error('Local TTS error:', error);
      // Fallback to browser TTS (which is also LOCAL - runs in browser)
      setStatusMessage('Using browser TTS (also local)...');
      await handleGenerateBrowser();
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        setStatus('idle');
        setStatusMessage('');
      }, 5000);
    }
  };

  const handleGenerateBrowser = async () => {
    if (!text.trim() || !window.speechSynthesis) {
      setStatus('error');
      setStatusMessage('Browser TTS not available');
      setIsGenerating(false);
      return;
    }

    const selectedVoice = browserVoices.find(v => v.name === selectedBrowserVoice);
    
    const newVoice: GeneratedVoice = {
      id: `voice-${Date.now()}`,
      text: text.trim(),
      voice: selectedVoice?.name || 'Browser Default',
      language: selectedLanguage,
      duration: `${Math.ceil(text.length / 15)}s`,
      createdAt: new Date(),
      isReal: true,
      method: 'browser',
    };

    setGeneratedVoices(prev => [newVoice, ...prev]);
    setStatus('success');
    setStatusMessage('Voice ready! Click play to listen.');
    updateCredits(-1); // Less credits for browser TTS
    setIsGenerating(false);
  };

  const handleGenerate = async () => {
    if (!text.trim() || isGenerating) return;
    
    if (useHuggingFace) {
      // useHuggingFace now means "use local pyttsx3 server"
      await handleGenerateLocal();
    } else {
      // Browser TTS (also local - runs in browser)
      setIsGenerating(true);
      setStatus('generating');
      setStatusMessage('Preparing browser TTS (local)...');
      await handleGenerateBrowser();
    }
  };

  const handlePlay = (voice: GeneratedVoice) => {
    // Stop any current playback
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    if (isPlaying === voice.id) {
      setIsPlaying(null);
      return;
    }

    setIsPlaying(voice.id);

    if (voice.audioUrl) {
      // Play HF-generated audio
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.src = voice.audioUrl;
      audioRef.current.playbackRate = speed;
      audioRef.current.onended = () => setIsPlaying(null);
      audioRef.current.onerror = () => {
        setIsPlaying(null);
        // Fallback to browser TTS
        playWithBrowserTTS(voice);
      };
      audioRef.current.play().catch(() => {
        playWithBrowserTTS(voice);
      });
    } else {
      // Use browser TTS
      playWithBrowserTTS(voice);
    }
  };

  const playWithBrowserTTS = (voice: GeneratedVoice) => {
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(voice.text);
    const selectedVoice = browserVoices.find(v => v.name === selectedBrowserVoice || v.lang.startsWith(voice.language.split('-')[0]));
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = speed;
    utterance.pitch = pitch;
    utterance.lang = voice.language;
    utterance.onend = () => setIsPlaying(null);
    utterance.onerror = () => setIsPlaying(null);

    speechSynthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(null);
  };

  const handleDownload = async (voice: GeneratedVoice) => {
    if (voice.audioUrl) {
      try {
        const response = await fetch(voice.audioUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `primus-voice-${voice.id}.wav`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (error) {
        console.error('Download error:', error);
      }
    } else {
      // For browser TTS, we can't download directly
      setStatus('error');
      setStatusMessage('Browser TTS audio cannot be downloaded. Use Hugging Face TTS for downloadable audio.');
      setTimeout(() => {
        setStatus('idle');
        setStatusMessage('');
      }, 3000);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-pink-600/20">
            <Mic className="w-6 h-6 text-pink-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Voice</h1>
            <p className="text-sm text-slate-400">LOCAL Text-to-Speech - 100% Offline</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">
            <CheckCircle className="w-3 h-3 mr-1" />
            LOCAL
          </Badge>
          <Badge variant="primary">
            <Zap className="w-3 h-3 mr-1" />
            3 credits
          </Badge>
        </div>
      </div>

      {/* TTS Method Selection */}
      <Card variant="bordered" className="border-pink-500/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">TTS Method (Both LOCAL)</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setUseHuggingFace(true)}
            className={`p-4 rounded-xl text-left transition-all ${
              useHuggingFace
                ? 'bg-pink-600/20 border-2 border-pink-500'
                : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
            }`}
          >
            <p className="font-medium text-white">Local pyttsx3 Server</p>
            <p className="text-xs text-slate-400 mt-1">100% offline, downloadable audio</p>
            <Badge variant="success" size="sm" className="mt-2">LOCAL</Badge>
          </button>
          <button
            onClick={() => setUseHuggingFace(false)}
            className={`p-4 rounded-xl text-left transition-all ${
              !useHuggingFace
                ? 'bg-pink-600/20 border-2 border-pink-500'
                : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
            }`}
          >
            <p className="font-medium text-white">Browser TTS</p>
            <p className="text-xs text-slate-400 mt-1">Built-in, instant playback</p>
            <Badge variant="success" size="sm" className="mt-2">LOCAL</Badge>
          </button>
        </div>
        
        {/* Voice Selection */}
        {useHuggingFace ? (
          <div className="mt-4 p-3 rounded-lg bg-slate-800/30 border border-slate-700">
            <p className="text-sm text-slate-300">
              Uses local pyttsx3 server on port 5050. Start with:
            </p>
            <code className="text-xs text-pink-400 block mt-1">
              python scripts/local-tts-server.py
            </code>
          </div>
        ) : (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-300 mb-2">Browser Voice</label>
            <select
              value={selectedBrowserVoice}
              onChange={(e) => setSelectedBrowserVoice(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-pink-500"
            >
              {browserVoices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </div>
        )}
      </Card>

      {/* Generation Panel */}
      <Card variant="glass">
        <div className="space-y-6">
          {/* Text Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-300">Text to convert</label>
              <span className="text-xs text-slate-500">{text.length} / 1000 characters</span>
            </div>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 1000))}
                placeholder="Enter the text you want to convert to speech..."
                rows={5}
                maxLength={1000}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 resize-none"
              />
              <button
                onClick={() => setText(sampleTexts[Math.floor(Math.random() * sampleTexts.length)])}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs text-slate-300 hover:text-white transition-colors"
              >
                Try sample
              </button>
            </div>
          </div>

          {/* Options Row */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-pink-500"
              >
                {languageOptions.map((lang) => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Speed: {speed}x</label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-3 rounded-lg appearance-none bg-slate-700 cursor-pointer accent-pink-500"
              />
            </div>
            <div className="flex items-end">
              <Button
                variant="primary"
                fullWidth
                onClick={handleGenerate}
                disabled={!text.trim() || isGenerating}
                isLoading={isGenerating}
                leftIcon={!isGenerating && <Volume2 className="w-5 h-5" />}
                className="bg-pink-600 hover:bg-pink-500"
              >
                {isGenerating ? 'Generating...' : 'Generate Voice'}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Status Message */}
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
                'border-pink-500/50 bg-pink-900/20'
              }`}
            >
              <div className="flex items-center gap-3">
                {status === 'generating' ? (
                  <Loader2 className="w-5 h-5 text-pink-400 animate-spin" />
                ) : status === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-400" />
                )}
                <span className={`text-sm ${
                  status === 'success' ? 'text-green-300' :
                  status === 'error' ? 'text-red-300' :
                  'text-pink-300'
                }`}>
                  {statusMessage}
                </span>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generated Voices */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Generated Audio</h2>
        
        {generatedVoices.length === 0 ? (
          <Card variant="bordered" className="text-center py-12">
            <Volume2 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No audio generated yet</p>
            <p className="text-sm text-slate-500">Enter some text and generate your first voice clip</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {generatedVoices.map((voice, index) => (
              <motion.div
                key={voice.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card variant="glass" className="flex items-center gap-4">
                  {/* Play/Stop Button */}
                  <button
                    onClick={() => isPlaying === voice.id ? handleStop() : handlePlay(voice)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      isPlaying === voice.id
                        ? 'bg-pink-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-pink-600/20 hover:text-pink-400'
                    }`}
                  >
                    {isPlaying === voice.id ? (
                      <StopCircle className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5 ml-0.5" />
                    )}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm line-clamp-1">{voice.text}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Mic className="w-3 h-3" />
                        {voice.voice}
                      </span>
                      <Badge variant={voice.method === 'local' || voice.method === 'huggingface' ? 'success' : 'default'} size="sm">
                        {voice.method === 'local' ? 'Local' : voice.method === 'huggingface' ? 'AI' : 'Browser'}
                      </Badge>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {voice.duration}
                      </span>
                    </div>
                  </div>

                  {/* Waveform Visualization */}
                  <div className="hidden md:flex items-center gap-0.5 h-8 px-4">
                    {Array.from({ length: 20 }).map((_, i) => (
                      <motion.div
                        key={i}
                        className={`w-1 rounded-full ${isPlaying === voice.id ? 'bg-pink-500' : 'bg-slate-700'}`}
                        animate={isPlaying === voice.id ? {
                          height: [8, 20 + Math.random() * 12, 8],
                        } : { height: 8 + Math.random() * 16 }}
                        transition={isPlaying === voice.id ? {
                          duration: 0.3,
                          repeat: Infinity,
                          delay: i * 0.05,
                        } : {}}
                        style={{ height: 8 + Math.random() * 16 }}
                      />
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(voice.text, voice.id)}
                      className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                      title="Copy text"
                    >
                      {copiedId === voice.id ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDownload(voice)}
                      className={`p-2 rounded-lg hover:bg-slate-700 transition-colors ${
                        voice.audioUrl ? 'text-slate-400 hover:text-white' : 'text-slate-600 cursor-not-allowed'
                      }`}
                      title={voice.audioUrl ? 'Download' : 'Not available for browser TTS'}
                      disabled={!voice.audioUrl}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                      title="Regenerate"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
