'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Bot,
    Plus,
    Save,
    Play,
    Settings,
    Database,
    Globe,
    MessageSquare,
    Zap,
    MoreVertical,
    LayoutGrid,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

const toolsList = [
    { id: 'web-search', name: 'Web Search', icon: Globe, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { id: 'database', name: 'Database Connector', icon: Database, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { id: 'calculator', name: 'Calculator', icon: LayoutGrid, color: 'text-orange-400', bg: 'bg-orange-500/10' },
    { id: 'chat', name: 'Chat Interface', icon: MessageSquare, color: 'text-green-400', bg: 'bg-green-500/10' },
];

export default function AgentBuilderPage() {
    const [agentName, setAgentName] = useState('New Agent');
    const [isSaving, setIsSaving] = useState(false);
    const [notification, setNotification] = useState<string | null>(null);

    const handleSave = async () => {
        setIsSaving(true);
        setNotification(null);
        try {
            const response = await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: agentName,
                    description: 'Created via Agent Builder',
                    model: 'llama3.2:latest',
                    systemPrompt: 'You are a helpful AI assistant.',
                    tools: ['web_search'], // Mock tool selection
                    temperature: 0.7,
                    maxTokens: 1024
                }),
            });
            const data = await response.json();
            if (data.success) {
                setNotification('Agent saved successfully!');
            } else {
                setNotification(`Error: ${data.error}`);
            }
        } catch (error) {
            setNotification('Failed to save agent.');
        } finally {
            setIsSaving(false);
            setTimeout(() => setNotification(null), 3000);
        }
    };

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col relative">
            {notification && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-teal-500 text-white rounded-lg shadow-lg">
                    {notification}
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between mb-4 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-teal-600/20">
                        <Bot className="w-6 h-6 text-teal-400" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={agentName}
                                onChange={(e) => setAgentName(e.target.value)}
                                className="bg-transparent text-2xl font-bold text-white focus:outline-none focus:border-b border-teal-500"
                            />
                            <Badge variant="warning" size="sm">Beta</Badge>
                        </div>
                        <p className="text-sm text-slate-400">Design autonomous AI agents visually.</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary" onClick={handleSave} disabled={isSaving}>
                        <Save className="w-4 h-4 mr-2" />
                        {isSaving ? 'Saving...' : 'Save Draft'}
                    </Button>
                    <Button variant="primary">
                        <Play className="w-4 h-4 mr-2" />
                        Deploy Agent
                    </Button>
                </div>
            </div>

            <div className="flex-1 flex gap-4 min-h-0">
                {/* Sidebar - Tools & Nodes */}
                <Card variant="glass" className="w-64 flex flex-col gap-6 overflow-y-auto">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">
                            Core Nodes
                        </h3>
                        <div className="space-y-2">
                            <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 cursor-move hover:border-teal-500/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded bg-teal-500/20">
                                        <Bot className="w-4 h-4 text-teal-400" />
                                    </div>
                                    <span className="text-sm text-gray-200">LLM Model</span>
                                </div>
                            </div>
                            <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 cursor-move hover:border-teal-500/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 rounded bg-yellow-500/20">
                                        <Zap className="w-4 h-4 text-yellow-400" />
                                    </div>
                                    <span className="text-sm text-gray-200">Trigger</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">
                            Tools
                        </h3>
                        <div className="space-y-2">
                            {toolsList.map((tool) => (
                                <div
                                    key={tool.id}
                                    className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 cursor-move hover:border-teal-500/50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-1.5 rounded ${tool.bg}`}>
                                            <tool.icon className={`w-4 h-4 ${tool.color}`} />
                                        </div>
                                        <span className="text-sm text-gray-200">{tool.name}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>

                {/* Canvas Area (Mock) */}
                <div className="flex-1 relative rounded-2xl overflow-hidden border border-slate-800 bg-[#0f1117]">
                    {/* Grid Background */}
                    <div className="absolute inset-0 opacity-20"
                        style={{
                            backgroundImage: 'radial-gradient(#4fd1c5 1px, transparent 1px)',
                            backgroundSize: '20px 20px'
                        }}
                    />

                    {/* Mock Nodes on Canvas */}
                    <div className="absolute top-1/2 left-1/3 -translate-y-1/2 transform">
                        <motion.div
                            drag
                            dragMomentum={false}
                            className="w-64 bg-slate-900 border border-teal-500/50 rounded-xl shadow-2xl p-4 cursor-grab active:cursor-grabbing"
                        >
                            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                                <div className="flex items-center gap-2">
                                    <Bot className="w-4 h-4 text-teal-400" />
                                    <span className="font-semibold text-white">Main Agent</span>
                                </div>
                                <Settings className="w-4 h-4 text-slate-500 cursor-pointer hover:text-white" />
                            </div>
                            <div className="space-y-2 text-xs text-slate-400 mb-3">
                                <div className="flex justify-between">
                                    <span>Model:</span>
                                    <span className="text-teal-400">GPT-4</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Temperature:</span>
                                    <span className="text-teal-400">0.7</span>
                                </div>
                            </div>
                            <div className="flex justify-center">
                                <div className="w-3 h-3 rounded-full bg-teal-500 ring-4 ring-teal-500/20" />
                            </div>
                        </motion.div>
                    </div>

                    <div className="absolute top-1/2 left-2/3 -translate-y-1/2 -ml-12 transform">
                        <motion.div
                            drag
                            dragMomentum={false}
                            className="w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-xl p-4 cursor-grab active:cursor-grabbing"
                        >
                            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                                <div className="flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-blue-400" />
                                    <span className="font-semibold text-white">Web Search</span>
                                </div>
                                <MoreVertical className="w-4 h-4 text-slate-500 cursor-pointer hover:text-white" />
                            </div>
                            <div className="text-xs text-slate-400 mb-3">
                                Connects to Google Search API
                            </div>
                            <div className="flex justify-center">
                                <div className="w-3 h-3 rounded-full bg-slate-600" />
                            </div>
                        </motion.div>
                    </div>

                    {/* Connection Line Mock */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        <path
                            d="M 550 350 C 650 350, 650 350, 750 350" // Approximate coords
                            stroke="#64748b"
                            strokeWidth="2"
                            fill="none"
                            strokeDasharray="5,5"
                        />
                    </svg>

                    {/* Floating Controls */}
                    <div className="absolute bottom-6 right-6 flex gap-2">
                        <Button variant="secondary" size="sm" className="bg-slate-800/90 backdrop-blur">
                            <Plus className="w-4 h-4" />
                        </Button>
                        <Button variant="secondary" size="sm" className="bg-slate-800/90 backdrop-blur">
                            Fit View
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
