'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code,
  Play,
  Copy,
  Check,
  RefreshCw,
  Settings,
  FileCode,
  Terminal,
  Zap,
  Loader2,
  ChevronDown,
  ChevronRight,
  Bug,
  Lightbulb,
  FileText,
  Wand2,
  Monitor,
  AlertCircle,
  X,
  Folder,
  File,
  Download,
  Share2,
  RotateCcw,
  Sparkles,
  Layout,
  Calculator,
  Clock,
  BookOpen,
  ShoppingCart,
  MessageSquare,
  Palette,
  Music,
  Image,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

// Trending app suggestions (like LlamaCoder)
const trendingSuggestions = [
  { id: 'quiz', name: 'Quiz App', icon: Lightbulb, prompt: 'Create an interactive quiz app with multiple choice questions, score tracking, and a results page with animations', color: 'from-amber-500 to-orange-500' },
  { id: 'landing', name: 'SaaS Landing Page', icon: Layout, prompt: 'Create a modern SaaS landing page with hero section, features grid, pricing table, testimonials, and a call-to-action footer', color: 'from-blue-500 to-cyan-500' },
  { id: 'pomodoro', name: 'Pomodoro Timer', icon: Clock, prompt: 'Create a Pomodoro timer app with work/break intervals, notifications, and session history tracking', color: 'from-red-500 to-pink-500' },
  { id: 'blog', name: 'Blog Reader', icon: BookOpen, prompt: 'Create a minimalist blog reader with clean typography, article cards, and smooth transitions', color: 'from-emerald-500 to-teal-500' },
  { id: 'flashcard', name: 'Flashcard App', icon: FileText, prompt: 'Create a flashcard study app with card flipping animation, progress tracking, and spaced repetition', color: 'from-violet-500 to-purple-500' },
  { id: 'calculator', name: 'Calculator', icon: Calculator, prompt: 'Create a beautiful scientific calculator with history, dark mode, and keyboard support', color: 'from-slate-500 to-zinc-600' },
  { id: 'todo', name: 'Todo List', icon: Check, prompt: 'Create a todo list app with categories, due dates, priority levels, and local storage persistence', color: 'from-green-500 to-emerald-500' },
  { id: 'weather', name: 'Weather Dashboard', icon: Monitor, prompt: 'Create a weather dashboard with current conditions, 7-day forecast, and animated weather icons', color: 'from-sky-500 to-blue-500' },
  { id: 'chat', name: 'Chat Interface', icon: MessageSquare, prompt: 'Create a real-time chat interface with message bubbles, typing indicators, and emoji support', color: 'from-indigo-500 to-violet-500' },
  { id: 'ecommerce', name: 'Product Card', icon: ShoppingCart, prompt: 'Create a beautiful e-commerce product card with image gallery, reviews, and add to cart functionality', color: 'from-pink-500 to-rose-500' },
  { id: 'palette', name: 'Color Palette Generator', icon: Palette, prompt: 'Create a color palette generator with random palettes, copy hex codes, and save favorites', color: 'from-fuchsia-500 to-pink-500' },
  { id: 'music', name: 'Music Player', icon: Music, prompt: 'Create a music player UI with album art, progress bar, playback controls, and playlist', color: 'from-orange-500 to-amber-500' },
];

const languages = [
  { id: 'html', name: 'HTML', extension: '.html', category: 'frontend' },
  { id: 'css', name: 'CSS', extension: '.css', category: 'frontend' },
  { id: 'javascript', name: 'JavaScript', extension: '.js', category: 'frontend' },
  { id: 'typescript', name: 'TypeScript', extension: '.ts', category: 'frontend' },
  { id: 'react', name: 'React', extension: '.tsx', category: 'frontend' },
  { id: 'python', name: 'Python', extension: '.py', category: 'backend' },
  { id: 'nodejs', name: 'Node.js', extension: '.js', category: 'backend' },
];

const aiActions = [
  { id: 'generate', name: 'Generate Code', icon: Wand2, description: 'Create code from description' },
  { id: 'explain', name: 'Explain Code', icon: Lightbulb, description: 'Understand what code does' },
  { id: 'debug', name: 'Debug Code', icon: Bug, description: 'Find and fix issues' },
  { id: 'optimize', name: 'Optimize', icon: Zap, description: 'Improve performance' },
  { id: 'convert', name: 'Convert', icon: RefreshCw, description: 'Convert to another language' },
  { id: 'document', name: 'Document', icon: FileText, description: 'Add documentation' },
];

interface GeneratedFile {
  name: string;
  path: string;
  content: string;
  language: string;
}

interface AppVersion {
  id: number;
  timestamp: Date;
  files: GeneratedFile[];
  prompt: string;
}

