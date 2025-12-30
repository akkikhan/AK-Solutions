'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, Package, Code, Palette, Sparkles, Download, Upload,
  Settings, Play, CheckCircle, XCircle, AlertTriangle, AlertCircle, Loader2,
  Image, FileText, Shield, Zap, Database, Layout, Layers,
  Plus, Trash2, Eye, RefreshCw, Terminal, FolderOpen, Save,
  ChevronRight, ChevronDown, Monitor, Smartphone, Tablet,
  Type, Box, Grid, Menu, Navigation, MousePointer, Link,
  ExternalLink, Search, ShoppingCart, User, Mail, Phone,
  MapPin, Calendar, Star, Heart, Share2, MessageSquare,
  BarChart3, PieChart, TrendingUp, Cpu, Cloud, Server, Copy,
  CreditCard, Info, HelpCircle, BookOpen, Lightbulb, X
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';

interface WebsiteConfig {
  name: string;
  domain: string;
  description: string;
  framework: 'nextjs' | 'react' | 'vue' | 'html' | 'astro';
  styling: 'tailwind' | 'css' | 'scss' | 'styled';
  pages: Page[];
  theme: Theme;
  features: string[];
}

interface Page {
  id: string;
  name: string;
  path: string;
  template: string;
  sections: Section[];
}

interface Section {
  id: string;
  type: string;
  name: string;
  order: number;
}

interface Theme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
  darkMode: boolean;
}

const sectionTypes = [
  { id: 'hero', name: 'Hero Section', icon: Layout, description: 'Full-width hero with CTA' },
  { id: 'features', name: 'Features Grid', icon: Grid, description: 'Feature cards layout' },
  { id: 'about', name: 'About Section', icon: User, description: 'Company/personal info' },
  { id: 'services', name: 'Services', icon: Box, description: 'Services showcase' },
  { id: 'testimonials', name: 'Testimonials', icon: MessageSquare, description: 'Customer reviews' },
  { id: 'pricing', name: 'Pricing Tables', icon: CreditCard, description: 'Pricing plans' },
  { id: 'team', name: 'Team Section', icon: User, description: 'Team members grid' },
  { id: 'gallery', name: 'Image Gallery', icon: Image, description: 'Photo/portfolio gallery' },
  { id: 'blog', name: 'Blog Grid', icon: FileText, description: 'Blog posts grid' },
  { id: 'contact', name: 'Contact Form', icon: Mail, description: 'Contact information' },
  { id: 'faq', name: 'FAQ Section', icon: MessageSquare, description: 'Frequently asked questions' },
  { id: 'cta', name: 'Call to Action', icon: MousePointer, description: 'Conversion banner' },
  { id: 'stats', name: 'Statistics', icon: BarChart3, description: 'Numbers & metrics' },
  { id: 'newsletter', name: 'Newsletter', icon: Mail, description: 'Email subscription' },
  { id: 'footer', name: 'Footer', icon: Navigation, description: 'Site footer' },
];

const websiteTemplates = [
  { id: 'landing', name: 'Landing Page', description: 'Single page marketing site', icon: Layout },
  { id: 'business', name: 'Business Site', description: 'Corporate website', icon: Box },
  { id: 'portfolio', name: 'Portfolio', description: 'Creative portfolio', icon: Image },
  { id: 'blog', name: 'Blog', description: 'Content/news site', icon: FileText },
  { id: 'ecommerce', name: 'E-Commerce', description: 'Online store', icon: ShoppingCart },
  { id: 'saas', name: 'SaaS Product', description: 'Software product site', icon: Cloud },
  { id: 'dashboard', name: 'Dashboard', description: 'Admin panel', icon: BarChart3 },
  { id: 'docs', name: 'Documentation', description: 'Technical docs site', icon: FileText },
];

const fontFamilies = [
  'Inter', 'Roboto', 'Open Sans', 'Poppins', 'Montserrat', 
  'Lato', 'Raleway', 'Nunito', 'Playfair Display', 'Space Grotesk'
];

