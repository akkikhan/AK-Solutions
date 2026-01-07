'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Sparkles,
  TrendingUp,
  Zap,
  Clock,
  ArrowRight,
  MessageSquare,
  Image,
  Mic,
  Video,
  FileText,
  User,
  CreditCard,
  Activity,
  BarChart3,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

const quickActions = [
  { name: 'Start Chat', icon: MessageSquare, href: '/tools/text-generator', color: 'from-teal-500 to-teal-700' },
  { name: 'Generate Image', icon: Image, href: '/tools/image-generator', color: 'from-purple-500 to-purple-700' },
  { name: 'Create Voice', icon: Mic, href: '/tools/voice-generator', color: 'from-pink-500 to-pink-700' },
  { name: 'Make Video', icon: Video, href: '/tools/video-generator', color: 'from-red-500 to-red-700' },
];

const recentActivity = [
  { type: 'chat', message: 'Generated response for "Explain quantum computing"', time: '2 min ago', credits: 2 },
  { type: 'image', message: 'Created 4 images of "Futuristic city at night"', time: '15 min ago', credits: 20 },
  { type: 'voice', message: 'Generated audio for marketing script', time: '1 hour ago', credits: 6 },
  { type: 'video', message: 'Created promotional video clip', time: '3 hours ago', credits: 30 },
];

const popularApps = [
  { name: 'Primus Chat', description: 'AI conversations', icon: MessageSquare, usage: '125K users', href: '/tools/text-generator' },
  { name: 'Primus Imagine', description: 'Image generation', icon: Image, usage: '89K users', href: '/tools/image-generator' },
  { name: 'Primus Voice', description: 'Text to speech', icon: Mic, usage: '67K users', href: '/tools/voice-generator' },
  { name: 'Primus Docs', description: 'Document editor', icon: FileText, usage: '45K users', href: '/tools/document-editor' },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user as any;

  const stats = [
    { label: 'Available Credits', value: user?.credits?.toLocaleString() || '0', icon: Zap, change: '+500', color: 'text-teal-400' },
    { label: 'Generations Today', value: '24', icon: Activity, change: '+12%', color: 'text-purple-400' },
    { label: 'Total Generations', value: '1,234', icon: BarChart3, change: '+28%', color: 'text-orange-400' },
    { label: 'Time Saved', value: '48h', icon: Clock, change: 'This month', color: 'text-pink-400' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-white mb-2"
          >
            Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋
          </motion.h1>
          <p className="text-slate-400">
            Here&apos;s what&apos;s happening with your AI generations today.
          </p>
        </div>
        <Link href="/credits">
          <Button variant="accent" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Buy Credits
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card variant="glass" className="relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <p className={`text-sm ${stat.color} mt-1`}>
                    <TrendingUp className="w-3 h-3 inline mr-1" />
                    {stat.change}
                  </p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-white/5 rounded-full blur-xl" />
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.name} href={action.href}>
              <Card variant="bordered" className="group cursor-pointer text-center">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-7 h-7 text-white" />
                </div>
                <p className="text-white font-medium">{action.name}</p>
              </Card>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2"
        >
          <Card variant="glass" padding="none" className="overflow-hidden">
            <div className="p-6 border-b border-slate-800">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">Recent Activity</h2>
                <Link href="/history" className="text-sm text-teal-400 hover:text-teal-300">
                  View all
                </Link>
              </div>
            </div>
            <div className="divide-y divide-slate-800">
              {recentActivity.map((activity, index) => (
                <div key={index} className="p-4 hover:bg-slate-800/30 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${activity.type === 'chat' ? 'bg-teal-600/20 text-teal-400' :
                      activity.type === 'image' ? 'bg-purple-600/20 text-purple-400' :
                        activity.type === 'voice' ? 'bg-pink-600/20 text-pink-400' :
                          'bg-red-600/20 text-red-400'
                      }`}>
                      {activity.type === 'chat' && <MessageSquare className="w-5 h-5" />}
                      {activity.type === 'image' && <Image className="w-5 h-5" />}
                      {activity.type === 'voice' && <Mic className="w-5 h-5" />}
                      {activity.type === 'video' && <Video className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{activity.message}</p>
                      <p className="text-xs text-slate-500">{activity.time}</p>
                    </div>
                    <Badge variant="default" size="sm">
                      -{activity.credits} credits
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Popular Apps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card variant="glass" padding="none" className="overflow-hidden">
            <div className="p-6 border-b border-slate-800">
              <h2 className="text-xl font-semibold text-white">Popular Apps</h2>
            </div>
            <div className="p-4 space-y-3">
              {popularApps.map((app) => (
                <Link key={app.name} href={app.href}>
                  <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer">
                    <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                      <app.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{app.name}</p>
                      <p className="text-xs text-slate-500">{app.description}</p>
                    </div>
                    <span className="text-xs text-slate-400">{app.usage}</span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="p-4 border-t border-slate-800">
              <Link href="/apps">
                <Button variant="outline" size="sm" fullWidth>
                  Explore All Apps
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Upgrade Banner */}
      {user?.plan === 'free' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card variant="gradient" className="relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Upgrade to Professional</h3>
                  <p className="text-slate-400">
                    Get 5,000 credits/month, API access, and priority support
                  </p>
                </div>
              </div>
              <Link href="/pricing">
                <Button variant="accent" size="lg">
                  Upgrade Now
                </Button>
              </Link>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          </Card>
        </motion.div>
      )}
    </div>
  );
}
