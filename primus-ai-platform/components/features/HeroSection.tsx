'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Play, 
  Sparkles, 
  MessageSquare, 
  Image, 
  Mic, 
  Video,
  Star
} from 'lucide-react';
import Button from '../ui/Button';

const floatingIcons = [
  { icon: MessageSquare, delay: 0, position: 'top-20 left-[10%]' },
  { icon: Image, delay: 0.2, position: 'top-32 right-[15%]' },
  { icon: Mic, delay: 0.4, position: 'bottom-32 left-[20%]' },
  { icon: Video, delay: 0.6, position: 'bottom-20 right-[10%]' },
  { icon: Sparkles, delay: 0.8, position: 'top-1/2 left-[5%]' },
];

const stats = [
  { value: '50+', label: 'AI Tools' },
  { value: '10M+', label: 'Generations' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.9', label: 'Rating', icon: Star },
];

export const HeroSection: React.FC = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-primus-mesh">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Orbs */}
        <motion.div
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-600/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            x: [0, -100, 0],
            y: [0, 50, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"
        />

        {/* Grid Pattern */}
        <div className="absolute inset-0 pattern-grid opacity-30" />

        {/* Floating Icons */}
        {floatingIcons.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0.3, 0.6, 0.3],
              scale: 1,
              y: [0, -20, 0],
            }}
            transition={{ 
              delay: item.delay,
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            className={`absolute ${item.position} hidden lg:block`}
          >
            <div className="p-4 rounded-2xl glass border border-white/10">
              <item.icon className="w-8 h-8 text-teal-400" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <div className="text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-600/10 border border-teal-600/30 mb-8"
          >
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span className="text-sm text-teal-400 font-medium">
              Next-Gen AI Platform - Now Available
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight"
          >
            Unleash the Power of
            <br />
            <span className="text-gradient-primus">Artificial Intelligence</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto mb-10"
          >
            Generate text, images, voice, video, and more with our comprehensive 
            suite of AI tools. Pay only for what you use.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/register">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                Start Creating Free
              </Button>
            </Link>
            <Link href="/apps">
              <Button variant="secondary" size="lg" leftIcon={<Play className="w-5 h-5" />}>
                Explore AI Apps
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-3xl md:text-4xl font-bold text-white">
                    {stat.value}
                  </span>
                  {stat.icon && <stat.icon className="w-6 h-6 text-yellow-400 fill-yellow-400" />}
                </div>
                <span className="text-slate-500 text-sm">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Hero Image/Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-20 relative"
        >
          <div className="relative mx-auto max-w-5xl">
            {/* Glow Effect */}
            <div className="absolute -inset-4 bg-gradient-to-r from-teal-600/20 via-transparent to-orange-500/20 rounded-3xl blur-xl" />
            
            {/* Dashboard Preview */}
            <div className="relative glass-card rounded-2xl overflow-hidden border border-white/10">
              {/* Top Bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 text-center">
                  <span className="text-xs text-slate-500">app.primussolutions.ai</span>
                </div>
              </div>

              {/* Content Preview */}
              <div className="p-6 bg-gradient-to-br from-slate-900/90 to-slate-800/90">
                <div className="grid grid-cols-3 gap-4">
                  {/* Sidebar */}
                  <div className="col-span-1 space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
                        <div className="w-8 h-8 rounded-lg bg-teal-600/20" />
                        <div className="flex-1">
                          <div className="h-2 w-20 bg-slate-700 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Main Content */}
                  <div className="col-span-2 space-y-4">
                    <div className="h-32 rounded-xl bg-gradient-to-r from-teal-600/30 to-orange-500/30 flex items-center justify-center">
                      <Sparkles className="w-12 h-12 text-white/30" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-24 rounded-xl bg-slate-800/50" />
                      <div className="h-24 rounded-xl bg-slate-800/50" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trusted By */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-20 text-center"
        >
          <p className="text-slate-500 text-sm mb-8">Trusted by innovative teams worldwide</p>
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-50">
            {['TechCorp', 'InnovateLabs', 'DataFlow', 'CloudFirst', 'AIVentures'].map((company) => (
              <div key={company} className="text-2xl font-bold text-slate-600">
                {company}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;