const colorPresets = [
  { name: 'Ocean', primary: '#0ea5e9', secondary: '#06b6d4', accent: '#f59e0b' },
  { name: 'Forest', primary: '#10b981', secondary: '#059669', accent: '#f97316' },
  { name: 'Sunset', primary: '#f43f5e', secondary: '#ec4899', accent: '#eab308' },
  { name: 'Night', primary: '#6366f1', secondary: '#8b5cf6', accent: '#22d3ee' },
  { name: 'Earth', primary: '#78716c', secondary: '#a8a29e', accent: '#ca8a04' },
  { name: 'Candy', primary: '#f472b6', secondary: '#c084fc', accent: '#34d399' },
];

interface CreditCard {
  id: string;
  name: string;
  icon: any;
  description: string;
}

export default function WebsiteBuilderPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('landing');
  const [viewportSize, setViewportSize] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [config, setConfig] = useState<WebsiteConfig>({
    name: 'My Website',
    domain: 'mywebsite.com',
    description: 'A beautiful website built with AI',
    framework: 'nextjs',
    styling: 'tailwind',
    pages: [
      { 
        id: '1', 
        name: 'Home', 
        path: '/', 
        template: 'landing',
        sections: [
          { id: 's1', type: 'hero', name: 'Hero', order: 1 },
          { id: 's2', type: 'features', name: 'Features', order: 2 },
          { id: 's3', type: 'about', name: 'About', order: 3 },
          { id: 's4', type: 'footer', name: 'Footer', order: 4 },
        ]
      },
    ],
    theme: {
      primaryColor: '#6366f1',
      secondaryColor: '#8b5cf6',
      accentColor: '#22d3ee',
      fontFamily: 'Inter',
      borderRadius: 'lg',
      darkMode: true,
    },
    features: ['responsive', 'seo', 'analytics'],
  });
  const [activePage, setActivePage] = useState<string>('1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [activeCodeTab, setActiveCodeTab] = useState<'page' | 'component' | 'styles' | 'config'>('page');
  const [aiPrompt, setAiPrompt] = useState('');
  const [draggedSection, setDraggedSection] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const steps = [
    { id: 1, name: 'Template', icon: Package },
    { id: 2, name: 'Pages', icon: Layers },
    { id: 3, name: 'Sections', icon: Layout },
    { id: 4, name: 'Theme', icon: Palette },
    { id: 5, name: 'Generate', icon: Code },
  ];

  const currentPage = config.pages.find(p => p.id === activePage);

  const addPage = () => {
    const newPage: Page = {
      id: Date.now().toString(),
      name: 'New Page',
      path: '/new-page',
      template: 'blank',
      sections: [],
    };
    setConfig({ ...config, pages: [...config.pages, newPage] });
    setActivePage(newPage.id);
  };

  const removePage = (id: string) => {
    if (config.pages.length === 1) return;
    setConfig({ ...config, pages: config.pages.filter(p => p.id !== id) });
    if (activePage === id) {
      setActivePage(config.pages[0].id);
    }
  };

  const addSection = (type: string) => {
    if (!currentPage) return;
    const newSection: Section = {
      id: Date.now().toString(),
      type,
      name: sectionTypes.find(s => s.id === type)?.name || type,
      order: currentPage.sections.length + 1,
    };
    const updatedPages = config.pages.map(p => 
      p.id === activePage 
        ? { ...p, sections: [...p.sections, newSection] }
        : p
    );
    setConfig({ ...config, pages: updatedPages });
  };

  const removeSection = (sectionId: string) => {
    const updatedPages = config.pages.map(p => 
      p.id === activePage 
        ? { ...p, sections: p.sections.filter(s => s.id !== sectionId) }
        : p
    );
    setConfig({ ...config, pages: updatedPages });
  };

  const applyColorPreset = (preset: typeof colorPresets[0]) => {
    setConfig({
      ...config,
      theme: {
        ...config.theme,
        primaryColor: preset.primary,
        secondaryColor: preset.secondary,
        accentColor: preset.accent,
      },
    });
  };

  const generateWebsite = async () => {
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/builders/website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: config.name,
          framework: config.framework,
          styling: config.styling,
          pages: config.pages,
          theme: config.theme,
          prompt: aiPrompt,
        }),
      });

      const result = await response.json();
      if (result.success && result.code) {
        setGeneratedCode(result.code);
      } else {
        setGeneratedCode(generateDefaultPageCode());
      setSuccessMessage('Website code generated successfully!');
      setTimeout(() => setSuccessMessage(null), 5000);
      }
    } catch (error: any) {
      console.error('Website generation failed:', error);
      setError(error.message || 'Failed to generate website code. Using default template.');
      setGeneratedCode(generateDefaultPageCode());
      setTimeout(() => setError(null), 5000);
    }
    
    setIsGenerating(false);
    setActiveStep(5);
  };

  const generateDefaultPageCode = () => {
    return `// ${config.framework === 'nextjs' ? 'app/page.tsx' : 'src/App.tsx'}
${config.framework === 'nextjs' ? "'use client';\n\n" : ''}import React from 'react';
${currentPage?.sections.map(s => `import { ${s.type.charAt(0).toUpperCase() + s.type.slice(1)}Section } from '@/components/sections/${s.type}';`).join('\n')}

export default function ${currentPage?.name.replace(/\s+/g, '') || 'Home'}Page() {
  return (
    <main className="min-h-screen bg-${config.theme.darkMode ? 'slate-950' : 'white'}">
      {/* ${config.name} */}
${currentPage?.sections.map(s => `      <${s.type.charAt(0).toUpperCase() + s.type.slice(1)}Section />`).join('\n')}
    </main>
  );
}`;
  };

  const generateComponentCode = () => {
    const firstSection = currentPage?.sections[0];
    if (!firstSection) return '// No sections added yet';

    if (firstSection.type === 'hero') {
      return `// components/sections/hero.tsx
import React from 'react';
import { Button } from '@/components/ui/button';

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[${config.theme.primaryColor}] via-[${config.theme.secondaryColor}] to-slate-900" />
      
      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
          ${config.name}
        </h1>
        <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-2xl mx-auto">
          ${config.description}
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button size="lg" className="bg-white text-slate-900 hover:bg-white/90">
            Get Started
          </Button>
          <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
            Learn More
          </Button>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-950 to-transparent" />
    </section>
  );
}`;
    }

    return `// components/sections/${firstSection.type}.tsx
import React from 'react';

export function ${firstSection.type.charAt(0).toUpperCase() + firstSection.type.slice(1)}Section() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">
          ${firstSection.name}
        </h2>
        {/* Section content */}
      </div>
    </section>
  );
}`;
  };

  const generateStylesCode = () => {
    return `/* styles/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --primary: ${config.theme.primaryColor};
  --secondary: ${config.theme.secondaryColor};
  --accent: ${config.theme.accentColor};
  --font-family: '${config.theme.fontFamily}', sans-serif;
  --border-radius: ${
    config.theme.borderRadius === 'none' ? '0' :
    config.theme.borderRadius === 'sm' ? '0.25rem' :
    config.theme.borderRadius === 'md' ? '0.5rem' :
    config.theme.borderRadius === 'lg' ? '0.75rem' :
    '9999px'
  };
}

body {
  font-family: var(--font-family);
  ${config.theme.darkMode ? `
  background-color: #0f172a;
  color: #f1f5f9;` : `
  background-color: #ffffff;
  color: #1e293b;`}
}

