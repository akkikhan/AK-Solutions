'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  History,
  Zap,
  User,
  Bot,
  Loader2,
  Plus,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useSession } from 'next-auth/react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

const suggestedPrompts = [
  "Explain quantum computing in simple terms",
  "Write a professional email to a client",
  "Generate a marketing tagline for a tech startup",
  "Create a Python function to sort a list",
  "Summarize the key points of machine learning",
];

export default function TextGeneratorPage() {
  const { data: session, update } = useSession();
  const user = session?.user;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState('llama3.2');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [ollamaAvailable, setOllamaAvailable] = useState<boolean>(false);
  const [ollamaError, setOllamaError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check Ollama availability and load models on mount
  useEffect(() => {
    const checkOllama = async () => {
      try {
        const response = await fetch('/api/ollama/models');
        if (response.ok) {
          const data = await response.json();
          const models = data.models?.map((m: { name: string }) => m.name) || [];
          setAvailableModels(models);
          setOllamaAvailable(models.length > 0);
          if (models.length > 0 && !models.includes(selectedModel)) {
            const preferred = models.find((m: string) => m.includes('llama3.2') || m.includes('llama3')) || models[0];
            setSelectedModel(preferred);
          }
        } else {
          setOllamaAvailable(false);
          setOllamaError('Ollama is not running. Please start Ollama on localhost:11434');
        }
      } catch {
        setOllamaAvailable(false);
        setOllamaError('Failed to connect to Ollama. Make sure Ollama is running.');
      }
    };
    checkOllama();
  }, [selectedModel]);

  // Load conversation history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch('/api/conversations');
        if (res.ok) {
          const data = await res.json();
          const mapped = data.conversations.map((c: { id: string; title: string; createdAt: string }) => ({
            id: c.id,
            title: c.title,
            messages: [],
            createdAt: new Date(c.createdAt)
          }));
          setConversations(mapped);
        }
      } catch (e) {
        console.error("Failed to load history", e);
      }
    };
    fetchHistory();
  }, []);

  const handleSelectConversation = async (convId: string) => {
    setActiveConversation(convId);
    setIsLoading(true);
    try {
      const res = await fetch(`/api/conversations/${convId}`);
      if (res.ok) {
        const data = await res.json();
        const mappedMessages = data.messages.map((m: { id: string; role: 'user' | 'assistant'; content: string; timestamp: string }) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: new Date(m.timestamp)
        }));
        setMessages(mappedMessages);
      }
    } catch (e) {
      console.error("Failed to load messages", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setActiveConversation(null);
    setInputValue('');
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = inputValue.trim();
    setInputValue('');
    setIsLoading(true);
    setOllamaError(null);

    try {
      const response = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            ...messages.map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: currentInput }
          ],
          conversationId: activeConversation,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response from Ollama');
      }

      const data = await response.json();
      const assistantContent = data.message?.content || 'No response generated';

      if (data.conversationId && !activeConversation) {
        setActiveConversation(data.conversationId);

        // Refresh history
        const res = await fetch('/api/conversations');
        if (res.ok) {
          const historyData = await res.json();
          const mapped = historyData.conversations.map((c: { id: string; title: string; createdAt: string }) => ({
            id: c.id,
            title: c.title,
            messages: [],
            createdAt: new Date(c.createdAt)
          }));
          setConversations(mapped);
        }
      }

      const assistantMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      await update(); // Refresh session to update credits
    } catch (error: unknown) {
      console.error('Error calling Ollama:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to connect to Ollama';
      setOllamaError(errorMessage);

      // Fallback
      const assistantMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: `⚠️ **Ollama Connection Error**\n\n${errorMessage}\n\nCheck local Ollama instance.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-teal-600/20">
            <Sparkles className="w-6 h-6 text-teal-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Chat</h1>
            <p className="text-sm text-slate-400">Advanced AI conversation assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-teal-500"
          >
            {availableModels.length > 0 ? (
              availableModels.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))
            ) : (
              <>
                <option value="llama3.2">llama3.2 (Not Available)</option>
              </>
            )}
          </select>
          {!ollamaAvailable && (
            <Badge variant="warning" size="sm" className="ml-2">
              Ollama Offline
            </Badge>
          )}
          {ollamaAvailable && (
            <Badge variant="success" size="sm" className="ml-2">
              Ollama Online
            </Badge>
          )}
          <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)}>
            <History className="w-5 h-5" />
          </Button>
          <Button variant="secondary" size="sm" onClick={handleNewConversation}>
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* History Sidebar */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="shrink-0 overflow-hidden"
            >
              <Card variant="glass" className="h-full overflow-y-auto">
                <h3 className="text-sm font-semibold text-slate-400 mb-3">Conversation History</h3>
                {conversations.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4">No previous conversations</p>
                ) : (
                  <div className="space-y-2">
                    {conversations.map((conv) => (
                      <div
                        key={conv.id}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${activeConversation === conv.id ? 'bg-slate-700' : 'bg-slate-800/50 hover:bg-slate-800'
                          }`}
                        onClick={() => handleSelectConversation(conv.id)}
                      >
                        <p className="text-sm text-white truncate">{conv.title}</p>
                        <p className="text-xs text-slate-500">
                          {conv.createdAt.toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Area */}
        <Card variant="glass" padding="none" className="flex-1 flex flex-col min-h-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center mb-6">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">How can I help you today?</h2>
                <div className="flex flex-wrap justify-center gap-2 max-w-xl">
                  {suggestedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => setInputValue(prompt)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-300 hover:text-white transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center shrink-0">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div
                      className={`
                        max-w-[80%] rounded-2xl px-4 py-3
                        ${message.role === 'user'
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-800 text-slate-100'
                        }
                      `}
                    >
                      <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                      {message.role === 'assistant' && (
                        <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-700">
                          <button
                            onClick={() => handleCopy(message.content, message.id)}
                            className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                          >
                            {copiedId === message.id ? (
                              <Check className="w-4 h-4 text-teal-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <button className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    {message.role === 'user' && (
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </motion.div>
                ))}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center shrink-0">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-slate-800 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 text-teal-400 animate-spin" />
                        <span className="text-sm text-slate-400">Thinking...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-slate-800">
            {ollamaError && (
              <div className="mb-2 p-3 rounded-lg bg-yellow-900/30 border border-yellow-700/50">
                <p className="text-sm text-yellow-200">{ollamaError}</p>
              </div>
            )}
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="primary" size="sm">
                <Zap className="w-3 h-3 mr-1" />
                1 credit per message
              </Badge>
              <span className="text-xs text-slate-500">
                {user?.credits.toLocaleString()} credits available
              </span>
            </div>
            <form onSubmit={handleSubmit} className="flex gap-3">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your message..."
                  rows={1}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 resize-none"
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                disabled={!inputValue.trim() || isLoading}
                className="shrink-0"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
