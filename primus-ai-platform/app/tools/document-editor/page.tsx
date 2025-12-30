'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Download,
  Save,
  Sparkles,
  Wand2,
  Zap,
  Copy,
  Check,
  Plus,
  Trash2,
  FileDown,
  Printer,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const aiActions = [
  { id: 'improve', name: 'Improve Writing', icon: Wand2 },
  { id: 'summarize', name: 'Summarize', icon: FileText },
  { id: 'expand', name: 'Expand', icon: Plus },
  { id: 'grammar', name: 'Fix Grammar', icon: Check },
  { id: 'formal', name: 'Make Formal', icon: FileText },
  { id: 'casual', name: 'Make Casual', icon: FileText },
];

const templateOptions = [
  { id: 'blank', name: 'Blank Document', description: 'Start from scratch' },
  { id: 'report', name: 'Business Report', description: 'Professional report template' },
  { id: 'letter', name: 'Formal Letter', description: 'Business letter format' },
  { id: 'proposal', name: 'Project Proposal', description: 'Proposal structure' },
  { id: 'meeting', name: 'Meeting Notes', description: 'Meeting minutes template' },
  { id: 'resume', name: 'Resume', description: 'CV template' },
];

export default function DocumentEditorPage() {
  const { user, updateCredits } = useAuthStore();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocument, setActiveDocument] = useState<Document | null>(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('Untitled Document');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showTemplates, setShowTemplates] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAIAction = async (action: string) => {
    if (!content.trim()) return;
    
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock AI transformations
    let newContent = content;
    switch (action) {
      case 'improve':
        newContent = content + '\n\n[AI improved version would appear here with better word choices and clearer structure]';
        break;
      case 'summarize':
        newContent = `Summary:\n${content.slice(0, 200)}...\n\n[Key points would be extracted here]`;
        break;
      case 'expand':
        newContent = content + '\n\n[Expanded content with additional details and examples would appear here]';
        break;
      case 'grammar':
        newContent = content + '\n\n[Grammar corrected version]';
        break;
      case 'formal':
        newContent = '[Formal version]\n\n' + content;
        break;
      case 'casual':
        newContent = '[Casual version]\n\n' + content;
        break;
    }
    
    setContent(newContent);
    setIsProcessing(false);
    updateCredits(-2);
  };

  const handleNewDocument = (templateId?: string) => {
    let initialContent = '';
    let initialTitle = 'Untitled Document';
    
    if (templateId === 'report') {
      initialTitle = 'Business Report';
      initialContent = `# Business Report

## Executive Summary
[Write your executive summary here]

## Introduction
[Introduce the purpose and scope of this report]

## Findings
[Detail your key findings]

## Recommendations
[Provide actionable recommendations]

## Conclusion
[Summarize the key points]`;
    } else if (templateId === 'letter') {
      initialTitle = 'Formal Letter';
      initialContent = `[Your Name]
[Your Address]
[Date]

[Recipient Name]
[Recipient Address]

Dear [Recipient],

[Body of the letter]

Sincerely,
[Your Name]`;
    } else if (templateId === 'proposal') {
      initialTitle = 'Project Proposal';
      initialContent = `# Project Proposal

## Project Overview
[Brief description of the project]

## Objectives
- Objective 1
- Objective 2
- Objective 3

## Timeline
[Project timeline and milestones]

## Budget
[Budget breakdown]

## Team
[Team members and roles]`;
    }
    
    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      title: initialTitle,
      content: initialContent,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setDocuments([newDoc, ...documents]);
    setActiveDocument(newDoc);
    setTitle(initialTitle);
    setContent(initialContent);
    setShowTemplates(false);
  };

  const handleSave = () => {
    if (activeDocument) {
      const updatedDoc = {
        ...activeDocument,
        title,
        content,
        updatedAt: new Date(),
      };
      setDocuments(documents.map(d => d.id === activeDocument.id ? updatedDoc : d));
      setActiveDocument(updatedDoc);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopiedId('content');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-600/20">
            <FileText className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Docs</h1>
            <p className="text-sm text-slate-400">AI-powered document editor</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary">
            <Zap className="w-3 h-3 mr-1" />
            2 credits per AI action
          </Badge>
          <Button variant="secondary" size="sm" onClick={() => setShowTemplates(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Doc
          </Button>
        </div>
      </div>

      {/* Template Selection */}
      {showTemplates && (
        <Card variant="glass">
          <h3 className="text-lg font-semibold text-white mb-4">Choose a Template</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {templateOptions.map((template) => (
              <button
                key={template.id}
                onClick={() => handleNewDocument(template.id)}
                className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-blue-500 hover:bg-slate-700 transition-all text-center"
              >
                <FileText className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-white">{template.name}</p>
                <p className="text-xs text-slate-500 mt-1">{template.description}</p>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Editor */}
      {activeDocument && (
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Document List */}
          <Card variant="glass" className="lg:col-span-1">
            <h3 className="text-sm font-semibold text-slate-400 mb-3">My Documents</h3>
            <div className="space-y-2">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => {
                    setActiveDocument(doc);
                    setTitle(doc.title);
                    setContent(doc.content);
                  }}
                  className={`
                    w-full p-3 rounded-lg text-left transition-all
                    ${activeDocument?.id === doc.id
                      ? 'bg-blue-600/20 border border-blue-500'
                      : 'bg-slate-800/50 hover:bg-slate-700'
                    }
                  `}
                >
                  <p className="text-sm font-medium text-white truncate">{doc.title}</p>
                  <p className="text-xs text-slate-500">
                    {doc.updatedAt.toLocaleDateString()}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {/* Main Editor */}
          <Card variant="glass" padding="none" className="lg:col-span-3">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-lg font-semibold bg-transparent text-white border-none outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copiedId === 'content' ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
                <Button variant="ghost" size="sm">
                  <FileDown className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Printer className="w-4 h-4" />
                </Button>
                <Button variant="primary" size="sm" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </div>

            {/* Format Toolbar */}
            <div className="flex items-center gap-1 p-2 border-b border-slate-800 overflow-x-auto">
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <Bold className="w-4 h-4" />
              </button>
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <Italic className="w-4 h-4" />
              </button>
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <Underline className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-slate-700 mx-2" />
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <List className="w-4 h-4" />
              </button>
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <ListOrdered className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-slate-700 mx-2" />
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <AlignLeft className="w-4 h-4" />
              </button>
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <AlignCenter className="w-4 h-4" />
              </button>
              <button className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-white">
                <AlignRight className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-slate-700 mx-2" />
              
              {/* AI Actions */}
              {aiActions.slice(0, 4).map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleAIAction(action.id)}
                  disabled={isProcessing}
                  className="flex items-center gap-1 px-3 py-1.5 rounded bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs font-medium transition-colors disabled:opacity-50"
                >
                  <action.icon className="w-3 h-3" />
                  {action.name}
                </button>
              ))}
            </div>

            {/* Editor Area */}
            <div className="relative">
              {isProcessing && (
                <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center z-10">
                  <div className="text-center">
                    <Sparkles className="w-8 h-8 text-blue-400 mx-auto mb-2 animate-pulse" />
                    <p className="text-sm text-slate-300">AI is processing...</p>
                  </div>
                </div>
              )}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start typing or use AI to generate content..."
                className="w-full h-96 p-6 bg-transparent text-white placeholder-slate-500 resize-none focus:outline-none"
                style={{ fontFamily: 'Georgia, serif', fontSize: '16px', lineHeight: '1.8' }}
              />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t border-slate-800 text-xs text-slate-500">
              <span>{content.split(/\s+/).filter(Boolean).length} words</span>
              <span>Last saved: {activeDocument?.updatedAt.toLocaleTimeString()}</span>
            </div>
          </Card>
        </div>
      )}

      {/* Empty State */}
      {!activeDocument && !showTemplates && (
        <Card variant="bordered" className="text-center py-16">
          <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No document selected</h3>
          <p className="text-slate-400 mb-4">Create a new document to get started</p>
          <Button variant="primary" onClick={() => setShowTemplates(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Document
          </Button>
        </Card>
      )}
    </div>
  );
}