@layer components {
  .btn-primary {
    @apply px-6 py-3 rounded-[var(--border-radius)] font-medium transition-all;
    background-color: var(--primary);
    color: white;
  }
  
  .btn-primary:hover {
    filter: brightness(1.1);
    transform: translateY(-1px);
  }
  
  .section-heading {
    @apply text-4xl font-bold tracking-tight;
  }
  
  .card {
    @apply p-6 rounded-[var(--border-radius)] border;
    ${config.theme.darkMode ? 
      'background-color: #1e293b; border-color: #334155;' : 
      'background-color: #ffffff; border-color: #e2e8f0;'}
  }
}`;
  };

  const generateConfigCode = () => {
    if (config.framework === 'nextjs') {
      return `// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  experimental: {
    optimizeCss: true,
  },
};

module.exports = nextConfig;

// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: '${config.theme.darkMode ? 'class' : 'media'}',
  theme: {
    extend: {
      colors: {
        primary: '${config.theme.primaryColor}',
        secondary: '${config.theme.secondaryColor}',
        accent: '${config.theme.accentColor}',
      },
      fontFamily: {
        sans: ['${config.theme.fontFamily}', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '${
          config.theme.borderRadius === 'none' ? '0' :
          config.theme.borderRadius === 'sm' ? '0.25rem' :
          config.theme.borderRadius === 'md' ? '0.5rem' :
          config.theme.borderRadius === 'lg' ? '0.75rem' :
          '9999px'
        }',
      },
    },
  },
  plugins: [],
};

