'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Layers, Package, Code, Palette, Sparkles, Download, Copy, 
  Eye, Settings, Grid, List, Search, Filter, Plus, Trash2,
  Box, Layout, Type, Image, FormInput, Table, BarChart3,
  Menu, Navigation, PanelBottom as Footer, Sidebar, CreditCard as Card, MousePointerClick as ButtonIcon,
  CheckSquare, RadioReceiver as Radio, ToggleLeft, SlidersHorizontal as Slider, Calendar, Clock,
  Upload, FileText, AlertCircle, Bell, MessageSquare, User, CheckCircle,
  Heart, Star, Share2, Bookmark, Link, ExternalLink, ArrowRight,
  ChevronDown, ChevronRight, Zap, Cpu, Globe, Smartphone,
  Info, HelpCircle, BookOpen, Lightbulb, X
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import ComponentPreview from '@/components/preview/ComponentPreview';

interface ComponentTemplate {
  id: string;
  name: string;
  category: string;
  icon: any;
  description: string;
  preview: string;
  props: { name: string; type: string; default: string }[];
  variants: string[];
}

interface GeneratedComponent {
  name: string;
  code: string;
  styles: string;
  types: string;
  usage: string;
}

const componentCategories = [
  { id: 'layout', name: 'Layout', icon: Layout, count: 12 },
  { id: 'navigation', name: 'Navigation', icon: Navigation, count: 8 },
  { id: 'forms', name: 'Forms', icon: FormInput, count: 15 },
  { id: 'data', name: 'Data Display', icon: Table, count: 10 },
  { id: 'feedback', name: 'Feedback', icon: Bell, count: 7 },
  { id: 'overlay', name: 'Overlays', icon: Layers, count: 6 },
  { id: 'charts', name: 'Charts', icon: BarChart3, count: 9 },
  { id: 'media', name: 'Media', icon: Image, count: 5 },
];

