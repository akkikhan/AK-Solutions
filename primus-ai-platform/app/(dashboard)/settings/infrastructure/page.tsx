'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Cloud,
    Database,
    Cpu,
    Globe,
    Settings,
    HardDrive,
    Network,
    RefreshCw,
    Play
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

export default function InfrastructurePage() {
    // Simulated live data
    const [cpuLoadPrimary, setCpuLoadPrimary] = useState(45);
    const [cpuLoadFailover, setCpuLoadFailover] = useState(12);
    const [gpuLoadLlama, setGpuLoadLlama] = useState(82);

    useEffect(() => {
        const interval = setInterval(() => {
            setCpuLoadPrimary(prev => Math.min(95, Math.max(20, prev + (Math.random() * 10 - 5))));
            setCpuLoadFailover(prev => Math.min(50, Math.max(5, prev + (Math.random() * 6 - 3))));
            setGpuLoadLlama(prev => Math.min(99, Math.max(60, prev + (Math.random() * 8 - 4))));
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
        >
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Infrastructure & Deployment</h1>
                    <p className="text-slate-400">Manage private cloud clusters, edge nodes, and GPU resources.</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-mono">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        SYSTEM OPTIMAL
                    </span>
                </div>
            </div>

            {/* Global Status Map Placeholder */}
            <Card variant="glass" className="h-64 flex flex-col justify-center items-center relative overflow-hidden group">
                <div className="absolute inset-0 opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-cover bg-center transition-transform duration-[20s] ease-linear group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/0 via-slate-950/0 to-slate-950/80" />
                <div className="z-10 text-center">
                    <div className="relative mb-4 mx-auto w-16 h-16 flex items-center justify-center">
                        <div className="absolute inset-0 bg-teal-500/20 rounded-full animate-ping" />
                        <Globe className="w-12 h-12 text-teal-400 relative z-10" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">Global Mesh Network</h3>
                    <p className="text-slate-400 mb-4">5 Active Regions • 12 Edge Nodes • 99.99% Uptime</p>
                    <div className="flex items-center justify-center gap-4 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" /> Latency: 42ms
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" /> Throughput: 4.2 GB/s
                        </div>
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Clusters */}
                <Card variant="glass">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <Cloud className="w-5 h-5 text-blue-400" />
                        Private Cloud Clusters
                    </h3>
                    <div className="space-y-4">
                        <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-blue-500/30 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span className="font-semibold text-white">AWS US-East-1 (Primary)</span>
                                </div>
                                <Badge variant="success" size="sm">Healthy</Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-4 text-xs text-slate-400 mt-2">
                                <div className="flex flex-col">
                                    <span className="text-slate-500">CPU Usage</span>
                                    <span className="text-white font-mono transition-all duration-1000">
                                        {Math.round(cpuLoadPrimary)}%
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-slate-500">Memory</span>
                                    <span className="text-white font-mono">128GB / 256GB</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-slate-500">Nodes</span>
                                    <span className="text-white font-mono">12</span>
                                </div>
                            </div>
                            {/* Visual Load Bar */}
                            <div className="w-full h-1 bg-slate-700/50 mt-3 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-500 transition-all duration-1000 ease-out"
                                    style={{ width: `${cpuLoadPrimary}%` }}
                                />
                            </div>
                        </div>

                        <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-blue-500/30 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span className="font-semibold text-white">Azure EU-West (Failover)</span>
                                </div>
                                <Badge variant="success" size="sm">Standby</Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-4 text-xs text-slate-400 mt-2">
                                <div className="flex flex-col">
                                    <span className="text-slate-500">CPU Usage</span>
                                    <span className="text-white font-mono transition-all duration-1000">
                                        {Math.round(cpuLoadFailover)}%
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-slate-500">Memory</span>
                                    <span className="text-white font-mono">32GB / 128GB</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-slate-500">Nodes</span>
                                    <span className="text-white font-mono">4</span>
                                </div>
                            </div>
                            {/* Visual Load Bar */}
                            <div className="w-full h-1 bg-slate-700/50 mt-3 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-400/50 transition-all duration-1000 ease-out"
                                    style={{ width: `${cpuLoadFailover}%` }}
                                />
                            </div>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full mt-4 group">
                        <Settings className="w-4 h-4 mr-2 group-hover:rotate-45 transition-transform" />
                        Configure Clusters
                    </Button>
                </Card>

                {/* GPU Resources */}
                <Card variant="glass">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Cpu className="w-5 h-5 text-purple-400" />
                            GPU Resources (A100/H100)
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-purple-300 bg-purple-500/10 px-2 py-1 rounded">
                            <RefreshCw className="w-3 h-3 animate-spin" /> Real-time
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/30 text-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent" />
                            <div className="relative z-10">
                                <div className="text-2xl font-bold text-white">24</div>
                                <div className="text-xs text-purple-300">Active GPUs</div>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700 text-center">
                            <div className="text-2xl font-bold text-white">8</div>
                            <div className="text-xs text-slate-400">Queued Jobs</div>
                        </div>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-400 mb-3">Model Inference Load</h4>
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                                <span className="text-white font-medium">Llama 3.2 (Text Gen)</span>
                                <span className="text-purple-400 font-mono">{Math.round(gpuLoadLlama)}% Load</span>
                            </div>
                            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-600 to-purple-400 transition-all duration-1000 ease-out"
                                    style={{ width: `${gpuLoadLlama}%` }}
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                                <span className="text-white font-medium">Stable Diffusion XL</span>
                                <span className="text-green-400 font-mono">45% Load</span>
                            </div>
                            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-green-600 to-green-400 w-[45%]" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                                <span className="text-white font-medium">Embeddings API</span>
                                <span className="text-blue-400 font-mono">20% Load</span>
                            </div>
                            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 w-[20%]" />
                            </div>
                        </div>
                    </div>
                    <Button variant="primary" className="w-full mt-6">
                        <Play className="w-4 h-4 mr-2" />
                        Provision New Instance
                    </Button>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card variant="glass" className="md:col-span-1 border-orange-500/20">
                    <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                        <Database className="w-5 h-5 text-orange-400" />
                        Storage (Data Lake)
                    </h3>
                    <div className="mt-4 text-center">
                        <div className="inline-block p-4 rounded-full border-4 border-orange-500/30 mb-2 relative">
                            <span className="text-2xl font-bold text-white">450</span>
                            <span className="text-xs text-slate-400 block">TB Used</span>
                        </div>
                        <p className="text-xs text-slate-400">of 1 PB Provisioned</p>
                    </div>
                </Card>

                <Card variant="glass" className="md:col-span-1 border-teal-500/20">
                    <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                        <HardDrive className="w-5 h-5 text-teal-400" />
                        Vector Store
                    </h3>
                    <div className="mt-4 text-center">
                        <div className="inline-block p-4 rounded-full border-4 border-teal-500/30 mb-2">
                            <span className="text-2xl font-bold text-white">8.5</span>
                            <span className="text-xs text-slate-400 block">Billion Vectors</span>
                        </div>
                        <p className="text-xs text-slate-400">98ms Avg Search Latency</p>
                    </div>
                </Card>

                <Card variant="glass" className="md:col-span-1 border-pink-500/20">
                    <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                        <Network className="w-5 h-5 text-pink-400" />
                        Edge Devices
                    </h3>
                    <div className="mt-4 text-center">
                        <div className="inline-block p-4 rounded-full border-4 border-pink-500/30 mb-2">
                            <span className="text-2xl font-bold text-white">1,240</span>
                            <span className="text-xs text-slate-400 block">Connected</span>
                        </div>
                        <p className="text-xs text-slate-400">12 Pending Updates</p>
                    </div>
                </Card>
            </div>
        </motion.div>
    );
}
