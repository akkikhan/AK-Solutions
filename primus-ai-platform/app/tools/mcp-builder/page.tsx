'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plug,
  Plus,
  Save,
  Play,
  Code,
  Settings,
  Terminal,
  Globe,
  Database,
  FileText,
  Zap,
  CheckCircle,
  AlertCircle,
  Copy,
  Download,
  Upload,
  Trash2,
  Edit,
  Eye,
  Server,
  Workflow,
  GitBranch,
  Package,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

// MCP Server Templates
const mcpTemplates = [
  {
    id: 'filesystem',
    name: 'File System Server',
    description: 'Read, write, and manage files on the local system',
    icon: FileText,
    color: 'from-blue-500 to-cyan-500',
    tools: ['read_file', 'write_file', 'list_directory', 'search_files'],
  },
  {
    id: 'database',
    name: 'Database Server',
    description: 'Connect to and query SQL/NoSQL databases',
    icon: Database,
    color: 'from-green-500 to-emerald-500',
    tools: ['query', 'insert', 'update', 'delete', 'schema'],
  },
  {
    id: 'web',
    name: 'Web Scraper Server',
    description: 'Fetch and parse web pages, extract data',
    icon: Globe,
    color: 'from-purple-500 to-pink-500',
    tools: ['fetch_page', 'extract_text', 'get_links', 'screenshot'],
  },
  {
    id: 'api',
    name: 'REST API Server',
    description: 'Create custom API integrations',
    icon: Zap,
    color: 'from-orange-500 to-red-500',
    tools: ['http_get', 'http_post', 'http_put', 'http_delete'],
  },
  {
    id: 'terminal',
    name: 'Terminal Server',
    description: 'Execute shell commands and scripts',
    icon: Terminal,
    color: 'from-slate-500 to-slate-700',
    tools: ['execute_command', 'run_script', 'get_process', 'kill_process'],
  },
  {
    id: 'custom',
    name: 'Custom Server',
    description: 'Build your own MCP server from scratch',
    icon: Settings,
    color: 'from-teal-500 to-cyan-500',
    tools: [],
  },
];

interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
}

interface MCPConfig {
  name: string;
  version: string;
  description: string;
  transport: 'stdio' | 'http' | 'websocket';
  tools: MCPTool[];
  resources: string[];
}

