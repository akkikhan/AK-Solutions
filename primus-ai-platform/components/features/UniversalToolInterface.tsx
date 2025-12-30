
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { AIApp } from '@/lib/types';
import { useAuthStore } from '@/lib/store/auth-store';
import { useToast } from '@/lib/hooks/use-toast';

interface UniversalToolProps {
  app: AIApp;
}

export function UniversalToolInterface({ app }: UniversalToolProps) {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { user, updateCredits } = useAuthStore();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please login to use this tool.',
        variant: 'destructive',
      });
      return;
    }

    if (user.credits < app.creditCost) {
      toast({
        title: 'Insufficient Credits',
        description: `You need ${app.creditCost} credits to use this tool.`,
        variant: 'destructive',
      });
      return;
    }

    if (!prompt.trim()) {
      toast({
        title: 'Input Required',
        description: 'Please enter a prompt.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setResult('');

    try {
      // Determine endpoint based on category
      const endpoint = app.category === 'image' || app.category === 'avatar' 
        ? '/api/models/generate' // Placeholder for image generation
        : '/api/agents'; // Use agents for text/logic

      const body = app.category === 'image' || app.category === 'avatar'
        ? {
            model: 'stable-diffusion-xl-base-1.0', // Default image model
            prompt: prompt,
            n: 1,
            size: '1024x1024'
          }
        : {
            prompt: prompt,
            config: {
              name: app.name,
              model: 'llama3.2:latest',
              systemPrompt: `You are ${app.name}. ${app.description}. Provide helpful, accurate, and professional responses.`,
              tools: [],
              temperature: 0.7,
              maxTokens: 2048
            }
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error('Failed to generate content');
      }

      const data = await response.json();
      
      // Handle different response formats
      const generatedContent = data.response || (data.data && data.data[0]?.url) || JSON.stringify(data);
      setResult(generatedContent);
      
      // Deduct credits
      updateCredits(-app.creditCost);
      
      toast({
        title: 'Success',
        description: 'Content generated successfully!',
      });
    } catch (error) {
      console.error('Generation error:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate content. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <Card className="p-6 bg-slate-900/50 border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Input</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {app.category === 'image' ? 'Image Description' : 'Your Prompt'}
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={app.category === 'image' ? "Describe the image you want to generate..." : "Enter your prompt here..."}
                className="w-full h-40 bg-slate-800 border-slate-700 rounded-lg p-4 text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
              />
            </div>
            
            <div className="flex items-center justify-between pt-4">
              <span className="text-sm text-slate-400">
                Cost: <span className="text-teal-400 font-semibold">{app.creditCost} credits</span>
              </span>
              <Button 
                onClick={handleGenerate} 
                disabled={isLoading || !prompt.trim()}
                className="bg-teal-600 hover:bg-teal-700 text-white min-w-[120px]"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin mr-2">⟳</span>
                    Generating...
                  </>
                ) : (
                  <>
                    <span className="mr-2">✨</span>
                    Generate
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="p-6 bg-slate-900/50 border-slate-700 min-h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-4">Output</h3>
          
          {result ? (
            <div className="flex-1 rounded-lg bg-slate-800/50 p-4 overflow-auto">
              {app.category === 'image' || app.category === 'avatar' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={result} alt="Generated content" className="w-full h-auto rounded-lg" />
              ) : (
                <pre className="whitespace-pre-wrap text-slate-300 font-mono text-sm">
                  {result}
                </pre>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-700 rounded-lg">
              <span className="text-4xl mb-4">🎯</span>
              <p>Generated content will appear here</p>
            </div>
          )}
          
          {result && (
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => {
                navigator.clipboard.writeText(result);
                toast({ title: 'Copied', description: 'Copied to clipboard' });
              }}>
                Copy
              </Button>
              <Button variant="outline" size="sm">
                Download
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