const componentTemplates: ComponentTemplate[] = [
  {
    id: 'hero-section',
    name: 'Hero Section',
    category: 'layout',
    icon: Layout,
    description: 'Full-width hero section with title, subtitle, CTA buttons, and background options',
    preview: 'bg-gradient-to-r from-purple-600 to-blue-600',
    props: [
      { name: 'title', type: 'string', default: 'Welcome' },
      { name: 'subtitle', type: 'string', default: 'Description' },
      { name: 'backgroundType', type: 'image | gradient | video', default: 'gradient' },
    ],
    variants: ['centered', 'left-aligned', 'split', 'with-image', 'minimal'],
  },
  {
    id: 'navbar',
    name: 'Navigation Bar',
    category: 'navigation',
    icon: Menu,
    description: 'Responsive navbar with logo, links, dropdown menus, and mobile hamburger',
    preview: 'bg-slate-900',
    props: [
      { name: 'logo', type: 'ReactNode', default: 'Logo' },
      { name: 'links', type: 'NavLink[]', default: '[]' },
      { name: 'sticky', type: 'boolean', default: 'true' },
    ],
    variants: ['transparent', 'solid', 'glass', 'minimal', 'mega-menu'],
  },
  {
    id: 'card-grid',
    name: 'Card Grid',
    category: 'layout',
    icon: Grid,
    description: 'Responsive grid of cards with hover effects and various layouts',
    preview: 'bg-slate-800',
    props: [
      { name: 'columns', type: 'number', default: '3' },
      { name: 'gap', type: 'string', default: '1rem' },
      { name: 'items', type: 'CardItem[]', default: '[]' },
    ],
    variants: ['basic', 'hoverable', 'bordered', 'elevated', 'masonry'],
  },
  {
    id: 'data-table',
    name: 'Data Table',
    category: 'data',
    icon: Table,
    description: 'Feature-rich data table with sorting, filtering, pagination, and selection',
    preview: 'bg-slate-800',
    props: [
      { name: 'columns', type: 'Column[]', default: '[]' },
      { name: 'data', type: 'any[]', default: '[]' },
      { name: 'sortable', type: 'boolean', default: 'true' },
    ],
    variants: ['basic', 'striped', 'compact', 'expandable', 'virtual-scroll'],
  },
  {
    id: 'form-builder',
    name: 'Dynamic Form',
    category: 'forms',
    icon: FormInput,
    description: 'AI-powered form with validation, multi-step support, and dynamic fields',
    preview: 'bg-slate-800',
    props: [
      { name: 'fields', type: 'FormField[]', default: '[]' },
      { name: 'onSubmit', type: 'function', default: '() => {}' },
      { name: 'validation', type: 'ValidationSchema', default: '{}' },
    ],
    variants: ['single-column', 'two-column', 'multi-step', 'inline', 'floating-label'],
  },
  {
    id: 'modal-dialog',
    name: 'Modal Dialog',
    category: 'overlay',
    icon: Layers,
    description: 'Accessible modal with animations, sizes, and customizable content',
    preview: 'bg-slate-700',
    props: [
      { name: 'isOpen', type: 'boolean', default: 'false' },
      { name: 'onClose', type: 'function', default: '() => {}' },
      { name: 'size', type: 'sm | md | lg | xl | full', default: 'md' },
    ],
    variants: ['basic', 'with-header', 'confirmation', 'drawer', 'fullscreen'],
  },
  {
    id: 'chart-dashboard',
    name: 'Chart Dashboard',
    category: 'charts',
    icon: BarChart3,
    description: 'Interactive dashboard with multiple chart types and real-time updates',
    preview: 'bg-slate-800',
    props: [
      { name: 'charts', type: 'ChartConfig[]', default: '[]' },
      { name: 'layout', type: 'grid | flex', default: 'grid' },
      { name: 'refreshInterval', type: 'number', default: '0' },
    ],
    variants: ['analytics', 'financial', 'metrics', 'comparison', 'real-time'],
  },
  {
    id: 'notification-system',
    name: 'Notification System',
    category: 'feedback',
    icon: Bell,
    description: 'Toast notifications with stacking, progress, and action buttons',
    preview: 'bg-green-600',
    props: [
      { name: 'position', type: 'top-right | top-left | bottom-right | bottom-left', default: 'top-right' },
      { name: 'duration', type: 'number', default: '5000' },
      { name: 'maxVisible', type: 'number', default: '5' },
    ],
    variants: ['toast', 'banner', 'inline', 'floating', 'stacked'],
  },
];

const frameworks = [
  { id: 'react', name: 'React', icon: '⚛️' },
  { id: 'vue', name: 'Vue.js', icon: '💚' },
  { id: 'angular', name: 'Angular', icon: '🅰️' },
  { id: 'svelte', name: 'Svelte', icon: '🔥' },
  { id: 'solid', name: 'SolidJS', icon: '💎' },
  { id: 'vanilla', name: 'Vanilla JS', icon: '📜' },
];

const styleOptions = [
  { id: 'tailwind', name: 'Tailwind CSS' },
  { id: 'css-modules', name: 'CSS Modules' },
  { id: 'styled-components', name: 'Styled Components' },
  { id: 'emotion', name: 'Emotion' },
  { id: 'scss', name: 'SCSS' },
];

