'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Search,
    Filter,
    Download,
    Star,
    ArrowRight,
    Box,
    Brain,
    Zap,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

interface AIModel {
    id: string;
    name: string;
    provider?: string;
    type?: string;
    downloads?: string;
    stars?: string;
    description?: string;
    tags?: string[];
    featured?: boolean;
}

export default function ModelHubPage() {
    const [activeTab, setActiveTab] = useState<'explore' | 'training'>('explore');
    const [searchQuery, setSearchQuery] = useState('');
    const [models, setModels] = useState<AIModel[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchModels = async () => {
            try {
                const response = await fetch('/api/ollama/models');
                if (response.ok) {
                    const data = await response.json();
                    // Transform Ollama response to UI model
                    const rawModels = data.models || [];
                    const transformedModels = rawModels.map((m: any) => ({
                        id: m.name,
                        name: m.name,
                        provider: 'Ollama',
                        type: 'Local LLM',
                        downloads: 'N/A',
                        stars: 'N/A',
                        description: `Local Ollama model: ${m.name}`,
                        featured: false,
                        tags: ['Local', 'LLM']
                    }));

                    // Combine with mock featured models for demo
                    setModels([
                        {
                            id: 'primus-gpt-4',
                            name: 'Primus GPT-4 (Fine-Tuned)',
                            provider: 'Primus AI',
                            type: 'Text Generation',
                            downloads: '1.2M',
                            stars: '45.2K',
                            description: 'Our flagship text generation model optimized for creative writing and code generation.',
                            tags: ['NLP', 'Creative', 'Code'],
                            featured: true,
                        },
                        {
                            id: 'stable-diffusion-xl-primus',
                            name: 'Primus Diffusion XL',
                            provider: 'Primus AI',
                            type: 'Image Generation',
                            downloads: '850K',
                            stars: '32.1K',
                            description: 'High-fidelity image generation model with enhanced photorealism and text alignment.',
                            tags: ['Vision', 'Art', 'Realistic'],
                            featured: true,
                        },
                        ...transformedModels
                    ]);
                } else {
                    console.error('Failed to fetch models');
                    // Fallback to mock data if API fails
                    setModels([
                        {
                            id: 'primus-gpt-4',
                            name: 'Primus GPT-4 (Fine-Tuned)',
                            provider: 'Primus AI',
                            type: 'Text Generation',
                            downloads: '1.2M',
                            stars: '45.2K',
                            description: 'Our flagship text generation model optimized for creative writing and code generation.',
                            tags: ['NLP', 'Creative', 'Code'],
                            featured: true,
                        },
                    ]);
                }
            } catch (error) {
                console.error('Error fetching models:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchModels();
    }, []);

    const filteredModels = models.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Model Hub</h1>
                    <p className="text-slate-400">
                        Discover, train, and deploy state-of-the-art AI models.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button
                        variant={activeTab === 'explore' ? 'primary' : 'secondary'}
                        onClick={() => setActiveTab('explore')}
                    >
                        <Box className="w-4 h-4 mr-2" />
                        Explore Models
                    </Button>
                    <Button
                        variant={activeTab === 'training' ? 'primary' : 'secondary'}
                        onClick={() => setActiveTab('training')}
                    >
                        <Brain className="w-4 h-4 mr-2" />
                        Training Studio
                    </Button>
                </div>
            </div>

            {activeTab === 'explore' ? (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                >
                    {/* Search & Filter */}
                    <Card variant="glass" padding="sm">
                        <div className="flex flex-col md:flex-row gap-4 p-2">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search models..."
                                    className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <Button variant="outline" rightIcon={<Filter className="w-4 h-4" />}>
                                Filters
                            </Button>
                        </div>
                    </Card>

                    {isLoading ? (
                        <div className="text-center py-10 text-slate-400">Loading models...</div>
                    ) : (
                        <>
                            {/* Featured Models */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {filteredModels.filter(m => m.featured).map((model, index) => (
                                    <motion.div
                                        key={model.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <Card variant="gradient" className="h-full group cursor-pointer border-teal-500/30">
                                            <div className="flex justify-between items-start mb-4">
                                                <Badge variant="accent" size="sm">Featured</Badge>
                                                <div className="p-2 rounded-lg bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <ArrowRight className="w-5 h-5 text-white" />
                                                </div>
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-teal-400 transition-colors">
                                                {model.name}
                                            </h3>
                                            <p className="text-slate-300 text-sm mb-6 line-clamp-2">
                                                {model.description}
                                            </p>
                                            <div className="flex items-center gap-4 text-xs text-slate-400 mt-auto">
                                                <span className="flex items-center gap-1">
                                                    <Download className="w-3 h-3" /> {model.downloads}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Star className="w-3 h-3" /> {model.stars}
                                                </span>
                                            </div>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>

                            {/* All Models List */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredModels.filter(m => !m.featured).map((model) => (
                                    <Card key={model.id} variant="glass" className="hover:border-teal-500/50 transition-colors cursor-pointer group">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-lg bg-teal-900/50 flex items-center justify-center text-teal-400 font-bold text-xs border border-teal-500/30">
                                                    {(model.provider || 'AI').substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-white group-hover:text-teal-400 transition-colors">{model.name}</h4>
                                                    <p className="text-xs text-slate-500">{model.provider}</p>
                                                </div>
                                            </div>
                                            <Badge variant="default" size="sm">{model.type}</Badge>
                                        </div>
                                        <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                                            {model.description}
                                        </p>
                                        <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                                            <div className="flex items-center gap-3 text-xs text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    <Download className="w-3 h-3" /> {model.downloads}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Star className="w-3 h-3" /> {model.stars}
                                                </span>
                                            </div>
                                            <Button variant="ghost" size="sm" className="text-teal-400 hover:text-teal-300">
                                                Details
                                            </Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </>
                    )}
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-20"
                >
                    <div className="w-20 h-20 bg-teal-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Brain className="w-10 h-10 text-teal-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-4">Training Studio</h2>
                    <p className="text-slate-400 max-w-lg mx-auto mb-8">
                        Fine-tune foundational models on your own data.
                    </p>
                    <Button variant="primary" size="lg">
                        <Zap className="w-5 h-5 mr-2" />
                        Create Training Job
                    </Button>
                </motion.div>
            )}
        </div>
    );
}
