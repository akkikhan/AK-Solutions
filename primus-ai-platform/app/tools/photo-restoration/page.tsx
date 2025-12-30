'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Upload,
  Download,
  Sparkles,
  Zap,
  Loader2,
  Image as ImageIcon,
  Video,
  Palette,
  Maximize2,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

const restorationTypes = [
  { id: 'upscale', name: 'Upscale', description: 'Increase resolution', cost: 3 },
  { id: 'colorize', name: 'Colorize', description: 'Add color to B&W photos', cost: 4 },
  { id: 'repair', name: 'Repair', description: 'Fix damage and scratches', cost: 5 },
  { id: 'enhance', name: 'Enhance', description: 'Improve quality', cost: 3 },
  { id: 'video', name: 'Animate', description: 'Create video from photo', cost: 8 },
];

export default function PhotoRestorationPage() {
  const { user, updateCredits } = useAuthStore();
  const [selectedType, setSelectedType] = useState('upscale');
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImages, setProcessedImages] = useState<any[]>([]);

  const handleProcess = async () => {
    if (!uploadedImage) return;
    
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    const result = {
      id: `result-${Date.now()}`,
      type: selectedType,
      original: uploadedImage.name,
      createdAt: new Date(),
    };
    
    setProcessedImages([result, ...processedImages]);
    setIsProcessing(false);
    const cost = restorationTypes.find(t => t.id === selectedType)?.cost || 3;
    updateCredits(-cost);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-600/20">
            <Camera className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Photo Restoration</h1>
            <p className="text-sm text-slate-400">Enlarge, colorize, and animate old photos</p>
          </div>
        </div>
        <Badge variant="accent">
          <Zap className="w-3 h-3 mr-1" />
          Multiple tools
        </Badge>
      </div>

      {/* Restoration Types */}
      <div className="grid sm:grid-cols-5 gap-3">
        {restorationTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            className={`
              p-4 rounded-xl text-center transition-all border-2
              ${selectedType === type.id
                ? 'bg-amber-600/20 border-amber-500'
                : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
              }
            `}
          >
            <div className={`w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center ${
              selectedType === type.id ? 'bg-amber-600/20' : 'bg-slate-700'
            }`}>
              {type.id === 'video' ? (
                <Video className={`w-5 h-5 ${selectedType === type.id ? 'text-amber-400' : 'text-slate-400'}`} />
              ) : (
                <ImageIcon className={`w-5 h-5 ${selectedType === type.id ? 'text-amber-400' : 'text-slate-400'}`} />
              )}
            </div>
            <p className="text-sm font-medium text-white">{type.name}</p>
            <p className="text-xs text-slate-500 mt-1">{type.description}</p>
            <Badge variant="default" size="sm" className="mt-2">{type.cost} credits</Badge>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload */}
        <Card variant="glass">
          <h3 className="text-lg font-semibold text-white mb-4">Upload Photo</h3>
          <div className="border-2 border-dashed border-slate-700 rounded-xl p-12 text-center hover:border-amber-500 transition-colors mb-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setUploadedImage(e.target.files?.[0] || null)}
              className="hidden"
              id="photo-upload"
            />
            <label htmlFor="photo-upload" className="cursor-pointer">
              <Upload className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-white font-medium mb-1">Click to upload photo</p>
              <p className="text-sm text-slate-400">or drag and drop</p>
            </label>
          </div>
          {uploadedImage && (
            <div className="p-4 bg-slate-800 rounded-lg mb-4">
              <div className="flex items-center gap-3">
                <ImageIcon className="w-8 h-8 text-amber-400" />
                <div className="flex-1">
                  <p className="text-sm text-white">{uploadedImage.name}</p>
                  <p className="text-xs text-slate-400">
                    {(uploadedImage.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
            </div>
          )}
          <Button
            variant="primary"
            fullWidth
            onClick={handleProcess}
            isLoading={isProcessing}
            disabled={!uploadedImage}
            leftIcon={!isProcessing && <Sparkles className="w-5 h-5" />}
            className="bg-amber-600 hover:bg-amber-500"
          >
            {isProcessing ? 'Processing...' : `Process (${restorationTypes.find(t => t.id === selectedType)?.cost} credits)`}
          </Button>
        </Card>

        {/* Preview */}
        <Card variant="glass">
          <h3 className="text-lg font-semibold text-white mb-4">Preview</h3>
          <div className="aspect-square bg-slate-900 rounded-xl flex items-center justify-center mb-4">
            {isProcessing ? (
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-amber-400 animate-spin mx-auto mb-3" />
                <p className="text-slate-400">Restoring your photo...</p>
              </div>
            ) : processedImages.length > 0 ? (
              <div className="text-center">
                <ImageIcon className="w-16 h-16 text-amber-400 mx-auto mb-3" />
                <p className="text-white font-medium">Restored Photo</p>
                <p className="text-sm text-slate-400">{processedImages[0].type}</p>
              </div>
            ) : (
              <Camera className="w-16 h-16 text-slate-600" />
            )}
          </div>
          {processedImages.length > 0 && (
            <Button variant="primary" fullWidth leftIcon={<Download className="w-4 h-4" />}>
              Download Result
            </Button>
          )}
        </Card>
      </div>

      {/* Processed Images */}
      {processedImages.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Processed Photos</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {processedImages.map((img) => (
              <Card key={img.id} variant="glass" padding="none" className="group cursor-pointer">
                <div className="aspect-square bg-slate-900 rounded-t-xl flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-amber-400" />
                </div>
                <div className="p-3">
                  <Badge variant="default" size="sm" className="capitalize">{img.type}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