export default function CodeAssistantPage() {
  const { user, updateCredits } = useAuthStore();
  
  // View state: 'landing' | 'generating' | 'editor'
  const [viewState, setViewState] = useState<'landing' | 'generating' | 'editor'>('landing');
  
  // Core state
  const [prompt, setPrompt] = useState('');
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<GeneratedFile | null>(null);
  const [versions, setVersions] = useState<AppVersion[]>([]);
  const [currentVersion, setCurrentVersion] = useState(1);
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  
  // Preview state
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('code');
  const previewRef = useRef<HTMLIFrameElement>(null);
  
  // Ollama state
  const [ollamaModel, setOllamaModel] = useState('codellama:7b');
  const [ollamaAvailable, setOllamaAvailable] = useState(false);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  
  // Chat state for iterations
  const [chatInput, setChatInput] = useState('');
  const [isChatProcessing, setIsChatProcessing] = useState(false);
  
  // Selected language for generation
  const [selectedLanguage, setSelectedLanguage] = useState('html');

  useEffect(() => {
    const checkOllama = async () => {
      try {
        const response = await fetch('/api/ollama/models');
        if (response.ok) {
          const data = await response.json();
          const models = data.models?.map((m: any) => m.name) || [];
          setAvailableModels(models);
          setOllamaAvailable(models.length > 0);
          if (models.length > 0) {
            const codingModels = ['codellama', 'deepseek-coder', 'qwen2.5-coder', 'qwen3-coder'];
            const preferred = models.find((m: string) => 
              codingModels.some(cm => m.toLowerCase().includes(cm))
            ) || models.find((m: string) => 
              m.includes('llama3.2') || m.includes('llama3')
            ) || models[0];
            setOllamaModel(preferred);
          }
        }
      } catch (error) {
        setOllamaAvailable(false);
      }
    };
    checkOllama();
  }, []);

  // Update preview when viewing HTML files
  useEffect(() => {
    if (viewMode === 'preview' && selectedFile && previewRef.current) {
      const htmlFile = generatedFiles.find(f => f.name.endsWith('.html'));
      if (htmlFile) {
        previewRef.current.srcdoc = htmlFile.content;
      }
    }
  }, [viewMode, selectedFile, generatedFiles]);

  const handleSuggestionClick = (suggestion: typeof trendingSuggestions[0]) => {
    setPrompt(suggestion.prompt);
    handleGenerate(suggestion.prompt);
  };

  const handleGenerate = async (customPrompt?: string) => {
    const promptToUse = customPrompt || prompt;
    if (!promptToUse.trim()) return;

    setIsProcessing(true);
    setViewState('generating');
    setProcessingMessage('Coming up with project plan...');

    try {
      // Build the generation prompt
      const systemPrompt = `You are an expert UI/UX designer and web developer creating stunning, production-quality web applications.

DESIGN PRINCIPLES - CRITICAL:
1. Use a DARK THEME with rich gradients (slate-900 to slate-950 backgrounds)
2. Apply glassmorphism effects: backdrop-blur, semi-transparent backgrounds (rgba with 0.1-0.2 alpha)
3. Use vibrant accent colors with gradients (emerald, violet, cyan, rose)
4. Add smooth transitions and hover effects on ALL interactive elements
5. Include subtle shadows, rounded corners (border-radius: 12-20px), and depth
6. Use modern fonts: system-ui or Inter-like clean sans-serif
7. Ensure proper spacing: generous padding (20-40px), consistent gaps
8. Add micro-interactions: scale on hover, color transitions, opacity changes

CSS REQUIREMENTS:
- Reset: * { margin: 0; padding: 0; box-sizing: border-box; }
- Body: Dark gradient background, min-height: 100vh, antialiased text
- Cards/Containers: Glass effect with border, subtle shadow, rounded corners
- Buttons: Gradient backgrounds, hover transforms, cursor pointer
- Inputs: Dark backgrounds, subtle borders, focus states with accent colors
- Typography: Clear hierarchy, proper line-height, color contrast

FUNCTIONALITY:
- Make it FULLY interactive and working
- Use vanilla JavaScript with modern ES6+ syntax
- Store data in localStorage when appropriate
- Add loading states and feedback

OUTPUT FORMAT - Generate a SINGLE complete HTML file:
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>App Title</title>
  <style>
    /* Modern CSS with dark theme, gradients, glassmorphism */
  </style>
</head>
<body>
  <!-- Semantic HTML with proper structure -->
  <script>
    // Interactive JavaScript
  </script>
</body>
</html>
\`\`\`

Generate ONLY the code. No explanations.`;

      setProcessingMessage('Generating your application...');

      const response = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: promptToUse }
          ],
          stream: false,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate');

      const data = await response.json();
      const result = data.message?.content || '';

      // Extract code from response
      const codeMatch = result.match(/```html\n([\s\S]*?)```/);
      const generatedCode = codeMatch ? codeMatch[1].trim() : result;

      // Create file structure
      const files: GeneratedFile[] = [
        {
          name: 'index.html',
          path: 'src/index.html',
          content: generatedCode,
          language: 'html',
        }
      ];

      // If it's a React app, parse differently
      if (selectedLanguage === 'react') {
        // Parse React components if present
        const componentMatches = result.matchAll(/```(?:tsx|jsx)\n([\s\S]*?)```/g);
        for (const match of componentMatches) {
          files.push({
            name: 'App.tsx',
            path: 'src/App.tsx',
            content: match[1].trim(),
            language: 'typescript',
          });
        }
      }

      setGeneratedFiles(files);
      setSelectedFile(files[0]);
      
      // Add to versions
      const newVersion: AppVersion = {
        id: versions.length + 1,
        timestamp: new Date(),
        files,
        prompt: promptToUse,
      };
      setVersions([...versions, newVersion]);
      setCurrentVersion(newVersion.id);

      setViewState('editor');
      updateCredits(-2);
    } catch (error: any) {
      console.error('Generation error:', error);
      // Fallback to mock response for demo
      const mockHtml = generateMockApp(promptToUse);
      const files: GeneratedFile[] = [{
        name: 'index.html',
        path: 'src/index.html',
        content: mockHtml,
        language: 'html',
      }];
      setGeneratedFiles(files);
      setSelectedFile(files[0]);
      setViewState('editor');
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  const handleChatModification = async () => {
    if (!chatInput.trim() || isChatProcessing) return;

    setIsChatProcessing(true);
    const modification = chatInput;
    setChatInput('');

    try {
      const currentCode = selectedFile?.content || '';
      
      const response = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          messages: [
            { 
              role: 'system', 
              content: `You are modifying an existing web application. Return ONLY the complete updated code.

Current code:
\`\`\`html
${currentCode}
\`\`\`

Apply the requested changes and return the COMPLETE updated code in a single html code block.`
            },
            { role: 'user', content: modification }
          ],
          stream: false,
        }),
      });

      if (!response.ok) throw new Error('Failed to modify');

      const data = await response.json();
      const result = data.message?.content || '';
      
      const codeMatch = result.match(/```html\n([\s\S]*?)```/);
      const updatedCode = codeMatch ? codeMatch[1].trim() : result;

      // Update files
      const updatedFiles = generatedFiles.map(f => 
        f.name === selectedFile?.name ? { ...f, content: updatedCode } : f
      );
      setGeneratedFiles(updatedFiles);
      setSelectedFile({ ...selectedFile!, content: updatedCode });

      // Add new version
      const newVersion: AppVersion = {
        id: versions.length + 1,
        timestamp: new Date(),
        files: updatedFiles,
        prompt: modification,
      };
      setVersions([...versions, newVersion]);
      setCurrentVersion(newVersion.id);

      updateCredits(-1);
    } catch (error) {
      console.error('Modification error:', error);
    } finally {
      setIsChatProcessing(false);
    }
  };

  const handleCopyCode = async () => {
    if (selectedFile) {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!selectedFile) return;
    const blob = new Blob([selectedFile.content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setViewState('landing');
    setPrompt('');
    setGeneratedFiles([]);
    setSelectedFile(null);
    setVersions([]);
    setCurrentVersion(1);
    setViewMode('code');
  };

  // Landing View - Show suggestions
  if (viewState === 'landing') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Code className="w-7 h-7 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            Turn your <span className="text-emerald-400">idea</span>
          </h1>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            into an <span className="text-emerald-400">app</span>
          </h1>
          <p className="text-slate-400 text-lg">
            Powered by <span className="text-white font-medium">Primus AI</span>
            {ollamaAvailable && <span className="text-emerald-400"> - {ollamaModel}</span>}
          </p>
        </motion.div>

        {/* Input */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full max-w-2xl mb-8"
        >
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the app you want to build..."
              rows={3}
              className="w-full px-5 py-4 rounded-2xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 resize-none text-lg"
            />
            <div className="absolute bottom-3 right-3">
              <Button
                variant="primary"
                onClick={() => handleGenerate()}
                disabled={!prompt.trim() || isProcessing}
                className="bg-emerald-600 hover:bg-emerald-500 px-6"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Generate
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Trending Suggestions */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-4xl"
        >
          <div className="flex flex-wrap justify-center gap-3">
            {trendingSuggestions.slice(0, 6).map((suggestion, index) => (
              <motion.button
                key={suggestion.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                onClick={() => handleSuggestionClick(suggestion)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-800/60 border border-slate-700 hover:border-slate-600 hover:bg-slate-800 transition-all text-sm text-slate-300 hover:text-white"
              >
                <suggestion.icon className="w-4 h-4" />
                {suggestion.name}
              </motion.button>
            ))}
          </div>
          
          {/* More suggestions */}
          <div className="flex flex-wrap justify-center gap-3 mt-3">
            {trendingSuggestions.slice(6).map((suggestion, index) => (
              <motion.button
                key={suggestion.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                onClick={() => handleSuggestionClick(suggestion)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-800/60 border border-slate-700 hover:border-slate-600 hover:bg-slate-800 transition-all text-sm text-slate-300 hover:text-white"
              >
                <suggestion.icon className="w-4 h-4" />
                {suggestion.name}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Provider Placeholder */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 flex items-center gap-4 text-xs text-slate-500"
        >
          <span>AI Providers:</span>
          <Badge variant={ollamaAvailable ? 'success' : 'default'} size="sm">
            Ollama {ollamaAvailable ? '(Active)' : '(Offline)'}
          </Badge>
          <Badge variant="default" size="sm">OpenAI (Coming Soon)</Badge>
          <Badge variant="default" size="sm">Anthropic (Coming Soon)</Badge>
        </motion.div>
      </div>
    );
  }

  // Generating View - Loading state
  if (viewState === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
          </div>
          <p className="text-xl text-white font-medium mb-2">{processingMessage}</p>
          <p className="text-slate-400">This may take a few seconds...</p>
        </motion.div>
      </div>
    );
  }

  // Editor View - Main workspace
  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="New Project"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="h-6 w-px bg-slate-700" />
          <h2 className="text-lg font-medium text-white truncate max-w-md">
            {prompt.slice(0, 50)}{prompt.length > 50 ? '...' : ''}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Version indicator */}
          {versions.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700">
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-white">V{currentVersion}</span>
              <span className="text-xs text-slate-500">{versions.length} edits</span>
            </div>
          )}
          
          {/* View Toggle */}
          <div className="flex rounded-lg bg-slate-800/50 border border-slate-700 p-1">
            <button
              onClick={() => setViewMode('code')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'code' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Code
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'preview' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Preview
            </button>
          </div>

          {/* Actions */}
          <button
            onClick={handleCopyCode}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Copy Code"
          >
            {copiedCode ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
          </button>
          <button
            onClick={handleDownload}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Download"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        {/* File Tree */}
        <div className="col-span-2 bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
          <div className="p-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Folder className="w-4 h-4" />
              <span>Files</span>
              <span className="ml-auto text-xs bg-slate-800 px-1.5 py-0.5 rounded">{generatedFiles.length}</span>
            </div>
          </div>
          <div className="p-2">
            {generatedFiles.map((file) => (
              <button
                key={file.path}
                onClick={() => setSelectedFile(file)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                  selectedFile?.path === file.path
                    ? 'bg-emerald-600/20 text-emerald-400'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <FileCode className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Code Editor / Preview */}
        <div className="col-span-10 bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden flex flex-col">
          {/* File Tab */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/80">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-white">{selectedFile?.name || 'No file selected'}</span>
              <Badge variant="default" size="sm">{selectedFile?.language}</Badge>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {viewMode === 'code' ? (
              <pre className="h-full p-4 overflow-auto text-sm text-slate-300 font-mono">
                <code>{selectedFile?.content || '// No code generated yet'}</code>
              </pre>
            ) : (
              <iframe
                ref={previewRef}
                className="w-full h-full border-0 bg-white"
                sandbox="allow-scripts allow-same-origin"
                title="Preview"
                srcDoc={selectedFile?.content || ''}
              />
            )}
          </div>
        </div>
      </div>

      {/* Chat Input for Modifications */}
      <div className="mt-4 flex gap-3">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleChatModification()}
          placeholder="Ask a follow up..."
          className="flex-1 px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          disabled={isChatProcessing}
        />
        <Button
          variant="primary"
          onClick={handleChatModification}
          disabled={!chatInput.trim() || isChatProcessing}
          isLoading={isChatProcessing}
          className="bg-emerald-600 hover:bg-emerald-500 px-6"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Modify
        </Button>
      </div>
    </div>
  );
}

// Generate a mock app for demo/fallback with beautiful modern design
function generateMockApp(prompt: string): string {
  const lowerPrompt = prompt.toLowerCase();
  
  // Todo App - Premium Dark Design
  if (lowerPrompt.includes('todo')) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TaskFlow - Modern Todo App</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Inter', system-ui, sans-serif; 
      background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%);
      min-height: 100vh; 
      padding: 40px 20px;
      -webkit-font-smoothing: antialiased;
    }
    .app { max-width: 600px; margin: 0 auto; }
    .header { text-align: center; margin-bottom: 40px; }
    .header h1 { 
      font-size: 2.5rem; 
      font-weight: 700;
      background: linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #8b5cf6 100%);
      -webkit-background-clip: text; 
      -webkit-text-fill-color: transparent;
      margin-bottom: 8px;
    }
    .header p { color: #64748b; font-size: 1rem; }
    .stats { display: flex; gap: 16px; justify-content: center; margin-top: 20px; }
    .stat { 
      background: rgba(255,255,255,0.03); 
      border: 1px solid rgba(255,255,255,0.06);
      padding: 12px 24px; 
      border-radius: 12px;
      text-align: center;
    }
    .stat-value { font-size: 1.5rem; font-weight: 700; color: #10b981; }
    .stat-label { font-size: 0.75rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
    .input-card {
      background: rgba(255,255,255,0.03);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px;
      padding: 24px;
      margin-bottom: 24px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    }
    .input-group { display: flex; gap: 12px; }
    .input-group input { 
      flex: 1; 
      padding: 16px 20px; 
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 14px; 
      background: rgba(0,0,0,0.3);
      color: #fff; 
      font-size: 15px;
      font-family: inherit;
      transition: all 0.3s ease;
    }
    .input-group input:focus { 
      outline: none; 
      border-color: #10b981;
      box-shadow: 0 0 0 3px rgba(16,185,129,0.15);
    }
    .input-group input::placeholder { color: #475569; }
    .add-btn { 
      padding: 16px 28px; 
      border: none; 
      border-radius: 14px; 
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: #fff; 
      font-weight: 600;
      font-size: 15px;
      cursor: pointer; 
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(16,185,129,0.3);
    }
    .add-btn:hover { 
      transform: translateY(-2px); 
      box-shadow: 0 6px 20px rgba(16,185,129,0.4);
    }
    .todo-list { list-style: none; }
    .todo-item { 
      display: flex; 
      align-items: center; 
      gap: 16px; 
      padding: 20px;
      background: rgba(255,255,255,0.02);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.05);
      border-radius: 16px; 
      margin-bottom: 12px;
      transition: all 0.3s ease;
    }
    .todo-item:hover { 
      background: rgba(255,255,255,0.04);
      border-color: rgba(255,255,255,0.1);
      transform: translateX(4px);
    }
    .todo-item.completed { opacity: 0.5; }
    .todo-item.completed .todo-text { text-decoration: line-through; }
    .checkbox { 
      width: 24px; height: 24px; 
      border: 2px solid #475569; 
      border-radius: 8px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.2s ease;
      flex-shrink: 0;
    }
    .checkbox:hover { border-color: #10b981; }
    .checkbox.checked { 
      background: linear-gradient(135deg, #10b981, #059669);
      border-color: #10b981;
    }
    .checkbox.checked::after { content: "\\2713"; color: #fff; font-size: 14px; font-weight: 700; }
    .todo-text { flex: 1; color: #e2e8f0; font-size: 15px; }
    .priority { 
      padding: 4px 10px; 
      border-radius: 6px; 
      font-size: 11px; 
      font-weight: 600;
      text-transform: uppercase;
    }
    .priority.high { background: rgba(239,68,68,0.15); color: #f87171; }
    .priority.medium { background: rgba(251,191,36,0.15); color: #fbbf24; }
    .priority.low { background: rgba(34,197,94,0.15); color: #22c55e; }
    .delete-btn { 
      padding: 8px 12px; 
      border: none; 
      border-radius: 8px;
      background: rgba(239,68,68,0.1);
      color: #f87171;
      cursor: pointer;
      opacity: 0;
      transition: all 0.2s ease;
    }
    .todo-item:hover .delete-btn { opacity: 1; }
    .delete-btn:hover { background: rgba(239,68,68,0.2); }
    .empty-state { text-align: center; padding: 60px 20px; color: #475569; }
    .empty-state svg { width: 64px; height: 64px; margin-bottom: 16px; opacity: 0.3; }
  </style>
</head>
<body>
  <div class="app">
    <div class="header">
      <h1>TaskFlow</h1>
      <p>Stay organized, stay productive</p>
      <div class="stats">
        <div class="stat"><div class="stat-value" id="totalCount">0</div><div class="stat-label">Total</div></div>
        <div class="stat"><div class="stat-value" id="completedCount">0</div><div class="stat-label">Done</div></div>
        <div class="stat"><div class="stat-value" id="pendingCount">0</div><div class="stat-label">Pending</div></div>
      </div>
    </div>
    <div class="input-card">
      <div class="input-group">
        <input type="text" id="todoInput" placeholder="What needs to be done?">
        <button class="add-btn" onclick="addTodo()">Add Task</button>
      </div>
    </div>
    <ul class="todo-list" id="todoList"></ul>
  </div>
  <script>
    let todos = JSON.parse(localStorage.getItem('taskflow-todos') || '[]');
    const priorities = ['low', 'medium', 'high'];
    
    function render() {
      const list = document.getElementById('todoList');
      document.getElementById('totalCount').textContent = todos.length;
      document.getElementById('completedCount').textContent = todos.filter(t => t.completed).length;
      document.getElementById('pendingCount').textContent = todos.filter(t => !t.completed).length;
      
      if (todos.length === 0) {
        list.innerHTML = '<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg><p>No tasks yet. Add one above!</p></div>';
        return;
      }
      
      list.innerHTML = todos.map((todo, i) => \`
        <li class="todo-item \${todo.completed ? 'completed' : ''}" style="animation: slideIn 0.3s ease \${i * 0.05}s both">
          <div class="checkbox \${todo.completed ? 'checked' : ''}" onclick="toggle(\${i})"></div>
          <span class="todo-text">\${todo.text}</span>
          <span class="priority \${todo.priority}">\${todo.priority}</span>
          <button class="delete-btn" onclick="remove(\${i})">Delete</button>
        </li>
      \`).join('');
    }
    
    function addTodo() {
      const input = document.getElementById('todoInput');
      if (input.value.trim()) {
        todos.unshift({ 
          text: input.value, 
          completed: false, 
          priority: priorities[Math.floor(Math.random() * 3)],
          created: Date.now()
        });
        input.value = '';
        save();
      }
    }
    
    function toggle(i) { todos[i].completed = !todos[i].completed; save(); }
    function remove(i) { todos.splice(i, 1); save(); }
    function save() { localStorage.setItem('taskflow-todos', JSON.stringify(todos)); render(); }
    
    render();
    document.getElementById('todoInput').addEventListener('keypress', e => e.key === 'Enter' && addTodo());
  </script>
  <style>
    @keyframes slideIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
  </style>
</body>
</html>`;
  }

  // Quiz App
  if (lowerPrompt.includes('quiz')) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QuizMaster - Interactive Quiz</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Inter', system-ui, sans-serif; 
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%);
      min-height: 100vh; 
      display: flex; align-items: center; justify-content: center;
      padding: 20px;
    }
    .quiz-app { width: 100%; max-width: 600px; }
    .quiz-card {
      background: rgba(255,255,255,0.05);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 24px;
      padding: 40px;
      box-shadow: 0 25px 50px rgba(0,0,0,0.3);
    }
    .progress-bar { height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; margin-bottom: 30px; overflow: hidden; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, #8b5cf6, #a855f7); border-radius: 3px; transition: width 0.5s ease; }
    .question-count { color: #a78bfa; font-size: 14px; font-weight: 600; margin-bottom: 12px; }
    .question { color: #fff; font-size: 1.5rem; font-weight: 600; margin-bottom: 30px; line-height: 1.4; }
    .options { display: flex; flex-direction: column; gap: 12px; }
    .option {
      padding: 18px 24px;
      background: rgba(255,255,255,0.03);
      border: 2px solid rgba(255,255,255,0.1);
      border-radius: 14px;
      color: #e2e8f0;
      font-size: 15px;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .option:hover { background: rgba(139,92,246,0.1); border-color: #8b5cf6; transform: translateX(8px); }
    .option.selected { background: rgba(139,92,246,0.2); border-color: #8b5cf6; }
    .option.correct { background: rgba(34,197,94,0.2); border-color: #22c55e; }
    .option.wrong { background: rgba(239,68,68,0.2); border-color: #ef4444; }
    .next-btn {
      width: 100%; padding: 18px; margin-top: 24px;
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      border: none; border-radius: 14px;
      color: #fff; font-size: 16px; font-weight: 600;
      cursor: pointer; transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(139,92,246,0.4);
    }
    .next-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(139,92,246,0.5); }
    .next-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
    .result { text-align: center; }
    .result h2 { font-size: 2rem; color: #fff; margin-bottom: 16px; }
    .score { font-size: 4rem; font-weight: 700; background: linear-gradient(135deg, #8b5cf6, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .score-label { color: #94a3b8; margin-bottom: 30px; }
    .restart-btn { background: linear-gradient(135deg, #ec4899, #f43f5e); }
  </style>
</head>
<body>
  <div class="quiz-app">
    <div class="quiz-card" id="quizCard"></div>
  </div>
  <script>
    const questions = [
      { q: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlink Text Mode Language"], answer: 0 },
      { q: "Which company developed JavaScript?", options: ["Microsoft", "Netscape", "Google", "Apple"], answer: 1 },
      { q: "What does CSS stand for?", options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style System", "Colorful Style Sheets"], answer: 1 },
      { q: "Which is NOT a JavaScript framework?", options: ["React", "Angular", "Django", "Vue"], answer: 2 },
      { q: "What year was Python first released?", options: ["1989", "1991", "1995", "2000"], answer: 1 }
    ];
    
    let current = 0, score = 0, selected = null, answered = false;
    
    function render() {
      const card = document.getElementById('quizCard');
      if (current >= questions.length) {
        const percentage = Math.round((score / questions.length) * 100);
        card.innerHTML = \`
          <div class="result">
            <h2>Quiz Complete!</h2>
            <div class="score">\${percentage}%</div>
            <p class="score-label">\${score} of \${questions.length} correct</p>
            <button class="next-btn restart-btn" onclick="restart()">Try Again</button>
          </div>
        \`;
        return;
      }
      
      const q = questions[current];
      card.innerHTML = \`
        <div class="progress-bar"><div class="progress-fill" style="width: \${((current + 1) / questions.length) * 100}%"></div></div>
        <div class="question-count">Question \${current + 1} of \${questions.length}</div>
        <div class="question">\${q.q}</div>
        <div class="options">
          \${q.options.map((opt, i) => \`<div class="option" onclick="select(\${i})">\${opt}</div>\`).join('')}
        </div>
        <button class="next-btn" onclick="next()" disabled>Next Question</button>
      \`;
    }
    
    function select(i) {
      if (answered) return;
      answered = true;
      selected = i;
      const options = document.querySelectorAll('.option');
      const correct = questions[current].answer;
      options[correct].classList.add('correct');
      if (i !== correct) options[i].classList.add('wrong');
      else score++;
      document.querySelector('.next-btn').disabled = false;
    }
    
    function next() { current++; selected = null; answered = false; render(); }
    function restart() { current = 0; score = 0; selected = null; answered = false; render(); }
    
    render();
  </script>
</body>
</html>`;
  }

  // Calculator
  if (lowerPrompt.includes('calculator')) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Calc Pro - Modern Calculator</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Inter', system-ui, sans-serif; 
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      min-height: 100vh; 
      display: flex; align-items: center; justify-content: center;
    }
    .calculator {
      background: linear-gradient(145deg, #1e293b, #0f172a);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 32px;
      padding: 24px;
      box-shadow: 0 25px 50px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.05);
    }
    .display {
      background: #0f172a;
      border-radius: 20px;
      padding: 24px;
      margin-bottom: 20px;
      text-align: right;
      min-height: 120px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }
    .expression { color: #64748b; font-size: 16px; margin-bottom: 8px; min-height: 24px; }
    .result { color: #fff; font-size: 48px; font-weight: 600; }
    .buttons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
    .btn {
      padding: 22px;
      border: none;
      border-radius: 16px;
      font-size: 20px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .btn-num {
      background: rgba(255,255,255,0.05);
      color: #fff;
    }
    .btn-num:hover { background: rgba(255,255,255,0.1); }
    .btn-op {
      background: rgba(251,191,36,0.15);
      color: #fbbf24;
    }
    .btn-op:hover { background: rgba(251,191,36,0.25); }
    .btn-func {
      background: rgba(100,116,139,0.2);
      color: #94a3b8;
    }
    .btn-func:hover { background: rgba(100,116,139,0.3); }
    .btn-equals {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #fff;
    }
    .btn-equals:hover { transform: scale(1.02); box-shadow: 0 4px 15px rgba(245,158,11,0.4); }
    .btn:active { transform: scale(0.95); }
  </style>
</head>
<body>
  <div class="calculator">
    <div class="display">
      <div class="expression" id="expr"></div>
      <div class="result" id="result">0</div>
    </div>
    <div class="buttons">
      <button class="btn btn-func" onclick="clear_()">AC</button>
      <button class="btn btn-func" onclick="toggle()">+/-</button>
      <button class="btn btn-func" onclick="percent()">%</button>
      <button class="btn btn-op" onclick="op('/')">+</button>
      <button class="btn btn-num" onclick="num('7')">7</button>
      <button class="btn btn-num" onclick="num('8')">8</button>
      <button class="btn btn-num" onclick="num('9')">9</button>
      <button class="btn btn-op" onclick="op('*')">x</button>
      <button class="btn btn-num" onclick="num('4')">4</button>
      <button class="btn btn-num" onclick="num('5')">5</button>
      <button class="btn btn-num" onclick="num('6')">6</button>
      <button class="btn btn-op" onclick="op('-')">-</button>
      <button class="btn btn-num" onclick="num('1')">1</button>
      <button class="btn btn-num" onclick="num('2')">2</button>
      <button class="btn btn-num" onclick="num('3')">3</button>
      <button class="btn btn-op" onclick="op('+')">+</button>
      <button class="btn btn-num" style="grid-column: span 2" onclick="num('0')">0</button>
      <button class="btn btn-num" onclick="num('.')">.</button>
      <button class="btn btn-equals" onclick="calc()">=</button>
    </div>
  </div>
  <script>
    let display = '0', expr = '', newNum = true;
    
    function update() {
      document.getElementById('result').textContent = display;
      document.getElementById('expr').textContent = expr;
    }
    
    function num(n) {
      if (newNum) { display = n === '.' ? '0.' : n; newNum = false; }
      else if (n === '.' && display.includes('.')) return;
      else display += n;
      update();
    }
    
    function op(o) {
      expr = display + ' ' + o + ' ';
      newNum = true;
      update();
    }
    
    function calc() {
      try {
        const result = eval(expr + display);
        expr = expr + display + ' =';
        display = String(parseFloat(result.toFixed(10)));
        newNum = true;
        update();
      } catch(e) { display = 'Error'; update(); }
    }
    
    function clear_() { display = '0'; expr = ''; newNum = true; update(); }
    function toggle() { display = String(-parseFloat(display)); update(); }
    function percent() { display = String(parseFloat(display) / 100); update(); }
    
    update();
  </script>
</body>
</html>`;
  }

  // Pomodoro Timer
  if (lowerPrompt.includes('pomodoro') || lowerPrompt.includes('timer')) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FocusFlow - Pomodoro Timer</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Inter', system-ui, sans-serif; 
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      min-height: 100vh; 
      display: flex; align-items: center; justify-content: center;
    }
    .timer-app { text-align: center; padding: 40px; }
    h1 { 
      font-size: 2rem; 
      background: linear-gradient(135deg, #f43f5e, #ec4899);
      -webkit-background-clip: text; 
      -webkit-text-fill-color: transparent;
      margin-bottom: 40px;
    }
    .modes { display: flex; gap: 12px; justify-content: center; margin-bottom: 40px; }
    .mode-btn {
      padding: 12px 24px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 12px;
      color: #94a3b8;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .mode-btn.active { background: rgba(244,63,94,0.2); border-color: #f43f5e; color: #f43f5e; }
    .mode-btn:hover { border-color: #f43f5e; }
    .timer-circle {
      width: 300px; height: 300px;
      border-radius: 50%;
      background: conic-gradient(#f43f5e var(--progress), rgba(255,255,255,0.1) 0);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 40px;
      position: relative;
    }
    .timer-inner {
      width: 260px; height: 260px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1e1b4b, #0f172a);
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
    }
    .time { font-size: 4rem; font-weight: 700; color: #fff; }
    .label { color: #64748b; font-size: 14px; margin-top: 8px; }
    .controls { display: flex; gap: 16px; justify-content: center; }
    .ctrl-btn {
      padding: 16px 40px;
      border: none;
      border-radius: 14px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .start-btn { background: linear-gradient(135deg, #f43f5e, #ec4899); color: #fff; box-shadow: 0 4px 20px rgba(244,63,94,0.4); }
    .start-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 25px rgba(244,63,94,0.5); }
    .reset-btn { background: rgba(255,255,255,0.05); color: #94a3b8; border: 1px solid rgba(255,255,255,0.1); }
    .reset-btn:hover { background: rgba(255,255,255,0.1); }
    .sessions { margin-top: 40px; color: #64748b; }
    .sessions span { color: #f43f5e; font-weight: 600; }
  </style>
</head>
<body>
  <div class="timer-app">
    <h1>FocusFlow</h1>
    <div class="modes">
      <button class="mode-btn active" onclick="setMode(25)">Focus</button>
      <button class="mode-btn" onclick="setMode(5)">Short Break</button>
      <button class="mode-btn" onclick="setMode(15)">Long Break</button>
    </div>
    <div class="timer-circle" id="circle" style="--progress: 0%">
      <div class="timer-inner">
        <div class="time" id="time">25:00</div>
        <div class="label" id="label">Focus Time</div>
      </div>
    </div>
    <div class="controls">
      <button class="ctrl-btn start-btn" id="startBtn" onclick="toggleTimer()">Start</button>
      <button class="ctrl-btn reset-btn" onclick="resetTimer()">Reset</button>
    </div>
    <div class="sessions">Sessions completed: <span id="sessions">0</span></div>
  </div>
  <script>
    let duration = 25 * 60, remaining = duration, running = false, interval = null, sessions = 0;
    
    function update() {
      const m = Math.floor(remaining / 60);
      const s = remaining % 60;
      document.getElementById('time').textContent = \`\${m.toString().padStart(2, '0')}:\${s.toString().padStart(2, '0')}\`;
      const progress = ((duration - remaining) / duration) * 100;
      document.getElementById('circle').style.setProperty('--progress', progress + '%');
    }
    
    function toggleTimer() {
      if (running) {
        clearInterval(interval);
        document.getElementById('startBtn').textContent = 'Resume';
      } else {
        interval = setInterval(() => {
          if (remaining > 0) { remaining--; update(); }
          else { clearInterval(interval); running = false; sessions++; document.getElementById('sessions').textContent = sessions; }
        }, 1000);
        document.getElementById('startBtn').textContent = 'Pause';
      }
      running = !running;
    }
    
    function resetTimer() {
      clearInterval(interval);
      remaining = duration;
      running = false;
      document.getElementById('startBtn').textContent = 'Start';
      update();
    }
    
    function setMode(mins) {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      event.target.classList.add('active');
      duration = mins * 60;
      resetTimer();
      document.getElementById('label').textContent = mins === 25 ? 'Focus Time' : mins === 5 ? 'Short Break' : 'Long Break';
    }
    
    update();
  </script>
</body>
</html>`;
  }

  // Default - Beautiful Landing Page
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your App - Generated by Primus AI</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Inter', system-ui, sans-serif; 
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
      min-height: 100vh;
      overflow-x: hidden;
    }
    .hero { 
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      position: relative;
    }
    .hero::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 600px;
      height: 600px;
      background: radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%);
      pointer-events: none;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: rgba(139,92,246,0.1);
      border: 1px solid rgba(139,92,246,0.3);
      border-radius: 100px;
      color: #a78bfa;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 24px;
    }
    h1 {
      font-size: clamp(2.5rem, 8vw, 5rem);
      font-weight: 800;
      text-align: center;
      line-height: 1.1;
      margin-bottom: 24px;
      color: #fff;
    }
    h1 span {
      background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #f43f5e 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .subtitle {
      font-size: 1.25rem;
      color: #64748b;
      text-align: center;
      max-width: 600px;
      line-height: 1.6;
      margin-bottom: 40px;
    }
    .cta-group { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
    .btn {
      padding: 16px 32px;
      border: none;
      border-radius: 14px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      text-decoration: none;
    }
    .btn-primary {
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      color: #fff;
      box-shadow: 0 4px 20px rgba(139,92,246,0.4);
    }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 30px rgba(139,92,246,0.5); }
    .btn-secondary {
      background: rgba(255,255,255,0.05);
      color: #fff;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .btn-secondary:hover { background: rgba(255,255,255,0.1); }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      max-width: 1000px;
      margin-top: 80px;
      padding: 0 20px;
    }
    .feature {
      background: rgba(255,255,255,0.02);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.05);
      border-radius: 20px;
      padding: 32px;
      transition: all 0.3s ease;
    }
    .feature:hover { background: rgba(255,255,255,0.04); border-color: rgba(139,92,246,0.3); transform: translateY(-4px); }
    .feature-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.2));
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
      font-size: 24px;
    }
    .feature h3 { color: #fff; font-size: 1.25rem; margin-bottom: 12px; }
    .feature p { color: #64748b; font-size: 14px; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="hero">
    <div class="badge">
      <span>*</span>
      Built with Primus AI
    </div>
    <h1>Build <span>Amazing</span><br>Experiences</h1>
    <p class="subtitle">Create stunning applications with the power of AI. Fast, modern, and designed for the future.</p>
    <div class="cta-group">
      <a href="#" class="btn btn-primary">Get Started</a>
      <a href="#" class="btn btn-secondary">Learn More</a>
    </div>
    <div class="features">
      <div class="feature">
        <div class="feature-icon">+</div>
        <h3>Lightning Fast</h3>
        <p>Optimized performance with instant load times and smooth interactions.</p>
      </div>
      <div class="feature">
        <div class="feature-icon">*</div>
        <h3>AI Powered</h3>
        <p>Intelligent features that learn and adapt to your needs.</p>
      </div>
      <div class="feature">
        <div class="feature-icon">-</div>
        <h3>Secure by Design</h3>
        <p>Enterprise-grade security built into every layer.</p>
      </div>
    </div>
  </div>
</body>
</html>`;
}
