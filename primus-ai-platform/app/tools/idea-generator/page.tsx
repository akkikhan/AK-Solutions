'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lightbulb, Sparkles, Building2, Calendar, Target,
  ChevronDown, ChevronRight, Star, Copy, Download,
  TrendingUp, Users, Palette, Puzzle, Heart, DollarSign,
  Rocket, CheckCircle, RefreshCw, ArrowRight,
  ThumbsUp, ThumbsDown, Bookmark, Zap, Brain, Share2,
  Wand2, Cpu, ShoppingCart, Stethoscope, GraduationCap, Leaf
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Idea {
  id: string;
  title: string;
  description: string;
  category: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'high' | 'medium' | 'low';
  timeline: string;
  actionItems: string[];
  metrics: string[];
  isExpanded?: boolean;
  isSaved?: boolean;
  votes: number;
}

interface FormData {
  companyName: string;
  productService: string;
  timeline: string;
  sessionType: string;
  goals: string;
  industry: string;
  teamSize: string;
  budget: string;
}

const sessionTypes = [
  { id: 'growth', name: 'Growth & Expansion', icon: TrendingUp, color: 'from-emerald-500 to-teal-500' },
  { id: 'product', name: 'Product Innovation', icon: Rocket, color: 'from-violet-500 to-purple-500' },
  { id: 'marketing', name: 'Marketing & Branding', icon: Palette, color: 'from-pink-500 to-rose-500' },
  { id: 'problem', name: 'Problem Solving', icon: Puzzle, color: 'from-amber-500 to-orange-500' },
  { id: 'team', name: 'Team & Culture', icon: Users, color: 'from-blue-500 to-cyan-500' },
  { id: 'customer', name: 'Customer Experience', icon: Heart, color: 'from-red-500 to-pink-500' },
  { id: 'efficiency', name: 'Cost Optimization', icon: DollarSign, color: 'from-green-500 to-emerald-500' },
  { id: 'strategy', name: 'Strategic Planning', icon: Target, color: 'from-indigo-500 to-violet-500' },
];

const industries = [
  'Technology', 'Healthcare', 'Finance', 'E-commerce', 'Education',
  'Manufacturing', 'Real Estate', 'Media & Entertainment', 'Food & Beverage', 'Other'
];

