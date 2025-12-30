'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Settings,
  Zap,
  Loader2,
  User,
  Bot,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

export default function VoiceCallPage() {
  const { user, updateCredits } = useAuthStore();
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [isConnecting, setIsConnecting] = useState(false);

  const handleStartCall = async () => {
    setIsConnecting(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsCallActive(true);
    setIsConnecting(false);
    
    // Start timer
    const interval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(interval);
  };

  const handleEndCall = () => {
    setIsCallActive(false);
    setCallDuration(0);
    updateCredits(-Math.ceil(callDuration / 60) * 5);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-green-600/20">
            <Phone className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Voice Call</h1>
            <p className="text-sm text-slate-400">Real-time voice chat using AI</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          5 credits/minute
        </Badge>
      </div>

      {/* Call Interface */}
      <Card variant="gradient" className="max-w-2xl mx-auto">
        <div className="text-center py-12">
          {/* Avatar */}
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center mx-auto mb-6">
            {isCallActive ? (
              <Bot className="w-16 h-16 text-white animate-pulse" />
            ) : (
              <User className="w-16 h-16 text-white" />
            )}
          </div>

          {/* Status */}
          {isConnecting ? (
            <>
              <Loader2 className="w-8 h-8 text-green-400 animate-spin mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Connecting...</h2>
              <p className="text-slate-400">Establishing connection to AI assistant</p>
            </>
          ) : isCallActive ? (
            <>
              <h2 className="text-2xl font-bold text-white mb-2">Call Active</h2>
              <p className="text-green-400 mb-4">{formatTime(callDuration)}</p>
              <p className="text-slate-400">Speaking with Primus AI Assistant</p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-white mb-2">Ready to Call</h2>
              <p className="text-slate-400 mb-6">Start a voice conversation with AI</p>
            </>
          )}

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mt-8">
            {isCallActive ? (
              <>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`
                    w-14 h-14 rounded-full flex items-center justify-center transition-all
                    ${isMuted
                      ? 'bg-red-600 text-white hover:bg-red-500'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                    }
                  `}
                >
                  {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                <button
                  onClick={handleEndCall}
                  className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center hover:bg-red-500 transition-colors"
                >
                  <PhoneOff className="w-7 h-7 text-white" />
                </button>
                <button
                  onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                  className={`
                    w-14 h-14 rounded-full flex items-center justify-center transition-all
                    ${isSpeakerOn
                      ? 'bg-teal-600 text-white hover:bg-teal-500'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                    }
                  `}
                >
                  {isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
                </button>
              </>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={handleStartCall}
                disabled={isConnecting}
                leftIcon={<Phone className="w-6 h-6" />}
                className="bg-green-600 hover:bg-green-500 px-8 py-4 text-lg"
              >
                Start Call
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Info Card */}
      <Card variant="glass">
        <h3 className="text-lg font-semibold text-white mb-4">How It Works</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { step: '1', title: 'Start Call', description: 'Click to begin voice conversation' },
            { step: '2', title: 'Speak Naturally', description: 'Talk to AI like a normal conversation' },
            { step: '3', title: 'Get Responses', description: 'AI responds with natural voice' },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-12 h-12 rounded-full bg-green-600/20 flex items-center justify-center mx-auto mb-3">
                <span className="text-green-400 font-bold">{item.step}</span>
              </div>
              <h4 className="text-white font-medium mb-1">{item.title}</h4>
              <p className="text-sm text-slate-400">{item.description}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

