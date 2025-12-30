'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Sparkles,
  Download,
  RefreshCw,
  Heart,
  Share2,
  Zap,
  Wand2,
  Upload,
  Camera,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

interface GeneratedAvatar {
  id: string;
  style: string;
  prompt: string;
  imageUrl?: string;
  createdAt: Date;
  isReal: boolean;
  model: string;
}

// AI Models for avatar generation
const avatarModels = [
  { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL', description: 'High quality portraits' },
  { id: 'dreamlike', name: 'Dreamlike', description: 'Photorealistic' },
  { id: 'openjourney', name: 'OpenJourney', description: 'Artistic style' },
];

const styleOptions = [
  { id: 'realistic', name: 'Realistic', emoji: '📷', description: 'Photo-like', prompt: 'photorealistic portrait, high detail, professional photography, studio lighting' },
  { id: 'cartoon', name: 'Cartoon', emoji: '🎨', description: 'Fun & playful', prompt: 'cartoon character portrait, colorful, pixar style, friendly expression' },
  { id: 'anime', name: 'Anime', emoji: '🌸', description: 'Japanese style', prompt: 'anime character portrait, detailed anime art, vibrant colors, beautiful' },
  { id: '3d', name: '3D Render', emoji: '🎮', description: 'Gaming look', prompt: '3d rendered character portrait, game character, unreal engine, detailed textures' },
  { id: 'pixel', name: 'Pixel Art', emoji: '👾', description: 'Retro style', prompt: 'pixel art avatar, 16-bit style, retro game character, crisp pixels' },
  { id: 'minimalist', name: 'Minimalist', emoji: '⚪', description: 'Clean & simple', prompt: 'minimalist portrait, simple lines, clean design, flat colors' },
  { id: 'cyberpunk', name: 'Cyberpunk', emoji: '🤖', description: 'Futuristic', prompt: 'cyberpunk character portrait, neon lights, futuristic, tech implants' },
  { id: 'fantasy', name: 'Fantasy', emoji: '🧙', description: 'Magical', prompt: 'fantasy character portrait, magical, ethereal, mystical aura' },
];

const customizationOptions = {
  gender: ['Male', 'Female', 'Neutral', 'Random'],
  hairStyle: ['Short', 'Long', 'Curly', 'Straight', 'Bald', 'Random'],
  hairColor: ['Black', 'Brown', 'Blonde', 'Red', 'Blue', 'Purple', 'White', 'Random'],
  eyeColor: ['Brown', 'Blue', 'Green', 'Hazel', 'Gray', 'Random'],
  accessories: ['None', 'Glasses', 'Sunglasses', 'Earrings', 'Hat', 'Headphones'],
  background: ['Solid Color', 'Gradient', 'Abstract', 'Nature', 'Studio', 'Transparent'],
};

export default function AvatarCreatorPage() {
  const { user, updateCredits } = useAuthStore();
  const [selectedModel, setSelectedModel] = useState('stable-diffusion-xl');
  const [selectedStyle, setSelectedStyle] = useState('realistic');
  const [customizations, setCustomizations] = useState({
    gender: 'Random',
    hairStyle: 'Random',
    hairColor: 'Random',
    eyeColor: 'Random',
    accessories: 'None',
    background: 'Gradient',
  });
  const [additionalPrompt, setAdditionalPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAvatars, setGeneratedAvatars] = useState<GeneratedAvatar[]>([]);
  const [selectedAvatar, setSelectedAvatar] = useState<GeneratedAvatar | null>(null);
  const [activeTab, setActiveTab] = useState<'generate' | 'upload'>('generate');
  const [status, setStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const buildPrompt = () => {
    const style = styleOptions.find(s => s.id === selectedStyle);
    let prompt = style?.prompt || 'portrait';
    
    // Add customizations
    if (customizations.gender !== 'Random') {
      prompt += `, ${customizations.gender.toLowerCase()} person`;
    }
    if (customizations.hairStyle !== 'Random') {
      prompt += `, ${customizations.hairStyle.toLowerCase()} hair`;
    }
    if (customizations.hairColor !== 'Random') {
      prompt += `, ${customizations.hairColor.toLowerCase()} hair`;
    }
    if (customizations.eyeColor !== 'Random') {
      prompt += `, ${customizations.eyeColor.toLowerCase()} eyes`;
    }
    if (customizations.accessories !== 'None') {
      prompt += `, wearing ${customizations.accessories.toLowerCase()}`;
    }
    if (customizations.background !== 'Solid Color') {
      prompt += `, ${customizations.background.toLowerCase()} background`;
    }
    
    // Add additional prompt
    if (additionalPrompt.trim()) {
      prompt += `, ${additionalPrompt.trim()}`;
    }
    
    return prompt;
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setStatus('generating');
    setStatusMessage('Connecting to LOCAL Stable Diffusion...');

    const prompt = buildPrompt();

    try {
      // First check if LOCAL SD server is running
      const healthCheck = await fetch('/api/local/image').catch(() => null);
      
      if (!healthCheck || !healthCheck.ok) {
        throw new Error('Local Stable Diffusion server not running. Start with: python scripts/local-sd-server.py');
      }

      setStatusMessage('Generating avatar with LOCAL GPU...');

      const response = await fetch('/api/local/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          negativePrompt: 'blurry, bad quality, distorted, ugly, deformed, watermark, text, logo',
          width: 512,
          height: 512,
          steps: 30,
          guidance: 7.5,
          seed: Date.now(),
        }),
      });

      const data = await response.json();

      if (data.success && data.image) {
        const newAvatar: GeneratedAvatar = {
          id: `avatar-${Date.now()}`,
          style: selectedStyle,
          prompt,
          imageUrl: data.image,
          createdAt: new Date(),
          isReal: true,
          model: selectedModel,
        };
        setGeneratedAvatars(prev => [newAvatar, ...prev]);
        setSelectedAvatar(newAvatar);
        setStatus('success');
        setStatusMessage('Avatar generated locally!');
        updateCredits(-4);
      } else if (data.hint) {
        throw new Error(data.error + '. ' + data.hint);
      } else {
        throw new Error(data.error || 'Failed to generate avatar locally');
      }
    } catch (error: any) {
      console.error('Local avatar generation error:', error);
      setStatus('error');
      setStatusMessage(error.message || 'Failed to generate avatar locally');
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        setStatus('idle');
        setStatusMessage('');
      }, 5000);
    }
  };

  const handleDownload = async (avatar: GeneratedAvatar) => {
    if (avatar.imageUrl) {
      try {
        const response = await fetch(avatar.imageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `primus-avatar-${avatar.id}.png`;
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
          <div className="p-3 rounded-xl bg-orange-600/20">
            <User className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Avatar</h1>
            <p className="text-sm text-slate-400">LOCAL AI Avatar Generation - 100% Offline</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" size="sm">
            <CheckCircle className="w-3 h-3 mr-1" />
            LOCAL
          </Badge>
          <Badge variant="accent">
            <Zap className="w-3 h-3 mr-1" />
            4 credits
          </Badge>
        </div>
      </div>

      {/* Model Selection */}
      <Card variant="bordered" className="border-orange-500/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">AI Model</h3>
          <Badge variant="success" size="sm">LOCAL Stable Diffusion</Badge>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {avatarModels.map((model) => (
            <button
              key={model.id}
              onClick={() => setSelectedModel(model.id)}
              className={`p-3 rounded-xl text-left transition-all ${
                selectedModel === model.id
                  ? 'bg-orange-600/20 border-2 border-orange-500'
                  : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
              }`}
            >
              <p className="font-medium text-white text-sm">{model.name}</p>
              <p className="text-xs text-slate-400 mt-1">{model.description}</p>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Generation Panel */}
        <div className="lg:col-span-2 space-y-6">
          <Card variant="glass">
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActiveTab('generate')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  activeTab === 'generate'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Wand2 className="w-4 h-4 inline mr-2" />
                Generate
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  activeTab === 'upload'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Upload className="w-4 h-4 inline mr-2" />
                Photo to Avatar
              </button>
            </div>

            {activeTab === 'generate' ? (
              <div className="space-y-6">
                {/* Style Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Avatar Style</label>
                  <div className="grid grid-cols-4 gap-2">
                    {styleOptions.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`p-3 rounded-xl text-center transition-all ${
                          selectedStyle === style.id
                            ? 'bg-orange-600/20 border-2 border-orange-500'
                            : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        <span className="text-2xl block mb-1">{style.emoji}</span>
                        <p className="text-xs font-medium text-white">{style.name}</p>
                        <p className="text-xs text-slate-500">{style.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customizations */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {Object.entries(customizationOptions).map(([key, options]) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-slate-300 mb-2 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      <select
                        value={customizations[key as keyof typeof customizations]}
                        onChange={(e) => setCustomizations({
                          ...customizations,
                          [key]: e.target.value,
                        })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-orange-500"
                      >
                        {options.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {/* Additional Prompt */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Additional Description (optional)
                  </label>
                  <input
                    type="text"
                    value={additionalPrompt}
                    onChange={(e) => setAdditionalPrompt(e.target.value)}
                    placeholder="e.g., wearing a business suit, smiling, confident expression"
                    className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <Button
                  variant="primary"
                  fullWidth
                  onClick={handleGenerate}
                  isLoading={isGenerating}
                  disabled={isGenerating}
                  leftIcon={!isGenerating && <Sparkles className="w-5 h-5" />}
                  className="bg-orange-600 hover:bg-orange-500"
                >
                  {isGenerating ? 'Generating...' : 'Generate Avatar'}
                </Button>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-32 h-32 rounded-full bg-slate-800 border-2 border-dashed border-slate-600 flex items-center justify-center mx-auto mb-4 hover:border-orange-500 cursor-pointer transition-colors">
                  <div className="text-center">
                    <Camera className="w-10 h-10 text-slate-500 mx-auto mb-2" />
                    <p className="text-xs text-slate-500">Upload Photo</p>
                  </div>
                </div>
                <p className="text-slate-400 mb-2">Upload a photo to transform into an avatar</p>
                <p className="text-xs text-slate-500">Coming soon - Uses LLaVA for image understanding</p>
              </div>
            )}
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
                    'border-orange-500/50 bg-orange-900/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {status === 'generating' ? (
                      <Loader2 className="w-5 h-5 text-orange-400 animate-spin" />
                    ) : status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    )}
                    <span className={`text-sm ${
                      status === 'success' ? 'text-green-300' :
                      status === 'error' ? 'text-red-300' :
                      'text-orange-300'
                    }`}>
                      {statusMessage}
                    </span>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generated Avatars Gallery */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Generated Avatars</h2>
            {generatedAvatars.length === 0 ? (
              <Card variant="bordered" className="text-center py-12">
                <User className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No avatars generated yet</p>
                <p className="text-sm text-slate-500">Configure your preferences and generate your first avatar</p>
              </Card>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {generatedAvatars.map((avatar, index) => (
                  <motion.div
                    key={avatar.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      variant="glass"
                      padding="none"
                      className="group cursor-pointer overflow-hidden"
                      onClick={() => setSelectedAvatar(avatar)}
                    >
                      <div className="aspect-square bg-slate-800 relative">
                        {avatar.imageUrl ? (
                          <img
                            src={avatar.imageUrl}
                            alt={`Avatar - ${avatar.style}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center">
                              <User className="w-10 h-10 text-white" />
                            </div>
                          </div>
                        )}
                        
                        {/* Real AI Label */}
                        <div className="absolute top-2 left-2">
                          <Badge variant={avatar.isReal ? 'success' : 'warning'} size="sm">
                            {avatar.isReal ? 'Real AI' : 'Pending'}
                          </Badge>
                        </div>
                        
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDownload(avatar); }}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                          <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white">
                            <Heart className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      <div className="p-2 text-center">
                        <Badge variant="default" size="sm">{avatar.style}</Badge>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Preview Panel */}
        <div className="space-y-6">
          <Card variant="gradient">
            <h3 className="text-lg font-semibold text-white mb-4">Preview</h3>
            <div className="aspect-square rounded-xl bg-gradient-to-br from-orange-900/50 to-slate-900 overflow-hidden flex items-center justify-center mb-4">
              {isGenerating ? (
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-sm text-slate-400">Creating your avatar...</p>
                </div>
              ) : selectedAvatar?.imageUrl ? (
                <img
                  src={selectedAvatar.imageUrl}
                  alt="Selected avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <User className="w-16 h-16 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Avatar preview</p>
                </div>
              )}
            </div>
            {selectedAvatar && (
              <div className="space-y-2">
                <Button 
                  variant="primary" 
                  fullWidth 
                  leftIcon={<Download className="w-4 h-4" />}
                  onClick={() => handleDownload(selectedAvatar)}
                  disabled={!selectedAvatar.imageUrl}
                >
                  Download HD
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" size="sm" leftIcon={<RefreshCw className="w-4 h-4" />}>
                    Variations
                  </Button>
                  <Button variant="secondary" size="sm" leftIcon={<Share2 className="w-4 h-4" />}>
                    Share
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Generated Prompt Preview */}
          {activeTab === 'generate' && (
            <Card variant="glass">
              <h3 className="text-lg font-semibold text-white mb-3">Prompt Preview</h3>
              <p className="text-sm text-slate-400 bg-slate-800/50 rounded-lg p-3">
                {buildPrompt()}
              </p>
            </Card>
          )}

          {/* Style Tips */}
          <Card variant="glass">
            <h3 className="text-lg font-semibold text-white mb-3">Style Tips</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <span className="text-orange-400">-</span>
                Realistic avatars work best for professional profiles
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">-</span>
                Anime style is popular for gaming and social media
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">-</span>
                Add specific details for better results
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">-</span>
                Generate variations to find your perfect avatar
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