// Trending market examples based on 2025 trends
const trendingExamples = [
  {
    id: 'ai-saas',
    name: 'AI SaaS Startup',
    icon: Cpu,
    color: 'from-violet-500 to-purple-500',
    data: {
      companyName: 'NexaAI Labs',
      productService: 'AI-powered workflow automation platform for enterprises',
      timeline: 'Q1 2025 - Series A funding round',
      sessionType: 'growth',
      goals: 'Scale to 500 enterprise customers, achieve $5M ARR, expand to European market, reduce customer churn to under 5%',
      industry: 'Technology',
      teamSize: '10-50',
      budget: 'flexible',
    }
  },
  {
    id: 'ecommerce',
    name: 'D2C E-commerce Brand',
    icon: ShoppingCart,
    color: 'from-amber-500 to-orange-500',
    data: {
      companyName: 'EcoStyle Co.',
      productService: 'Sustainable fashion and lifestyle products direct-to-consumer',
      timeline: 'Holiday Season 2025 preparation',
      sessionType: 'marketing',
      goals: 'Increase brand awareness by 200%, grow Instagram following to 100K, achieve 25% repeat purchase rate, launch influencer program',
      industry: 'E-commerce',
      teamSize: '10-50',
      budget: 'moderate',
    }
  },
  {
    id: 'healthtech',
    name: 'HealthTech Platform',
    icon: Stethoscope,
    color: 'from-emerald-500 to-teal-500',
    data: {
      companyName: 'MediConnect Health',
      productService: 'Telemedicine platform with AI-powered symptom checker',
      timeline: 'Q2 2025 - HIPAA compliance milestone',
      sessionType: 'product',
      goals: 'Integrate with 50 hospital systems, launch mobile app, achieve 95% patient satisfaction, reduce wait times by 60%',
      industry: 'Healthcare',
      teamSize: '50-200',
      budget: 'flexible',
    }
  },
  {
    id: 'edtech',
    name: 'EdTech Learning Platform',
    icon: GraduationCap,
    color: 'from-blue-500 to-cyan-500',
    data: {
      companyName: 'SkillForge Academy',
      productService: 'Online learning platform for tech skills with AI tutoring',
      timeline: 'Back-to-school season 2025',
      sessionType: 'customer',
      goals: 'Reach 1M active learners, improve course completion rate to 70%, launch corporate training program, expand to 5 new languages',
      industry: 'Education',
      teamSize: '10-50',
      budget: 'moderate',
    }
  },
  {
    id: 'greentech',
    name: 'Green Energy Startup',
    icon: Leaf,
    color: 'from-green-500 to-emerald-500',
    data: {
      companyName: 'SolarGrid Solutions',
      productService: 'Smart solar panel installation and energy management',
      timeline: 'Q3 2025 - Government incentive deadline',
      sessionType: 'strategy',
      goals: 'Secure 3 major commercial contracts, reduce installation costs by 30%, launch residential program, achieve carbon-neutral operations',
      industry: 'Manufacturing',
      teamSize: '50-200',
      budget: 'flexible',
    }
  },
  {
    id: 'fintech',
    name: 'FinTech App',
    icon: DollarSign,
    color: 'from-indigo-500 to-violet-500',
    data: {
      companyName: 'PayFlow Finance',
      productService: 'Digital banking app for freelancers and gig workers',
      timeline: 'Q1 2025 - Banking license approval',
      sessionType: 'efficiency',
      goals: 'Onboard 100K users, reduce transaction processing costs by 40%, launch instant payout feature, achieve SOC2 compliance',
      industry: 'Finance',
      teamSize: '10-50',
      budget: 'moderate',
    }
  },
];