export default config;`;
    }
    return '// Configuration for selected framework';
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Website Builder</h1>
                <p className="text-slate-400 text-sm">AI-Powered Website & Web App Builder</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Tutorial Button */}
              <button 
                onClick={() => setShowTutorial(true)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors border border-slate-700"
              >
                <BookOpen className="w-4 h-4" />
                <span>Tutorial</span>
              </button>

              {/* Viewport Selector */}
              <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
                <button
                  onClick={() => setViewportSize('desktop')}
                  className={`p-2 rounded-md transition-all ${
                    viewportSize === 'desktop' ? 'bg-purple-600 text-white' : 'text-slate-400'
                  }`}
                >
                  <Monitor className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewportSize('tablet')}
                  className={`p-2 rounded-md transition-all ${
                    viewportSize === 'tablet' ? 'bg-purple-600 text-white' : 'text-slate-400'
                  }`}
                >
                  <Tablet className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewportSize('mobile')}
                  className={`p-2 rounded-md transition-all ${
                    viewportSize === 'mobile' ? 'bg-purple-600 text-white' : 'text-slate-400'
                  }`}
                >
                  <Smartphone className="w-5 h-5" />
                </button>
              </div>

              {/* Framework Badge */}
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium">
                {config.framework === 'nextjs' ? 'Next.js 14' : 
                 config.framework === 'react' ? 'React 18' :
                 config.framework === 'vue' ? 'Vue 3' :
                 config.framework === 'astro' ? 'Astro' : 'HTML5'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1920px] mx-auto px-6 py-8">
        {/* Steps Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => setActiveStep(step.id)}
                  className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all ${
                    activeStep === step.id
                      ? 'bg-purple-600 text-white'
                      : activeStep > step.id
                      ? 'bg-purple-600/30 text-purple-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activeStep >= step.id ? 'bg-purple-500/30' : 'bg-slate-700'
                  }`}>
                    {activeStep > step.id ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-4 h-4" />
                    )}
                  </div>
                  <span className="font-medium">{step.name}</span>
                </button>
                {index < steps.length - 1 && (
                  <ChevronRight className="w-6 h-6 mx-4 text-slate-600" />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="col-span-8">
            <AnimatePresence mode="wait">
              {/* Step 1: Template Selection */}
              {activeStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <h2 className="text-2xl font-bold text-white mb-6">Choose a Template</h2>
                  <div className="grid grid-cols-4 gap-4">
                    {websiteTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => setSelectedTemplate(template.id)}
                        className={`p-6 rounded-xl border-2 transition-all text-left ${
                          selectedTemplate === template.id
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-slate-700 bg-slate-800/50 hover:border-purple-500/50'
                        }`}
                      >
                        <template.icon className={`w-10 h-10 mb-4 ${
                          selectedTemplate === template.id ? 'text-purple-400' : 'text-slate-400'
                        }`} />
                        <h3 className="text-lg font-semibold text-white mb-1">{template.name}</h3>
                        <p className="text-sm text-slate-400">{template.description}</p>
                      </button>
                    ))}
                  </div>

                  {/* Framework Selection */}
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-white mb-4">Framework</h3>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { id: 'nextjs', name: 'Next.js', icon: '⚡' },
                        { id: 'react', name: 'React', icon: '⚛️' },
                        { id: 'vue', name: 'Vue.js', icon: '💚' },
                        { id: 'astro', name: 'Astro', icon: '🚀' },
                        { id: 'html', name: 'HTML/CSS', icon: '📄' },
                      ].map(fw => (
                        <button
                          key={fw.id}
                          onClick={() => setConfig({ ...config, framework: fw.id as any })}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all ${
                            config.framework === fw.id
                              ? 'border-purple-500 bg-purple-500/10 text-white'
                              : 'border-slate-700 text-slate-400 hover:border-purple-500/50'
                          }`}
                        >
                          <span>{fw.icon}</span>
                          <span>{fw.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Website Info */}
                  <div className="mt-8 grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Website Name</label>
                      <input
                        type="text"
                        value={config.name}
                        onChange={(e) => setConfig({ ...config, name: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Domain</label>
                      <input
                        type="text"
                        value={config.domain}
                        onChange={(e) => setConfig({ ...config, domain: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-sm text-slate-400 block mb-2">Description</label>
                      <textarea
                        value={config.description}
                        onChange={(e) => setConfig({ ...config, description: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Pages */}
              {activeStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Website Pages</h2>
                    <Button variant="secondary" onClick={addPage}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Page
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {config.pages.map((page) => (
                      <div
                        key={page.id}
                        onClick={() => setActivePage(page.id)}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                          activePage === page.id
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-slate-700 bg-slate-800/50 hover:border-purple-500/50'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <input
                            type="text"
                            value={page.name}
                            onChange={(e) => {
                              const updated = config.pages.map(p =>
                                p.id === page.id ? { ...p, name: e.target.value } : p
                              );
                              setConfig({ ...config, pages: updated });
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-transparent text-white font-medium focus:outline-none"
                          />
                          <div className="flex items-center gap-2 mt-1">
                            <input
                              type="text"
                              value={page.path}
                              onChange={(e) => {
                                const updated = config.pages.map(p =>
                                  p.id === page.id ? { ...p, path: e.target.value } : p
                                );
                                setConfig({ ...config, pages: updated });
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="bg-transparent text-sm text-slate-400 focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-slate-700 text-slate-400 px-2 py-1 rounded">
                            {page.sections.length} sections
                          </span>
                          {config.pages.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removePage(page.id);
                              }}
                              className="p-2 hover:bg-red-500/20 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Sections */}
              {activeStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <h2 className="text-2xl font-bold text-white mb-2">Page Sections</h2>
                  <p className="text-slate-400 mb-6">Editing: {currentPage?.name || 'Select a page'}</p>

                  {/* Current Sections */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-white mb-4">Current Sections</h3>
                    <div className="space-y-2">
                      {currentPage?.sections.map((section, index) => (
                        <div
                          key={section.id}
                          className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-700"
                        >
                          <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                            {sectionTypes.find(s => s.id === section.type)?.icon && (
                              <span className="text-sm">{index + 1}</span>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-medium">{section.name}</p>
                            <p className="text-xs text-slate-400">{section.type}</p>
                          </div>
                          <button
                            onClick={() => removeSection(section.id)}
                            className="p-2 hover:bg-red-500/20 rounded-lg text-slate-400 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      {currentPage?.sections.length === 0 && (
                        <p className="text-slate-500 text-center py-8">No sections added yet</p>
                      )}
                    </div>
                  </div>

                  {/* Available Sections */}
                  <h3 className="text-lg font-semibold text-white mb-4">Add Section</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {sectionTypes.map(section => (
                      <button
                        key={section.id}
                        onClick={() => addSection(section.id)}
                        className="flex items-center gap-3 p-4 rounded-xl border border-slate-700 bg-slate-800/50 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all text-left"
                      >
                        <section.icon className="w-8 h-8 text-slate-400" />
                        <div>
                          <p className="text-white font-medium">{section.name}</p>
                          <p className="text-xs text-slate-400">{section.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 4: Theme */}
              {activeStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <h2 className="text-2xl font-bold text-white mb-6">Theme & Styling</h2>

                  {/* Color Presets */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-white mb-4">Color Presets</h3>
                    <div className="flex flex-wrap gap-3">
                      {colorPresets.map(preset => (
                        <button
                          key={preset.name}
                          onClick={() => applyColorPreset(preset)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 hover:border-purple-500/50 transition-all"
                        >
                          <div className="flex gap-1">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.secondary }} />
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.accent }} />
                          </div>
                          <span className="text-white text-sm">{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Colors */}
                  <div className="grid grid-cols-3 gap-6 mb-8">
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Primary Color</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={config.theme.primaryColor}
                          onChange={(e) => setConfig({
                            ...config,
                            theme: { ...config.theme, primaryColor: e.target.value }
                          })}
                          className="w-12 h-12 rounded-xl border-0 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={config.theme.primaryColor}
                          onChange={(e) => setConfig({
                            ...config,
                            theme: { ...config.theme, primaryColor: e.target.value }
                          })}
                          className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Secondary Color</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={config.theme.secondaryColor}
                          onChange={(e) => setConfig({
                            ...config,
                            theme: { ...config.theme, secondaryColor: e.target.value }
                          })}
                          className="w-12 h-12 rounded-xl border-0 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={config.theme.secondaryColor}
                          onChange={(e) => setConfig({
                            ...config,
                            theme: { ...config.theme, secondaryColor: e.target.value }
                          })}
                          className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Accent Color</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={config.theme.accentColor}
                          onChange={(e) => setConfig({
                            ...config,
                            theme: { ...config.theme, accentColor: e.target.value }
                          })}
                          className="w-12 h-12 rounded-xl border-0 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={config.theme.accentColor}
                          onChange={(e) => setConfig({
                            ...config,
                            theme: { ...config.theme, accentColor: e.target.value }
                          })}
                          className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Typography */}
                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Font Family</label>
                      <select
                        value={config.theme.fontFamily}
                        onChange={(e) => setConfig({
                          ...config,
                          theme: { ...config.theme, fontFamily: e.target.value }
                        })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                      >
                        {fontFamilies.map(font => (
                          <option key={font} value={font}>{font}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Border Radius</label>
                      <select
                        value={config.theme.borderRadius}
                        onChange={(e) => setConfig({
                          ...config,
                          theme: { ...config.theme, borderRadius: e.target.value as any }
                        })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-purple-500 focus:outline-none"
                      >
                        <option value="none">None (Sharp)</option>
                        <option value="sm">Small</option>
                        <option value="md">Medium</option>
                        <option value="lg">Large</option>
                        <option value="full">Full (Pill)</option>
                      </select>
                    </div>
                  </div>

                  {/* Dark Mode Toggle */}
                  <div className="flex items-center justify-between p-4 bg-slate-800 rounded-xl">
                    <div>
                      <p className="text-white font-medium">Dark Mode</p>
                      <p className="text-sm text-slate-400">Use dark color scheme</p>
                    </div>
                    <button
                      onClick={() => setConfig({
                        ...config,
                        theme: { ...config.theme, darkMode: !config.theme.darkMode }
                      })}
                      className={`w-14 h-8 rounded-full transition-all ${
                        config.theme.darkMode ? 'bg-purple-600' : 'bg-slate-600'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full bg-white shadow-lg transform transition-all ${
                        config.theme.darkMode ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 5: Generate */}
              {activeStep === 5 && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Generate Website</h2>
                    <Button
                      variant="primary"
                      onClick={generateWebsite}
                      disabled={isGenerating}
                      className="bg-gradient-to-r from-purple-600 to-pink-600"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 mr-2" />
                          Generate with AI
                        </>
                      )}
                    </Button>
                  </div>

                  {/* AI Prompt */}
                  <div className="mb-6">
                    <label className="text-sm text-slate-400 block mb-2 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      Additional AI Instructions
                    </label>
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Add any additional instructions for the AI... e.g., 'Add parallax scrolling effects, include a dark glassmorphism design, add micro-animations'"
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none resize-none"
                    />
                  </div>

                  {/* Generated Code Tabs */}
                  <div>
                    <div className="flex items-center gap-1 mb-4 bg-slate-800 rounded-lg p-1">
                      {(['page', 'component', 'styles', 'config'] as const).map(tab => (
                        <button
                          key={tab}
                          onClick={() => setActiveCodeTab(tab)}
                          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                            activeCodeTab === tab
                              ? 'bg-purple-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab === 'page' ? 'Page Code' :
                           tab === 'component' ? 'Components' :
                           tab === 'styles' ? 'Styles' :
                           'Config'}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <div className="absolute top-2 right-2 flex items-center gap-2 z-10">
                        <button
                          onClick={() => copyToClipboard(
                            activeCodeTab === 'page' ? (generatedCode || generateDefaultPageCode()) :
                            activeCodeTab === 'component' ? generateComponentCode() :
                            activeCodeTab === 'styles' ? generateStylesCode() :
                            generateConfigCode()
                          )}
                          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 hover:text-white transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 hover:text-white transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>

                      <pre className="bg-slate-950 rounded-xl p-4 overflow-x-auto text-sm text-slate-300 max-h-[500px] overflow-y-auto">
                        <code>
                          {activeCodeTab === 'page' && (generatedCode || generateDefaultPageCode())}
                          {activeCodeTab === 'component' && generateComponentCode()}
                          {activeCodeTab === 'styles' && generateStylesCode()}
                          {activeCodeTab === 'config' && generateConfigCode()}
                        </code>
                      </pre>
                    </div>
                  </div>

                  {/* Download Options */}
                  <div className="mt-6 grid grid-cols-3 gap-4">
                    <Button 
                      variant="secondary" 
                      className="w-full"
                      onClick={() => {
                        const projectContent = `# ${config.name} Website Project\n\n## Generated Files\n\n### Page Code\n\`\`\`${config.framework === 'nextjs' ? 'tsx' : 'tsx'}\n${generatedCode || generateDefaultPageCode()}\n\`\`\`\n\n### Component Code\n\`\`\`tsx\n${generateComponentCode()}\n\`\`\`\n\n### Styles\n\`\`\`css\n${generateStylesCode()}\n\`\`\`\n\n### Config\n\`\`\`js\n${generateConfigCode()}\n\`\`\`\n`;
                        const blob = new Blob([projectContent], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${config.name.replace(/\s+/g, '-')}-website-project.zip`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }}
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Download ZIP
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="w-full"
                      onClick={() => {
                        window.open('https://vercel.com/new', '_blank');
                      }}
                    >
                      <Cloud className="w-5 h-5 mr-2" />
                      Deploy to Vercel
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="w-full"
                      onClick={() => {
                        window.open('https://app.netlify.com/start', '_blank');
                      }}
                    >
                      <Server className="w-5 h-5 mr-2" />
                      Deploy to Netlify
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6">
              <Button
                variant="secondary"
                onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
                disabled={activeStep === 1}
              >
                Previous
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (activeStep === 5) {
                    generateWebsite();
                  } else {
                    setActiveStep(Math.min(5, activeStep + 1));
                  }
                }}
                className="bg-purple-600 hover:bg-purple-500"
              >
                {activeStep === 5 ? 'Generate' : 'Next Step'}
                {activeStep !== 5 && <ChevronRight className="w-5 h-5 ml-1" />}
              </Button>
            </div>
          </div>

          {/* Right Sidebar - Preview */}
          <div className="col-span-4">
            <div className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Eye className="w-5 h-5 text-purple-400" />
                Live Preview
              </h3>

              {/* Preview Frame */}
              <div className={`mx-auto transition-all duration-300 ${
                viewportSize === 'desktop' ? 'w-full' :
                viewportSize === 'tablet' ? 'w-3/4' :
                'w-1/2'
              }`}>
                <div className="bg-slate-950 rounded-lg overflow-hidden border border-slate-700 aspect-video">
                  {/* Browser Chrome */}
                  <div className="h-8 bg-slate-800 flex items-center gap-2 px-3">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    <div className="flex-1 ml-4">
                      <div className="bg-slate-700 rounded-full px-3 py-1 text-xs text-slate-400 text-center">
                        {config.domain}
                      </div>
                    </div>
                  </div>
                  
                  {/* Preview Content */}
                  <div 
                    className="p-4 min-h-[200px]"
                    style={{ 
                      backgroundColor: config.theme.darkMode ? '#0f172a' : '#ffffff',
                      fontFamily: config.theme.fontFamily
                    }}
                  >
                    {/* Hero Preview */}
                    <div 
                      className="rounded-lg p-6 text-center mb-4"
                      style={{ 
                        background: `linear-gradient(135deg, ${config.theme.primaryColor}, ${config.theme.secondaryColor})` 
                      }}
                    >
                      <h4 className="text-white font-bold text-lg mb-2">{config.name}</h4>
                      <p className="text-white/80 text-xs">{config.description}</p>
                    </div>
                    
                    {/* Section Previews */}
                    <div className="space-y-2">
                      {currentPage?.sections.slice(0, 3).map(section => (
                        <div 
                          key={section.id}
                          className={`rounded-lg p-3 text-center text-xs ${
                            config.theme.darkMode 
                              ? 'bg-slate-800 text-slate-300' 
                              : 'bg-gray-100 text-gray-700'
                          }`}
                          style={{ 
                            borderRadius: config.theme.borderRadius === 'none' ? '0' :
                                         config.theme.borderRadius === 'sm' ? '4px' :
                                         config.theme.borderRadius === 'md' ? '8px' :
                                         config.theme.borderRadius === 'lg' ? '12px' : '9999px'
                          }}
                        >
                          {section.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-2xl font-bold text-white">{config.pages.length}</p>
                  <p className="text-xs text-slate-400">Pages</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-2xl font-bold text-white">{currentPage?.sections.length || 0}</p>
                  <p className="text-xs text-slate-400">Sections</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-sm font-bold text-white">{config.framework}</p>
                  <p className="text-xs text-slate-400">Framework</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-sm font-bold text-white">{config.styling}</p>
                  <p className="text-xs text-slate-400">Styling</p>
                </div>
              </div>

              {/* Theme Preview */}
              <div className="mt-4">
                <p className="text-xs text-slate-400 mb-2">Theme Colors</p>
                <div className="flex gap-2">
                  <div 
                    className="w-8 h-8 rounded-lg border border-slate-600"
                    style={{ backgroundColor: config.theme.primaryColor }}
                    title="Primary"
                  />
                  <div 
                    className="w-8 h-8 rounded-lg border border-slate-600"
                    style={{ backgroundColor: config.theme.secondaryColor }}
                    title="Secondary"
                  />
                  <div 
                    className="w-8 h-8 rounded-lg border border-slate-600"
                    style={{ backgroundColor: config.theme.accentColor }}
                    title="Accent"
                  />
                  <div className="flex-1 flex items-center justify-end">
                    <span className="text-xs text-slate-400">{config.theme.fontFamily}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 right-6 z-50 bg-green-600 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5" />
            <span>{successMessage}</span>
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 right-6 z-50 bg-red-600 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl overflow-hidden relative"
            >
              <button 
                onClick={() => setShowTutorial(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-2xl bg-purple-600/20 flex items-center justify-center">
                  <Globe className="w-8 h-8 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-white">Website Builder Tutorial</h2>
                  <p className="text-slate-400">Build high-performance websites with AI</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">1</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Pick a Foundation</h3>
                    <p className="text-slate-400">Start with Landing Pages, Blogs, or E-commerce templates. Select your favorite framework like Next.js or Astro.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">2</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Design your Style</h3>
                    <p className="text-slate-400">Use our color presets or customize your own primary and accent colors. Pick from professional font pairings and border styles.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">3</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Stack your Sections</h3>
                    <p className="text-slate-400">Drag and drop sections like Hero, Features, and Pricing. Each section is automatically themed to match your brand.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">4</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Generate & Deploy</h3>
                    <p className="text-slate-400">Our AI generates production-ready code with responsive design and SEO best practices. Deploy directly to Vercel or Netlify.</p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <Button 
                  variant="primary" 
                  fullWidth 
                  onClick={() => setShowTutorial(false)}
                  className="bg-purple-600 hover:bg-purple-500"
                >
                  Start my website project
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