export default function MCPBuilderPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [mcpConfig, setMcpConfig] = useState<MCPConfig>({
    name: '',
    version: '1.0.0',
    description: '',
    transport: 'stdio',
    tools: [],
    resources: [],
  });
  const [currentTool, setCurrentTool] = useState<MCPTool | null>(null);
  const [showToolEditor, setShowToolEditor] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [activeTab, setActiveTab] = useState<'config' | 'tools' | 'code'>('config');

  const handleTemplateSelect = (template: typeof mcpTemplates[0]) => {
    setSelectedTemplate(template.id);
    
    // Generate default tools based on template
    const defaultTools: MCPTool[] = template.tools.map(toolName => ({
      name: toolName,
      description: `${toolName.replace(/_/g, ' ')} operation`,
      inputSchema: {
        type: 'object',
        properties: {
          input: { type: 'string', description: 'Input parameter' }
        },
        required: ['input']
      }
    }));

    setMcpConfig({
      name: template.name.toLowerCase().replace(/\s+/g, '-'),
      version: '1.0.0',
      description: template.description,
      transport: 'stdio',
      tools: defaultTools,
      resources: [],
    });
  };

  const addTool = () => {
    setCurrentTool({
      name: '',
      description: '',
      inputSchema: {
        type: 'object',
        properties: {},
        required: []
      }
    });
    setShowToolEditor(true);
  };

  const saveTool = () => {
    if (currentTool && currentTool.name) {
      setMcpConfig(prev => ({
        ...prev,
        tools: [...prev.tools.filter(t => t.name !== currentTool.name), currentTool]
      }));
      setShowToolEditor(false);
      setCurrentTool(null);
    }
  };

  const removeTool = (toolName: string) => {
    setMcpConfig(prev => ({
      ...prev,
      tools: prev.tools.filter(t => t.name !== toolName)
    }));
  };

  const generateCode = () => {
    const code = `#!/usr/bin/env python3
"""
${mcpConfig.name} - MCP Server
${mcpConfig.description}
Version: ${mcpConfig.version}
"""

import asyncio
import json
from typing import Any
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent

# Initialize MCP Server
server = Server("${mcpConfig.name}")

# Define available tools
TOOLS = [
${mcpConfig.tools.map(tool => `    Tool(
        name="${tool.name}",
        description="${tool.description}",
        inputSchema=${JSON.stringify(tool.inputSchema, null, 8).split('\n').map((line, i) => i === 0 ? line : '        ' + line).join('\n')}
    )`).join(',\n')}
]

@server.list_tools()
async def list_tools() -> list[Tool]:
    """Return list of available tools."""
    return TOOLS

${mcpConfig.tools.map(tool => `
@server.call_tool()
async def call_${tool.name}(name: str, arguments: dict) -> list[TextContent]:
    """Handle ${tool.name} tool calls."""
    if name == "${tool.name}":
        # TODO: Implement ${tool.name} logic
        result = f"Executed ${tool.name} with args: {arguments}"
        return [TextContent(type="text", text=result)]
    return []
`).join('\n')}

async def main():
    """Main entry point for the MCP server."""
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options()
        )

if __name__ == "__main__":
    asyncio.run(main())
`;
    setGeneratedCode(code);
    setActiveTab('code');
  };

  const downloadCode = () => {
    const blob = new Blob([generatedCode], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mcpConfig.name || 'mcp-server'}.py`;
    a.click();
  };

  const copyCode = () => {
    navigator.clipboard.writeText(generatedCode);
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
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600">
              <Plug className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">MCP Builder</h1>
              <p className="text-slate-400">Create Model Context Protocol servers for AI integrations</p>
            </div>
          </div>
          
          {/* Info Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30">
            <div className="flex items-start gap-3">
              <Server className="w-5 h-5 text-purple-400 mt-0.5" />
              <div>
                <h3 className="font-semibold text-white">What is MCP?</h3>
                <p className="text-sm text-slate-300">
                  Model Context Protocol (MCP) is an open standard for connecting AI models to external tools and data sources.
                  Build custom servers that give AI access to files, databases, APIs, and more.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Panel - Templates */}
          <div className="lg:col-span-1">
            <Card className="p-6 bg-slate-900/50 border-slate-800">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-purple-400" />
                Server Templates
              </h2>
              <div className="space-y-3">
                {mcpTemplates.map((template) => (
                  <motion.button
                    key={template.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleTemplateSelect(template)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      selectedTemplate === template.id
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center`}>
                        <template.icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{template.name}</h3>
                        <p className="text-xs text-slate-400">{template.tools.length} tools</p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Panel - Configuration */}
          <div className="lg:col-span-2">
            <Card className="p-6 bg-slate-900/50 border-slate-800">
              {/* Tabs */}
              <div className="flex gap-2 mb-6">
                {['config', 'tools', 'code'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab
                        ? 'bg-purple-500 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab === 'config' && <Settings className="w-4 h-4 inline mr-2" />}
                    {tab === 'tools' && <Workflow className="w-4 h-4 inline mr-2" />}
                    {tab === 'code' && <Code className="w-4 h-4 inline mr-2" />}
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {/* Config Tab */}
              {activeTab === 'config' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Server Name</label>
                      <input
                        type="text"
                        value={mcpConfig.name}
                        onChange={(e) => setMcpConfig(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:border-purple-500 focus:outline-none"
                        placeholder="my-mcp-server"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Version</label>
                      <input
                        type="text"
                        value={mcpConfig.version}
                        onChange={(e) => setMcpConfig(prev => ({ ...prev, version: e.target.value }))}
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:border-purple-500 focus:outline-none"
                        placeholder="1.0.0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                    <textarea
                      value={mcpConfig.description}
                      onChange={(e) => setMcpConfig(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:border-purple-500 focus:outline-none resize-none"
                      placeholder="Describe what your MCP server does..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Transport</label>
                    <div className="flex gap-3">
                      {['stdio', 'http', 'websocket'].map((transport) => (
                        <button
                          key={transport}
                          onClick={() => setMcpConfig(prev => ({ ...prev, transport: transport as any }))}
                          className={`px-4 py-2 rounded-lg border transition-all ${
                            mcpConfig.transport === transport
                              ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                              : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          {transport.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button variant="primary" onClick={generateCode} className="w-full mt-4">
                    <Code className="w-4 h-4 mr-2" />
                    Generate Server Code
                  </Button>
                </div>
              )}

              {/* Tools Tab */}
              {activeTab === 'tools' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Tools ({mcpConfig.tools.length})</h3>
                    <Button variant="outline" size="sm" onClick={addTool}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Tool
                    </Button>
                  </div>

                  {mcpConfig.tools.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Workflow className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No tools defined yet. Select a template or add tools manually.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mcpConfig.tools.map((tool) => (
                        <div
                          key={tool.name}
                          className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 flex items-center justify-between"
                        >
                          <div>
                            <h4 className="font-medium text-white">{tool.name}</h4>
                            <p className="text-sm text-slate-400">{tool.description}</p>
                            <div className="mt-2 flex gap-2">
                              {Object.keys(tool.inputSchema.properties).map((prop) => (
                                <Badge key={prop} variant="default" className="text-xs">
                                  {prop}: {tool.inputSchema.properties[prop].type}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setCurrentTool(tool);
                                setShowToolEditor(true);
                              }}
                              className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:text-white"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => removeTool(tool.name)}
                              className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tool Editor Modal */}
                  {showToolEditor && currentTool && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                      <Card className="w-full max-w-lg p-6 bg-slate-900 border-slate-700">
                        <h3 className="text-xl font-semibold text-white mb-4">
                          {currentTool.name ? 'Edit Tool' : 'Add New Tool'}
                        </h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Tool Name</label>
                            <input
                              type="text"
                              value={currentTool.name}
                              onChange={(e) => setCurrentTool({ ...currentTool, name: e.target.value })}
                              className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
                              placeholder="my_tool"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                            <input
                              type="text"
                              value={currentTool.description}
                              onChange={(e) => setCurrentTool({ ...currentTool, description: e.target.value })}
                              className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white"
                              placeholder="What does this tool do?"
                            />
                          </div>
                          <div className="flex gap-3">
                            <Button variant="ghost" onClick={() => setShowToolEditor(false)} className="flex-1">
                              Cancel
                            </Button>
                            <Button variant="primary" onClick={saveTool} className="flex-1">
                              Save Tool
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </div>
                  )}
                </div>
              )}

              {/* Code Tab */}
              {activeTab === 'code' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Generated Python Code</h3>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={copyCode}>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy
                      </Button>
                      <Button variant="primary" size="sm" onClick={downloadCode}>
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>

                  {generatedCode ? (
                    <pre className="p-4 rounded-lg bg-slate-950 border border-slate-700 overflow-x-auto text-sm text-slate-300 max-h-[500px] overflow-y-auto">
                      <code>{generatedCode}</code>
                    </pre>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <Code className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Configure your server and click "Generate Server Code" to see the Python code.</p>
                    </div>
                  )}

                  {generatedCode && (
                    <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                      <h4 className="font-medium text-blue-300 mb-2">Next Steps:</h4>
                      <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside">
                        <li>Install MCP SDK: <code className="px-2 py-1 bg-slate-800 rounded">pip install mcp</code></li>
                        <li>Save the generated code as <code className="px-2 py-1 bg-slate-800 rounded">{mcpConfig.name || 'server'}.py</code></li>
                        <li>Implement the tool logic in each handler function</li>
                        <li>Run the server: <code className="px-2 py-1 bg-slate-800 rounded">python {mcpConfig.name || 'server'}.py</code></li>
                        <li>Connect to Claude Desktop or other MCP clients</li>
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