export default function IdeaGeneratorPage() {
  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    productService: '',
    timeline: '',
    sessionType: 'growth',
    goals: '',
    industry: 'Technology',
    teamSize: '10-50',
    budget: 'moderate',
  });
  
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showExamples, setShowExamples] = useState(false);

  const applyExample = (exampleId: string) => {
    const example = trendingExamples.find(e => e.id === exampleId);
    if (example) {
      setFormData(example.data);
      setShowExamples(false);
      setError(null);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateIdeas = async () => {
    if (!formData.companyName || !formData.goals) {
      setError('Please fill in Company Name and Goals');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/tools/idea-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success && result.ideas) {
        setIdeas(result.ideas.map((idea: Partial<Idea>, index: number) => ({
          ...idea,
          id: `idea-${index}`,
          isExpanded: false,
          isSaved: false,
          votes: 0,
        })));
      } else {
        setIdeas(generateMockIdeas(formData));
      }
    } catch (err) {
      console.error('Error generating ideas:', err);
      setIdeas(generateMockIdeas(formData));
    }

    setIsGenerating(false);
  };

  const toggleIdeaExpand = (id: string) => {
    setIdeas(prev => prev.map(idea => 
      idea.id === id ? { ...idea, isExpanded: !idea.isExpanded } : idea
    ));
  };

  const toggleSaveIdea = (id: string) => {
    setIdeas(prev => prev.map(idea => 
      idea.id === id ? { ...idea, isSaved: !idea.isSaved } : idea
    ));
  };

  const voteIdea = (id: string, direction: 'up' | 'down') => {
    setIdeas(prev => prev.map(idea => 
      idea.id === id ? { ...idea, votes: idea.votes + (direction === 'up' ? 1 : -1) } : idea
    ));
  };

  const copyIdea = (idea: Idea) => {
    const text = `${idea.title}\n\n${idea.description}\n\nAction Items:\n${idea.actionItems.map(item => `- ${item}`).join('\n')}\n\nSuccess Metrics:\n${idea.metrics.map(m => `- ${m}`).join('\n')}`;
    navigator.clipboard.writeText(text);
  };

  const exportIdeas = () => {
    const content = ideas.map(idea => ({
      title: idea.title,
      description: idea.description,
      category: idea.category,
      impact: idea.impact,
      effort: idea.effort,
      timeline: idea.timeline,
      actionItems: idea.actionItems,
      metrics: idea.metrics,
    }));
    
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `primus-ideas-${formData.companyName.toLowerCase().replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setFormData({
      companyName: '',
      productService: '',
      timeline: '',
      sessionType: 'growth',
      goals: '',
      industry: 'Technology',
      teamSize: '10-50',
      budget: 'moderate',
    });
    setIdeas([]);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'low': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'low': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <Lightbulb className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Idea Generator</h1>
            <p className="text-slate-400 text-sm">Generate actionable ideas for your business</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {ideas.length === 0 && (
            <div className="relative">
              <Button 
                variant="outline" 
                onClick={() => setShowExamples(!showExamples)}
                className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Try Examples
                <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${showExamples ? 'rotate-180' : ''}`} />
              </Button>
              
              <AnimatePresence>
                {showExamples && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 top-full mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden"
                  >
                    <div className="p-3 border-b border-slate-800">
                      <p className="text-xs text-slate-400">Trending Market Examples</p>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {trendingExamples.map((example) => (
                        <button
                          key={example.id}
                          onClick={() => applyExample(example.id)}
                          className="w-full p-3 flex items-center gap-3 hover:bg-slate-800/50 transition-colors text-left"
                        >
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${example.color} flex items-center justify-center flex-shrink-0`}>
                            <example.icon className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white">{example.name}</p>
                            <p className="text-xs text-slate-400 truncate">{example.data.companyName}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          
          {ideas.length > 0 && (
            <>
              <Button variant="outline" onClick={exportIdeas} className="border-slate-700 text-slate-300">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="ghost" onClick={resetForm} className="text-slate-400">
                <RefreshCw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      {ideas.length === 0 ? (
        /* Form View - Full Width */
        <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Company Info */}
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-semibold text-white">Company Details</h2>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Company Name *</label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  placeholder="Enter your company name"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Product/Service</label>
                <input
                  type="text"
                  value={formData.productService}
                  onChange={(e) => handleInputChange('productService', e.target.value)}
                  placeholder="What does your company offer?"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Timeline/Context</label>
                <input
                  type="text"
                  value={formData.timeline}
                  onChange={(e) => handleInputChange('timeline', e.target.value)}
                  placeholder="e.g., Q2 2025, launching new feature"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                />
              </div>

              {/* Advanced Options */}
              <div>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 transition-colors"
                >
                  {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  Advanced Options
                </button>

                <AnimatePresence>
                  {showAdvanced && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 space-y-4 overflow-hidden"
                    >
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Industry</label>
                        <select
                          value={formData.industry}
                          onChange={(e) => handleInputChange('industry', e.target.value)}
                          className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:border-amber-500 focus:outline-none"
                        >
                          {industries.map(ind => (
                            <option key={ind} value={ind}>{ind}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Team Size</label>
                          <select
                            value={formData.teamSize}
                            onChange={(e) => handleInputChange('teamSize', e.target.value)}
                            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:border-amber-500 focus:outline-none"
                          >
                            <option value="1-10">1-10</option>
                            <option value="10-50">10-50</option>
                            <option value="50-200">50-200</option>
                            <option value="200+">200+</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Budget</label>
                          <select
                            value={formData.budget}
                            onChange={(e) => handleInputChange('budget', e.target.value)}
                            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:border-amber-500 focus:outline-none"
                          >
                            <option value="limited">Limited</option>
                            <option value="moderate">Moderate</option>
                            <option value="flexible">Flexible</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Column - Session Type & Goals */}
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-semibold text-white">Focus Area</h2>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-3">Session Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {sessionTypes.map(type => (
                    <button
                      key={type.id}
                      onClick={() => handleInputChange('sessionType', type.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
                        formData.sessionType === type.id
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-slate-700/50 bg-slate-800/30 hover:border-slate-600 hover:bg-slate-800/50'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${type.color} flex items-center justify-center flex-shrink-0`}>
                        <type.icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm text-white font-medium">{type.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-amber-400" />
                  <label className="text-sm text-slate-400">Goals & Objectives *</label>
                </div>
                <textarea
                  value={formData.goals}
                  onChange={(e) => handleInputChange('goals', e.target.value)}
                  placeholder="Describe your goals, challenges, or what you want to achieve..."
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none resize-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Error & Generate Button */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Fill in the required fields to generate AI-powered ideas
              </p>
              <Button
                variant="primary"
                onClick={generateIdeas}
                disabled={isGenerating}
                className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 px-8"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Ideas
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        /* Ideas View */
        <div className="space-y-4">
          {/* Summary Bar */}
          <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-800">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold">{ideas.length} Ideas Generated</p>
                <p className="text-sm text-slate-400">For {formData.companyName} - {sessionTypes.find(s => s.id === formData.sessionType)?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Bookmark className="w-4 h-4" />
              {ideas.filter(i => i.isSaved).length} saved
            </div>
          </div>

          {/* Ideas List */}
          <AnimatePresence>
            {ideas.map((idea, index) => (
              <motion.div
                key={idea.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-slate-900/50 rounded-xl border transition-all ${
                  idea.isSaved ? 'border-amber-500/50' : 'border-slate-800'
                }`}
              >
                <div
                  className="p-5 cursor-pointer"
                  onClick={() => toggleIdeaExpand(idea.id)}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center flex-shrink-0 border border-amber-500/20">
                      <span className="text-lg font-bold text-amber-400">{index + 1}</span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="text-lg font-semibold text-white">{idea.title}</h3>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`px-2 py-1 rounded text-xs font-medium border ${getImpactColor(idea.impact)}`}>
                            {idea.impact} impact
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium border ${getEffortColor(idea.effort)}`}>
                            {idea.effort} effort
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-slate-400 text-sm leading-relaxed mb-3">{idea.description}</p>

                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {idea.timeline}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-800 rounded">{idea.category}</span>
                        <button className="ml-auto text-slate-400 hover:text-white transition-colors">
                          {idea.isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {idea.isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 border-t border-slate-800">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
                          <div>
                            <h4 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
                              <CheckCircle className="w-4 h-4" />
                              Action Items
                            </h4>
                            <ul className="space-y-2">
                              {idea.actionItems.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                                  <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                              <TrendingUp className="w-4 h-4" />
                              Success Metrics
                            </h4>
                            <ul className="space-y-2">
                              {idea.metrics.map((metric, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                                  <Star className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                  <span>{metric}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-800">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); voteIdea(idea.id, 'up'); }}
                              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-emerald-400"
                            >
                              <ThumbsUp className="w-4 h-4" />
                            </button>
                            <span className={`text-sm font-medium min-w-[24px] text-center ${idea.votes > 0 ? 'text-emerald-400' : idea.votes < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                              {idea.votes}
                            </span>
                            <button
                              onClick={(e) => { e.stopPropagation(); voteIdea(idea.id, 'down'); }}
                              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-red-400"
                            >
                              <ThumbsDown className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => { e.stopPropagation(); copyIdea(idea); }}
                              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
                              title="Copy"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleSaveIdea(idea.id); }}
                              className={`p-2 hover:bg-slate-800 rounded-lg transition-colors ${idea.isSaved ? 'text-amber-400' : 'text-slate-400 hover:text-amber-400'}`}
                              title="Save"
                            >
                              <Bookmark className={`w-4 h-4 ${idea.isSaved ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
                              title="Share"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function generateMockIdeas(formData: FormData): Idea[] {
  const sessionTypeMap: Record<string, { category: string; ideas: Partial<Idea>[] }> = {
    growth: {
      category: 'Growth & Expansion',
      ideas: [
        {
          title: 'Strategic Partnership Program',
          description: `Develop a comprehensive partnership program for ${formData.companyName} to expand market reach through complementary businesses in the ${formData.industry} sector.`,
          impact: 'high',
          effort: 'medium',
          timeline: '3-6 months',
          actionItems: [
            'Identify 10-15 potential partner companies',
            'Create partnership value proposition deck',
            'Develop co-marketing materials',
            'Set up partner onboarding process',
          ],
          metrics: [
            '20% increase in lead generation',
            '15 new partnerships in 6 months',
            '30% increase in brand visibility',
          ],
        },
        {
          title: 'Geographic Market Expansion',
          description: `Expand ${formData.companyName}'s presence into new geographic markets with localized ${formData.productService || 'product'} offerings.`,
          impact: 'high',
          effort: 'high',
          timeline: '6-12 months',
          actionItems: [
            'Conduct market research for top 3 target regions',
            'Develop localization strategy',
            'Hire regional sales representatives',
            'Adapt marketing for local culture',
          ],
          metrics: [
            '25% revenue growth from new markets',
            'Customer base expansion by 40%',
            'Market presence in 3 new regions',
          ],
        },
      ],
    },
    product: {
      category: 'Product Innovation',
      ideas: [
        {
          title: 'AI-Powered Feature Enhancement',
          description: `Integrate advanced AI capabilities into ${formData.productService || 'your product'} to automate workflows and provide intelligent insights for users.`,
          impact: 'high',
          effort: 'high',
          timeline: '4-8 months',
          actionItems: [
            'Conduct user research on AI feature needs',
            'Partner with AI/ML engineering team',
            'Develop MVP with core AI features',
            'Beta test with key customers',
          ],
          metrics: [
            '50% reduction in manual tasks',
            '35% increase in user productivity',
            'NPS score improvement by 15 points',
          ],
        },
        {
          title: 'Mobile-First Experience Redesign',
          description: `Redesign the mobile experience for ${formData.companyName}'s platform to capture the growing mobile-first user segment.`,
          impact: 'medium',
          effort: 'medium',
          timeline: '2-4 months',
          actionItems: [
            'Analyze mobile user behavior data',
            'Create mobile-first design prototypes',
            'Implement progressive web app features',
            'Launch mobile beta program',
          ],
          metrics: [
            '60% increase in mobile engagement',
            '25% reduction in mobile bounce rate',
            '4.5+ app store rating',
          ],
        },
      ],
    },
    marketing: {
      category: 'Marketing & Branding',
      ideas: [
        {
          title: 'Content-Led Growth Strategy',
          description: `Build thought leadership for ${formData.companyName} through high-value content marketing in the ${formData.industry} space.`,
          impact: 'medium',
          effort: 'medium',
          timeline: '3-6 months',
          actionItems: [
            'Develop content calendar with 12 flagship pieces',
            'Launch industry podcast or webinar series',
            'Create SEO-optimized resource hub',
            'Implement content distribution strategy',
          ],
          metrics: [
            '100% increase in organic traffic',
            '50 high-quality leads per month',
            'Top 3 ranking for 5 key terms',
          ],
        },
        {
          title: 'Community-Driven Brand Building',
          description: `Create an engaged community around ${formData.companyName} to drive word-of-mouth growth and customer advocacy.`,
          impact: 'high',
          effort: 'medium',
          timeline: '4-6 months',
          actionItems: [
            'Launch community platform or forum',
            'Create ambassador program',
            'Host monthly virtual events',
            'Develop user-generated content program',
          ],
          metrics: [
            '1,000+ active community members',
            '30% increase in referral traffic',
            '50 brand ambassadors recruited',
          ],
        },
      ],
    },
    problem: {
      category: 'Problem Solving',
      ideas: [
        {
          title: 'Customer Journey Optimization',
          description: `Identify and eliminate friction points in the ${formData.companyName} customer journey to improve conversion and retention.`,
          impact: 'high',
          effort: 'medium',
          timeline: '2-4 months',
          actionItems: [
            'Map complete customer journey',
            'Conduct user testing sessions',
            'Prioritize top 5 friction points',
            'Implement quick wins within 30 days',
          ],
          metrics: [
            '25% improvement in conversion rate',
            '20% reduction in churn',
            '40% decrease in support tickets',
          ],
        },
      ],
    },
    team: {
      category: 'Team & Culture',
      ideas: [
        {
          title: 'Innovation Lab Initiative',
          description: `Create a dedicated innovation time program where ${formData.companyName} team members can pursue creative projects.`,
          impact: 'medium',
          effort: 'low',
          timeline: '1-2 months',
          actionItems: [
            'Allocate 10% time for innovation',
            'Create idea submission process',
            'Set up monthly pitch sessions',
            'Establish innovation budget',
          ],
          metrics: [
            '5 new product ideas per quarter',
            '15% improvement in employee satisfaction',
            '2 projects shipped from innovation time',
          ],
        },
      ],
    },
    customer: {
      category: 'Customer Experience',
      ideas: [
        {
          title: 'Proactive Support System',
          description: `Implement a proactive customer success program for ${formData.companyName} to identify and address issues before they escalate.`,
          impact: 'high',
          effort: 'medium',
          timeline: '2-3 months',
          actionItems: [
            'Implement health score monitoring',
            'Create automated risk alerts',
            'Develop intervention playbooks',
            'Train customer success team',
          ],
          metrics: [
            '40% reduction in escalations',
            '25% improvement in retention',
            'CSAT score above 4.5',
          ],
        },
      ],
    },
    efficiency: {
      category: 'Cost Optimization',
      ideas: [
        {
          title: 'Process Automation Initiative',
          description: `Automate repetitive tasks across ${formData.companyName} operations to reduce costs and improve efficiency.`,
          impact: 'high',
          effort: 'medium',
          timeline: '3-6 months',
          actionItems: [
            'Audit current manual processes',
            'Identify top 10 automation opportunities',
            'Implement RPA or workflow automation',
            'Track time and cost savings',
          ],
          metrics: [
            '30% reduction in operational costs',
            '500+ hours saved monthly',
            'ROI positive within 6 months',
          ],
        },
      ],
    },
    strategy: {
      category: 'Strategic Planning',
      ideas: [
        {
          title: 'Competitive Differentiation Strategy',
          description: `Develop unique value propositions that set ${formData.companyName} apart in the ${formData.industry} market.`,
          impact: 'high',
          effort: 'medium',
          timeline: '2-4 months',
          actionItems: [
            'Conduct competitive analysis',
            'Identify unique strengths and gaps',
            'Develop differentiation messaging',
            'Align product roadmap with strategy',
          ],
          metrics: [
            'Clear differentiation in 3 key areas',
            '20% improvement in win rate',
            'Increased market positioning score',
          ],
        },
      ],
    },
  };

  const selectedSession = sessionTypeMap[formData.sessionType] || sessionTypeMap.growth;
  
  return selectedSession.ideas.map((idea, index) => ({
    id: `idea-${index}`,
    title: idea.title || '',
    description: idea.description || '',
    category: selectedSession.category,
    impact: idea.impact || 'medium',
    effort: idea.effort || 'medium',
    timeline: idea.timeline || '3 months',
    actionItems: idea.actionItems || [],
    metrics: idea.metrics || [],
    isExpanded: index === 0,
    isSaved: false,
    votes: 0,
  }));
}