export default function ComponentBuilderPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<ComponentTemplate | null>(null);
  const [selectedFramework, setSelectedFramework] = useState('react');
  const [selectedStyle, setSelectedStyle] = useState('tailwind');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [customizations, setCustomizations] = useState<Record<string, any>>({});
  const [generatedCode, setGeneratedCode] = useState<GeneratedComponent | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'styles' | 'types' | 'usage'>('preview');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [aiPrompt, setAiPrompt] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const filteredTemplates = componentTemplates.filter(t => {
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const generateComponent = async () => {
    if (!selectedTemplate) return;
    
    setIsGenerating(true);
    
    // Call AI to generate component code
    try {
      const response = await fetch('/api/builders/component', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template: selectedTemplate.name,
          framework: selectedFramework,
          variant: selectedVariant || selectedTemplate.variants[0],
          style: selectedStyle,
          prompt: aiPrompt,
        }),
      });

      const result = await response.json();
      
      if (result.success && result.code) {
        setGeneratedCode({
          name: selectedTemplate.name.replace(/\s+/g, ''),
          code: result.code,
          styles: generateDefaultStyles(selectedTemplate, selectedStyle),
          types: generateDefaultTypes(selectedTemplate),
          usage: generateDefaultUsage(selectedTemplate, selectedFramework),
        });
      } else {
        // Fallback to default generation
        setGeneratedCode({
          name: selectedTemplate.name.replace(/\s+/g, ''),
          code: generateDefaultCode(selectedTemplate, selectedFramework, selectedVariant),
          styles: generateDefaultStyles(selectedTemplate, selectedStyle),
          types: generateDefaultTypes(selectedTemplate),
          usage: generateDefaultUsage(selectedTemplate, selectedFramework),
        });
      }
      
      setActiveTab('code');
      setSuccessMessage('Component generated successfully!');
      setError(null);
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (error: any) {
      console.error('Component generation failed:', error);
      setError(error.message || 'Failed to generate component. Using default template.');
      setSuccessMessage(null);
      // Fallback to default generation
      setGeneratedCode({
        name: selectedTemplate.name.replace(/\s+/g, ''),
        code: generateDefaultCode(selectedTemplate, selectedFramework, selectedVariant),
        styles: generateDefaultStyles(selectedTemplate, selectedStyle),
        types: generateDefaultTypes(selectedTemplate),
        usage: generateDefaultUsage(selectedTemplate, selectedFramework),
      });
      setActiveTab('code');
      setTimeout(() => setError(null), 5000);
    }
    
    setIsGenerating(false);
  };

  const generateDefaultCode = (template: ComponentTemplate, framework: string, variant: string) => {
    const componentName = template.name.replace(/\s+/g, '');
    
    if (framework === 'react') {
      return `import React from 'react';
import { ${componentName}Props } from './types';
import styles from './${componentName}.module.css';

export const ${componentName}: React.FC<${componentName}Props> = ({
  ${template.props.map(p => p.name).join(',\n  ')}
}) => {
  return (
    <div className={styles.container}>
      {/* ${template.description} */}
      <div className={styles.${variant || template.variants[0]}}>
        {/* Component content */}
        ${template.name} Component - ${variant || template.variants[0]} variant
      </div>
    </div>
  );
};

export default ${componentName};`;
    }
    
    return `// ${framework} component for ${template.name}`;
  };

  const generateDefaultStyles = (template: ComponentTemplate, style: string) => {
    const componentName = template.name.replace(/\s+/g, '');
    
    if (style === 'tailwind') {
      return `/* Tailwind CSS classes for ${componentName} */
.container {
  @apply w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
}

.${template.variants[0]} {
  @apply bg-slate-800 rounded-xl p-6 shadow-lg;
  @apply hover:shadow-xl transition-shadow duration-300;
}`;
    }
    
    return `/* ${style} styles for ${componentName} */`;
  };

  const generateDefaultTypes = (template: ComponentTemplate) => {
    const componentName = template.name.replace(/\s+/g, '');
    
    return `export interface ${componentName}Props {
  ${template.props.map(p => `${p.name}: ${p.type};`).join('\n  ')}
  className?: string;
  children?: React.ReactNode;
}`;
  };

  const generateDefaultUsage = (template: ComponentTemplate, framework: string) => {
    const componentName = template.name.replace(/\s+/g, '');
    
    return `import { ${componentName} } from '@/components/${componentName}';

export default function Example() {
  return (
    <${componentName}
      ${template.props.map(p => `${p.name}={${p.default}}`).join('\n      ')}
    />
  );
}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const downloadCode = (filename: string, content: string, extension: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Component Builder</h1>
                <p className="text-slate-400 text-sm">AI-Powered Frontend Components & Libraries</p>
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

              {/* Framework Selector */}
              <div className="flex items-center gap-2 bg-slate-800 rounded-lg p-1">
                {frameworks.map(fw => (
                  <Tooltip key={fw.id} content={`Build for ${fw.name}`}>
                    <button
                      onClick={() => setSelectedFramework(fw.id)}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                        selectedFramework === fw.id
                          ? 'bg-violet-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="mr-1">{fw.icon}</span> {fw.name}
                    </button>
                  </Tooltip>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="grid grid-cols-12 gap-8">
          {/* Left Sidebar - Categories */}
          <div className="col-span-2">
            <div className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-4 sticky top-24">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5 text-violet-400" />
                Categories
              </h3>
              
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-4 py-3 rounded-xl mb-2 transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>All Components</span>
                  <span className="text-xs bg-slate-700 px-2 py-1 rounded-full">{componentTemplates.length}</span>
                </div>
              </button>
              
              {componentCategories.map(cat => (
                <Tooltip key={cat.id} content={`Browse ${cat.name} components`} position="right">
                  <button
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl mb-2 transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <cat.icon className="w-4 h-4" />
                        <span>{cat.name}</span>
                      </div>
                      <span className="text-xs bg-slate-700 px-2 py-1 rounded-full">{cat.count}</span>
                    </div>
                  </button>
                </Tooltip>
              ))}
            </div>
          </div>

          {/* Center - Component Gallery */}
          <div className="col-span-5">
            {/* Search & View Toggle */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search components..."
                  className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              
              <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-violet-600 text-white' : 'text-slate-400'}`}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-violet-600 text-white' : 'text-slate-400'}`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Component Grid */}
            <div className={`grid ${viewMode === 'grid' ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
              <AnimatePresence>
                {filteredTemplates.map((template, index) => (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => {
                      setSelectedTemplate(template);
                      setSelectedVariant(template.variants[0]);
                    }}
                    className={`group cursor-pointer rounded-2xl border transition-all duration-300 ${
                      selectedTemplate?.id === template.id
                        ? 'border-violet-500 bg-violet-500/10'
                        : 'border-slate-800 bg-slate-900/50 hover:border-violet-500/50'
                    }`}
                  >
                    {/* Preview Area */}
                    <div className={`h-32 rounded-t-2xl ${template.preview} flex items-center justify-center`}>
                      <template.icon className="w-12 h-12 text-white/50 group-hover:text-white/80 transition-colors" />
                    </div>
                    
                    {/* Info */}
                    <div className="p-4">
                      <h4 className="font-semibold text-white mb-1">{template.name}</h4>
                      <p className="text-sm text-slate-400 line-clamp-2">{template.description}</p>
                      
                      <div className="flex items-center gap-2 mt-3">
                        <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full">
                          {template.variants.length} variants
                        </span>
                        <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full">
                          {template.props.length} props
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Panel - Configuration & Output */}
          <div className="col-span-5">
            <div className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 sticky top-24 overflow-hidden">
              {selectedTemplate ? (
                <>
                  {/* Template Header */}
                  <div className="p-6 border-b border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-xl ${selectedTemplate.preview} flex items-center justify-center`}>
                        <selectedTemplate.icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white">{selectedTemplate.name}</h3>
                        <p className="text-slate-400 text-sm">{selectedTemplate.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Configuration */}
                  <div className="p-6 border-b border-slate-800">
                    <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
                      Configuration
                    </h4>
                    
                    {/* Variant Selection */}
                    <div className="mb-4">
                      <label className="text-sm text-slate-400 block mb-2">Variant</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedTemplate.variants.map(variant => (
                          <button
                            key={variant}
                            onClick={() => setSelectedVariant(variant)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                              selectedVariant === variant
                                ? 'bg-violet-600 text-white'
                                : 'bg-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            {variant}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Style Selection */}
                    <div className="mb-4">
                      <label className="text-sm text-slate-400 block mb-2">Styling</label>
                      <select
                        value={selectedStyle}
                        onChange={(e) => setSelectedStyle(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:border-violet-500 focus:outline-none"
                      >
                        {styleOptions.map(style => (
                          <option key={style.id} value={style.id}>{style.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* AI Prompt */}
                    <div className="mb-4">
                      <label className="text-sm text-slate-400 block mb-2 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-violet-400" />
                        AI Customization Prompt
                      </label>
                      <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Describe additional customizations... e.g., 'Add dark mode support, include animation on hover, make it accessible'"
                        rows={3}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none resize-none"
                      />
                    </div>

                    <Button
                      variant="primary"
                      onClick={generateComponent}
                      disabled={isGenerating}
                      className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500"
                    >
                      {isGenerating ? (
                        <>
                          <Cpu className="w-5 h-5 mr-2 animate-spin" />
                          Generating with AI...
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5 mr-2" />
                          Generate Component
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Generated Code */}
                  {generatedCode && (
                    <div className="p-6">
                      {/* Tabs */}
                      <div className="flex items-center gap-1 mb-4 bg-slate-800 rounded-lg p-1">
                        {(['preview', 'code', 'styles', 'types', 'usage'] as const).map(tab => (
                          <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                              activeTab === tab
                                ? 'bg-violet-600 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>

                      {/* Tab Content */}
                      <div className="relative">
                        <div className="absolute top-2 right-2 flex items-center gap-2 z-10">
                          <button
                            onClick={() => copyToClipboard(
                              activeTab === 'code' ? generatedCode.code :
                              activeTab === 'styles' ? generatedCode.styles :
                              activeTab === 'types' ? generatedCode.types :
                              generatedCode.usage
                            )}
                            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 hover:text-white transition-colors"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              const content = activeTab === 'code' ? generatedCode.code :
                                            activeTab === 'styles' ? generatedCode.styles :
                                            activeTab === 'types' ? generatedCode.types :
                                            generatedCode.usage;
                              const ext = activeTab === 'code' ? (selectedFramework === 'react' ? 'tsx' : 'jsx') :
                                         activeTab === 'styles' ? (selectedStyle === 'tailwind' ? 'css' : selectedStyle === 'scss' ? 'scss' : 'css') :
                                         activeTab === 'types' ? 'ts' : 'tsx';
                              downloadCode(generatedCode.name, content, ext);
                            }}
                            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 hover:text-white transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>

                        {activeTab === 'preview' ? (
                          <div className="bg-slate-950 rounded-xl p-4 min-h-[500px]">
                            {generatedCode ? (
                              <ComponentPreview
                                code={generatedCode.code}
                                framework={selectedFramework as 'react' | 'vue' | 'svelte' | 'vanilla'}
                                styles={generatedCode.styles}
                                types={generatedCode.types}
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full min-h-[400px] text-center text-slate-500">
                                <div>
                                  <Eye className="w-12 h-12 mx-auto mb-4" />
                                  <p>Generate a component to see the preview</p>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <pre className="bg-slate-950 rounded-xl p-4 overflow-x-auto text-sm text-slate-300 max-h-96 overflow-y-auto">
                            <code>
                              {activeTab === 'code' && generatedCode.code}
                              {activeTab === 'styles' && generatedCode.styles}
                              {activeTab === 'types' && generatedCode.types}
                              {activeTab === 'usage' && generatedCode.usage}
                            </code>
                          </pre>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-12 text-center">
                  <Box className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                  <h3 className="text-xl font-semibold text-white mb-2">Select a Component</h3>
                  <p className="text-slate-400">Choose a component template from the gallery to start building</p>
                </div>
              )}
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
                <div className="w-16 h-16 rounded-2xl bg-violet-600/20 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-violet-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-white">Component Builder Tutorial</h2>
                  <p className="text-slate-400">Master the art of AI component generation</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">1</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Select a Template</h3>
                    <p className="text-slate-400">Choose from 50+ pre-built component templates. Each template is optimized for accessibility and performance.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">2</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Choose your Framework</h3>
                    <p className="text-slate-400">Select between React, Vue, Svelte, or Vanilla JS. The AI will tailor the code to your specific framework's best practices.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">3</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">AI Prompt Power</h3>
                    <p className="text-slate-400">Use the AI customization prompt to add specific features like "Add dark mode support", "Make it responsive", or "Use Framer Motion for animations".</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">4</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Copy & Export</h3>
                    <p className="text-slate-400">Instantly get production-ready code, styles, and TypeScript types. Copy to clipboard or download as a complete module.</p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <Button 
                  variant="primary" 
                  fullWidth 
                  onClick={() => setShowTutorial(false)}
                  className="bg-violet-600 hover:bg-violet-500"
                >
                  Got it, let's build!
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

