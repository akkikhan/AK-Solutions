'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Image, 
  Mic, 
  Video, 
  FileText, 
  User,
  Code,
  BarChart,
  Languages,
  Music,
  Box,
  Presentation,
  Zap,
  Shield,
  Wallet,
  Globe
} from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

const aiApps = [
  { 
    name: 'Primus Chat', 
    description: 'Advanced conversational AI for chat, coding, and analysis',
    icon: MessageSquare, 
    color: 'from-teal-500 to-teal-700',
    badge: 'Popular'
  },
  { 
    name: 'Primus Imagine', 
    description: 'Generate stunning images from text descriptions',
    icon: Image, 
    color: 'from-purple-500 to-purple-700',
    badge: 'New'
  },
  { 
    name: 'Primus Voice', 
    description: 'Natural text-to-speech with 50+ lifelike voices',
    icon: Mic, 
    color: 'from-pink-500 to-pink-700',
    badge: null
  },
  { 
    name: 'Primus Video', 
    description: 'Create AI-powered videos from prompts',
    icon: Video, 
    color: 'from-red-500 to-red-700',
    badge: 'New'
  },
  { 
    name: 'Primus Docs', 
    description: 'AI-powered document editing and creation',
    icon: FileText, 
    color: 'from-blue-500 to-blue-700',
    badge: null
  },
  { 
    name: 'Primus Avatar', 
    description: 'Create unique AI-generated avatars',
    icon: User, 
    color: 'from-orange-500 to-orange-700',
    badge: 'Popular'
  },
  { 
    name: 'Primus Code', 
    description: 'AI coding assistant for any programming language',
    icon: Code, 
    color: 'from-emerald-500 to-emerald-700',
    badge: null
  },
  { 
    name: 'Primus Analytics', 
    description: 'Analyze data and generate insights with AI',
    icon: BarChart, 
    color: 'from-cyan-500 to-cyan-700',
    badge: null
  },
];

const platformFeatures = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Get results in seconds with our optimized AI infrastructure. No waiting, no queues.',
  },
  {
    icon: Wallet,
    title: 'Pay As You Go',
    description: 'Only pay for what you use. No subscriptions required. Credits never expire.',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Bank-level encryption and SOC 2 compliance. Your data is always protected.',
  },
  {
    icon: Globe,
    title: 'Global Access',
    description: 'Access from anywhere with our worldwide CDN. Fast connections globally.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const FeaturesSection: React.FC = () => {
  return (
    <section className="py-24 bg-slate-950 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-30" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* AI Apps Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge variant="primary" size="md" className="mb-4">AI Applications</Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Powerful AI Tools at Your Fingertips
          </h2>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            From text to images, voice to video - create anything with our comprehensive suite of AI applications.
          </p>
        </motion.div>

        {/* Apps Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24"
        >
          {aiApps.map((app, index) => (
            <motion.div key={app.name} variants={itemVariants}>
              <Card variant="glass" hover className="h-full group cursor-pointer">
                <div className="relative">
                  {app.badge && (
                    <div className="absolute -top-2 -right-2">
                      <Badge variant={app.badge === 'New' ? 'accent' : 'primary'}>
                        {app.badge}
                      </Badge>
                    </div>
                  )}
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${app.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <app.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{app.name}</h3>
                  <p className="text-slate-400 text-sm">{app.description}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Platform Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge variant="accent" size="md" className="mb-4">Platform Benefits</Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Why Choose Primus Solutions
          </h2>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Built for performance, security, and ease of use. Everything you need to create with AI.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {platformFeatures.map((feature, index) => (
            <motion.div key={feature.title} variants={itemVariants}>
              <Card variant="bordered" hover className="text-center h-full">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-600/20 to-orange-500/20 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-teal-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* API Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-24"
        >
          <div className="bg-gradient-to-r from-teal-900/30 via-slate-900/50 to-orange-900/30 rounded-3xl p-8 md:p-12 border border-slate-800">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <Badge variant="success" size="md" className="mb-4">API Access</Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Build with Our APIs
                </h2>
                <p className="text-slate-400 mb-6">
                  Integrate AI capabilities directly into your applications with our comprehensive API suite. 
                  RESTful endpoints, SDKs for major languages, and detailed documentation.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="default">Chat API</Badge>
                  <Badge variant="default">Image API</Badge>
                  <Badge variant="default">Voice API</Badge>
                  <Badge variant="default">Vision API</Badge>
                  <Badge variant="default">Embeddings API</Badge>
                </div>
              </div>
              <div className="relative">
                <div className="bg-slate-900 rounded-xl p-4 font-mono text-sm overflow-hidden">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <pre className="text-slate-400 overflow-x-auto">
{`curl https://api.primussolutions.ai/v1/chat \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "primus-gpt-4",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'`}
                  </pre>
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-teal-600/20 rounded-full blur-xl" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;


