'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Plus,
  Play,
  Save,
  Trash2,
  Settings,
  Code,
  MessageSquare,
  Image,
  Search,
  FileText,
  Database,
  Globe,
  Zap,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Loader2,
  Copy,
  Sparkles,
  Brain,
  Workflow,
  GitBranch,
  Terminal,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

// Agent Templates
const agentTemplates = [
  {
    id: 'research',
    name: 'Research Agent',
    description: 'Searches web, analyzes documents, and synthesizes information',
    icon: Search,
    color: 'from-blue-500 to-cyan-500',
    tools: ['web_search', 'document_reader', 'summarizer'],
    model: 'llama3.2:latest',
  },
  {
    id: 'code',
    name: 'Code Agent',
    description: 'Writes, reviews, and debugs code across multiple languages',
    icon: Code,
    color: 'from-green-500 to-emerald-500',
    tools: ['code_generator', 'code_reviewer', 'terminal'],
    model: 'deepseek-coder:6.7b',
  },
  {
    id: 'data',
    name: 'Data Analyst',
    description: 'Analyzes datasets, creates visualizations, generates insights',
    icon: Database,
    color: 'from-purple-500 to-pink-500',
    tools: ['data_loader', 'chart_generator', 'statistics'],
    model: 'qwen2.5:7b',
  },
  {
    id: 'creative',
    name: 'Creative Agent',
    description: 'Generates images, writes content, creates multimedia',
    icon: Sparkles,
    color: 'from-orange-500 to-red-500',
    tools: ['image_generator', 'text_writer', 'voice_generator'],
    model: 'dolphin-llama3:latest',
  },
  {
    id: 'assistant',
    name: 'Personal Assistant',
    description: 'Manages tasks, answers questions, provides recommendations',
    icon: Bot,
    color: 'from-teal-500 to-cyan-500',
    tools: ['task_manager', 'calendar', 'reminder'],
    model: 'mistral:latest',
  },
  {
    id: 'custom',
    name: 'Custom Agent',
    description: 'Build your own agent from scratch',
    icon: Settings,
    color: 'from-slate-500 to-slate-700',
    tools: [],
    model: 'llama3.2:latest',
  },
];

// Available Tools
const availableTools = [
  { id: 'web_search', name: 'Web Search', icon: Globe, description: 'Search the internet' },
  { id: 'document_reader', name: 'Document Reader', icon: FileText, description: 'Read and parse documents' },
  { id: 'code_generator', name: 'Code Generator', icon: Code, description: 'Generate code' },
  { id: 'code_reviewer', name: 'Code Reviewer', icon: GitBranch, description: 'Review and improve code' },
  { id: 'terminal', name: 'Terminal', icon: Terminal, description: 'Execute shell commands' },
  { id: 'image_generator', name: 'Image Generator', icon: Image, description: 'Generate images with SD' },
  { id: 'summarizer', name: 'Summarizer', icon: MessageSquare, description: 'Summarize text content' },
  { id: 'data_loader', name: 'Data Loader', icon: Database, description: 'Load and process data' },
  { id: 'chart_generator', name: 'Chart Generator', icon: Zap, description: 'Create visualizations' },
];

// Available Models
const availableModels = [
  { id: 'llama3.2:latest', name: 'Llama 3.2', size: '2.0 GB', type: 'chat' },
  { id: 'llama3.1:8b', name: 'Llama 3.1 8B', size: '4.9 GB', type: 'chat' },
  { id: 'qwen2.5:7b', name: 'Qwen 2.5 7B', size: '4.7 GB', type: 'reasoning' },
  { id: 'mistral:latest', name: 'Mistral 7B', size: '4.4 GB', type: 'chat' },
  { id: 'deepseek-coder:6.7b', name: 'DeepSeek Coder', size: '3.8 GB', type: 'code' },
  { id: 'codellama:7b', name: 'Code Llama 7B', size: '3.8 GB', type: 'code' },
  { id: 'dolphin-llama3:latest', name: 'Dolphin Llama 3', size: '4.7 GB', type: 'uncensored' },
  { id: 'hermes3:latest', name: 'Hermes 3', size: '4.7 GB', type: 'instruction' },
];

interface AgentConfig {
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  tools: string[];
  temperature: number;
  maxTokens: number;
}

interface AgentStep {
  id: string;
  type: 'think' | 'tool' | 'respond';
  content: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  result?: string;
}

