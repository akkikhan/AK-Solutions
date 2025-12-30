
'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import { UniversalToolInterface } from '@/components/features/UniversalToolInterface';
import { AIApp } from '@/lib/types';
import TextGeneratorPage from '../text-generator/page';
import ImageGeneratorPage from '../image-generator/page';
import VoiceGeneratorPage from '../voice-generator/page';
import VideoGeneratorPage from '../video-generator/page';
import DocumentEditorPage from '../document-editor/page';
import AvatarCreatorPage from '../avatar-creator/page';
import CodeAssistantPage from '../code-assistant/page';
import PDFToolboxPage from '../pdf-toolbox/page';
import WhiteboardPage from '../whiteboard/page';
import MusicProductionPage from '../music-production/page';
import ResumeCreationPage from '../resume-creation/page';
import WebpageGeneratorPage from '../webpage-generator/page';
import PodcastGeneratorPage from '../podcast-generator/page';
import VoiceCallPage from '../voice-call/page';
import VideoSummarizerPage from '../video-summarizer/page';
import PhotoRestorationPage from '../photo-restoration/page';
import PresentationMakerPage from '../presentation-maker/page';

// Static routes that have dedicated pages
const staticRoutes = [
  'text-generator',
  'image-generator',
  'voice-generator',
  'video-generator',
  'document-editor',
  'avatar-creator',
  'code-assistant',
  'pdf-toolbox',
  'whiteboard',
  'music-production',
  'resume-creation',
  'webpage-generator',
  'podcast-generator',
  'voice-call',
  'video-summarizer',
  'photo-restoration',
  'presentation-maker',
];

export default function DynamicToolPage() {
  const params = useParams();
  const [slug, setSlug] = useState<string>('');
  const [app, setApp] = useState<AIApp | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params?.slug) {
      setSlug(params.slug as string);
    }
  }, [params]);

  useEffect(() => {
    async function fetchApp() {
      if (!slug) return;
      if (staticRoutes.includes(slug)) return;

      try {
        const response = await fetch(`/api/apps/${slug}`);
        const data = await response.json();
        
        if (data.success && data.app) {
          setApp(data.app);
        } else {
          setApp(null);
        }
      } catch (error) {
        console.error('Error fetching app:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchApp();
  }, [slug]);

  if (!slug) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }

  // Handle static routes
  if (staticRoutes.includes(slug)) {
    // This part is technically unreachable if the routing is correct, 
    // but useful for development if pages are mixed
    return null; 
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (!app) {
    notFound();
    return null;
  }

  return <GenericToolPage app={app} />;
}

function GenericToolPage({ app }: { app: AIApp }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-teal-600/20">
            {/* Dynamic icon based on category */}
            <span className="text-2xl">{getCategoryIcon(app.category)}</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{app.name}</h1>
            <p className="text-sm text-slate-400">{app.shortDescription}</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-teal-900/30 to-slate-900 rounded-2xl p-8 border border-slate-800">
        <h2 className="text-xl font-semibold text-white mb-4">About {app.name}</h2>
        <p className="text-slate-300 mb-6">{app.description}</p>
        
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div>
            <h3 className="text-sm font-semibold text-slate-400 mb-2">Features</h3>
            <ul className="space-y-2">
              {app.features.map((feature: string, index: number) => (
                <li key={index} className="flex items-center gap-2 text-slate-300">
                  <span className="text-teal-400">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-400 mb-2">Details</h3>
            <div className="space-y-2 text-slate-300">
              <p><span className="text-slate-400">Status:</span> <span className="capitalize">{app.status}</span></p>
              <p><span className="text-slate-400">Credit Cost:</span> {app.creditCost} credits</p>
              <p><span className="text-slate-400">Rating:</span> {app.rating} ⭐ ({app.reviews.toLocaleString()} reviews)</p>
              <p><span className="text-slate-400">Usage:</span> {app.usage.toLocaleString()} generations</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8">
          <h2 className="text-xl font-semibold text-white mb-6">Workspace</h2>
          <UniversalToolInterface app={app} />
        </div>
      </div>
    </div>
  );
}

function getCategoryIcon(category: string): string {
  switch (category) {
    case 'text': return '💬';
    case 'image': return '🖼️';
    case 'video': return '🎥';
    case 'voice': return '🎤';
    case 'document': return '📄';
    case 'coding': return '💻';
    case 'analytics': return '📊';
    case 'avatar': return '👤';
    default: return '🔧';
  }
}