export default function AgentBuilderPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [agentConfig, setAgentConfig] = useState<AgentConfig>({
    name: '',
    description: '',
    systemPrompt: '',
    model: 'llama3.2:latest',
    tools: [],
    temperature: 0.7,
    maxTokens: 2048,
  });
  const [isBuilding, setIsBuilding] = useState(false);
  const [agentSteps, setAgentSteps] = useState<AgentStep[]>([]);
  const [testPrompt, setTestPrompt] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  const handleTemplateSelect = (template: typeof agentTemplates[0]) => {
    setSelectedTemplate(template.id);
    setAgentConfig({
      name: template.name,
      description: template.description,
      systemPrompt: `You are ${template.name}. ${template.description}. Use your available tools to help the user.`,
      model: template.model,
      tools: template.tools,
      temperature: 0.7,
      maxTokens: 2048,
    });
    setShowConfig(true);
  };

  const toggleTool = (toolId: string) => {
    setAgentConfig(prev => ({
      ...prev,
      tools: prev.tools.includes(toolId)
        ? prev.tools.filter(t => t !== toolId)
        : [...prev.tools, toolId],
    }));
  };

  const runAgent = async (promptOverride?: string) => {
    const actualPrompt = promptOverride || testPrompt;
    console.log('[Agent Builder] runAgent called with actualPrompt:', actualPrompt);
    console.log('[Agent Builder] agentConfig:', agentConfig);
    
    if (!actualPrompt.trim()) {
      console.log('[Agent Builder] actualPrompt is empty, returning early');
      return;
    }
    
    setIsRunning(true);
    setAgentSteps([]);
    
    // Initialize execution steps
    const steps: AgentStep[] = [
      { id: '1', type: 'think', content: 'Analyzing the request...', status: 'pending' },
    ];
    
    // Add tool step if tools are configured
    if (agentConfig.tools.length > 0) {
      const toolName = availableTools.find(t => t.id === agentConfig.tools[0])?.name || agentConfig.tools[0];
      steps.push({ id: '2', type: 'tool', content: `Using ${toolName}...`, status: 'pending' });
    }
    
    steps.push({ id: String(steps.length + 1), type: 'respond', content: 'Generating response...', status: 'pending' });
    
    setAgentSteps(steps);
    
    // Step 1: Think
    setAgentSteps(prev => prev.map((s, idx) => 
      idx === 0 ? { ...s, status: 'running' } : s
    ));
    await new Promise(r => setTimeout(r, 500));
    setAgentSteps(prev => prev.map((s, idx) => 
      idx === 0 ? { ...s, status: 'complete', result: 'Request analyzed successfully' } : s
    ));
    
    // Step 2: Tool (if applicable)
    if (agentConfig.tools.length > 0) {
      setAgentSteps(prev => prev.map((s, idx) => 
        idx === 1 ? { ...s, status: 'running' } : s
      ));
      await new Promise(r => setTimeout(r, 500));
      const toolName = availableTools.find(t => t.id === agentConfig.tools[0])?.name || agentConfig.tools[0];
      setAgentSteps(prev => prev.map((s, idx) => 
        idx === 1 ? { ...s, status: 'complete', result: `${toolName} executed successfully` } : s
      ));
    }
    
    // Final Step: Generate response via Agent API
    const responseStepIdx = steps.length - 1;
    setAgentSteps(prev => prev.map((s, idx) => 
      idx === responseStepIdx ? { ...s, status: 'running' } : s
    ));
    
    try {
      const response = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: actualPrompt,
          config: {
            name: agentConfig.name,
            model: agentConfig.model,
            tools: agentConfig.tools,
            systemPrompt: agentConfig.systemPrompt,
            temperature: agentConfig.temperature,
            maxTokens: agentConfig.maxTokens,
          },
        }),
      });
      
      const data = await response.json();
      
      if (data.success && data.response) {
        setAgentSteps(prev => prev.map((s, idx) => 
          idx === responseStepIdx ? { ...s, status: 'complete', result: data.response } : s
        ));
      } else {
        setAgentSteps(prev => prev.map((s, idx) => 
          idx === responseStepIdx ? { ...s, status: 'error', result: data.error || 'Failed to generate response' } : s
        ));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Network error';
      setAgentSteps(prev => prev.map((s, idx) => 
        idx === responseStepIdx ? { ...s, status: 'error', result: errorMessage } : s
      ));
    }
    
    setIsRunning(false);
  };

  const saveAgent = () => {
    const agentData = JSON.stringify(agentConfig, null, 2);
    const blob = new Blob([agentData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${agentConfig.name.toLowerCase().replace(/\s+/g, '-')}-agent.json`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">AI Agent Builder</h1>
              <p className="text-slate-400">Create intelligent agents that use tools and reason through tasks</p>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Panel - Templates & Config */}
          <div className="space-y-6">
            {/* Agent Templates */}
            {!showConfig && (
              <Card className="p-6 bg-slate-900/50 border-slate-800">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Workflow className="w-5 h-5 text-teal-400" />
                  Choose a Template
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {agentTemplates.map((template) => (
                    <motion.button
                      key={template.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleTemplateSelect(template)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        selectedTemplate === template.id
                          ? 'border-teal-500 bg-teal-500/10'
                          : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center mb-3`}>
                        <template.icon className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-semibold text-white mb-1">{template.name}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{template.description}</p>
                    </motion.button>
                  ))}
                </div>
              </Card>
            )}

            {/* Agent Configuration */}
            {showConfig && (
              <Card className="p-6 bg-slate-900/50 border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <Settings className="w-5 h-5 text-teal-400" />
                    Agent Configuration
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowConfig(false)}
                  >
                    ← Back
                  </Button>
                </div>

                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Agent Name</label>
                    <input
                      type="text"
                      value={agentConfig.name}
                      onChange={(e) => setAgentConfig(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:border-teal-500 focus:outline-none"
                      placeholder="My Custom Agent"
                    />
                  </div>

                  {/* Model Selection */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">AI Model</label>
                    <select
                      value={agentConfig.model}
                      onChange={(e) => setAgentConfig(prev => ({ ...prev, model: e.target.value }))}
                      className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:border-teal-500 focus:outline-none"
                    >
                      {availableModels.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.name} ({model.size}) - {model.type}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* System Prompt */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">System Prompt</label>
                    <textarea
                      value={agentConfig.systemPrompt}
                      onChange={(e) => setAgentConfig(prev => ({ ...prev, systemPrompt: e.target.value }))}
                      rows={4}
                      className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:border-teal-500 focus:outline-none resize-none"
                      placeholder="Define your agent's personality and capabilities..."
                    />
                  </div>

                  {/* Tools */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Available Tools</label>
                    <div className="grid grid-cols-3 gap-2">
                      {availableTools.map((tool) => (
                        <button
                          key={tool.id}
                          onClick={() => toggleTool(tool.id)}
                          className={`p-2 rounded-lg border text-xs flex flex-col items-center gap-1 transition-all ${
                            agentConfig.tools.includes(tool.id)
                              ? 'border-teal-500 bg-teal-500/20 text-teal-300'
                              : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          <tool.icon className="w-4 h-4" />
                          <span>{tool.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Parameters */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Temperature: {agentConfig.temperature}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={agentConfig.temperature}
                        onChange={(e) => setAgentConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Max Tokens: {agentConfig.maxTokens}
                      </label>
                      <input
                        type="range"
                        min="256"
                        max="4096"
                        step="256"
                        value={agentConfig.maxTokens}
                        onChange={(e) => setAgentConfig(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4">
                    <Button variant="primary" onClick={saveAgent} className="flex-1">
                      <Save className="w-4 h-4 mr-2" />
                      Save Agent
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Right Panel - Test Agent */}
          <div className="space-y-6">
            <Card className="p-6 bg-slate-900/50 border-slate-800">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Play className="w-5 h-5 text-teal-400" />
                Test Your Agent
              </h2>

              {/* Agent Info */}
              {agentConfig.name && (
                <div className="mb-4 p-4 rounded-lg bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/30">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-teal-500/20">
                      <Bot className="w-6 h-6 text-teal-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{agentConfig.name}</h3>
                      <p className="text-sm text-slate-400">Model: {agentConfig.model}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {agentConfig.tools.map((toolId) => {
                      const tool = availableTools.find(t => t.id === toolId);
                      return tool ? (
                        <Badge key={toolId} variant="default" className="text-xs">
                          {tool.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* Test Input */}
              <div className="mb-4">
                <textarea
                  id="agent-test-prompt"
                  value={testPrompt}
                  onChange={(e) => setTestPrompt(e.target.value)}
                  onInput={(e) => setTestPrompt((e.target as HTMLTextAreaElement).value)}
                  rows={3}
                  placeholder="Enter a prompt to test your agent..."
                  className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none resize-none"
                />
              </div>

              <Button
                variant="primary"
                onClick={() => {
                  // Fallback: Get value directly from DOM if React state is empty
                  const textarea = document.getElementById('agent-test-prompt') as HTMLTextAreaElement;
                  const prompt = testPrompt || textarea?.value || '';
                  if (prompt.trim()) {
                    setTestPrompt(prompt);
                    runAgent(prompt);
                  } else {
                    console.log('[Agent Builder] No prompt found in state or DOM');
                  }
                }}
                disabled={isRunning || !agentConfig.name}
                className="w-full"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Running Agent...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Run Agent
                  </>
                )}
              </Button>

              {/* Execution Steps */}
              {agentSteps.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h3 className="text-sm font-medium text-slate-300">Execution Steps</h3>
                  {agentSteps.map((step, idx) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className={`p-3 rounded-lg border ${
                        step.status === 'complete' ? 'border-green-500/30 bg-green-500/10' :
                        step.status === 'running' ? 'border-teal-500/30 bg-teal-500/10' :
                        step.status === 'error' ? 'border-red-500/30 bg-red-500/10' :
                        'border-slate-700 bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {step.status === 'running' ? (
                          <Loader2 className="w-4 h-4 text-teal-400 animate-spin" />
                        ) : step.status === 'complete' ? (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        ) : step.status === 'error' ? (
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-slate-600" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Badge variant={step.type === 'think' ? 'primary' : step.type === 'tool' ? 'accent' : 'success'}>
                              {step.type}
                            </Badge>
                            <span className="text-sm text-white">{step.content}</span>
                          </div>
                          {step.result && (
                            <p className="mt-2 text-sm text-slate-300 bg-slate-900/50 p-2 rounded">
                              {step.result}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

