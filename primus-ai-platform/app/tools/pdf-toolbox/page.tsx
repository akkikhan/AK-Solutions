'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Upload,
  Download,
  Merge,
  Scissors,
  Eye,
  FileSearch,
  Minimize2,
  Image as ImageIcon,
  FileCheck,
  Zap,
  Loader2,
  CheckCircle,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

const pdfTools = [
  { id: 'merge', name: 'Merge PDFs', icon: Merge, description: 'Combine multiple PDFs into one', cost: 2 },
  { id: 'split', name: 'Split PDF', icon: Scissors, description: 'Split PDF into multiple files', cost: 2 },
  { id: 'compress', name: 'Compress PDF', icon: Minimize2, description: 'Reduce PDF file size', cost: 1 },
  { id: 'ocr', name: 'OCR Text', icon: FileSearch, description: 'Extract text from scanned PDFs', cost: 3 },
  { id: 'convert', name: 'Convert', icon: FileCheck, description: 'Convert PDF to Word, Excel, etc.', cost: 2 },
  { id: 'watermark', name: 'Add Watermark', icon: ImageIcon, description: 'Add text or image watermark', cost: 2 },
  { id: 'edit', name: 'Edit PDF', icon: FileText, description: 'Edit text and images in PDF', cost: 3 },
  { id: 'view', name: 'View PDF', icon: Eye, description: 'View and annotate PDFs', cost: 0 },
];

export default function PDFToolboxPage() {
  const { user, updateCredits } = useAuthStore();
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleToolSelect = (toolId: string) => {
    setSelectedTool(toolId);
  };

  const handleProcess = async () => {
    if (!selectedTool || uploadedFiles.length === 0) return;
    
    const tool = pdfTools.find(t => t.id === selectedTool);
    if (!tool) return;

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsProcessing(false);
    updateCredits(-tool.cost);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-red-600/20">
            <FileText className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">PDF Toolbox</h1>
            <p className="text-sm text-slate-400">Comprehensive PDF Assistant - One-stop solution</p>
          </div>
        </div>
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
          Multiple tools
        </Badge>
      </div>

      {/* Tools Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {pdfTools.map((tool) => (
          <motion.div
            key={tool.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Card
              variant={selectedTool === tool.id ? 'gradient' : 'glass'}
              className={`cursor-pointer h-full ${
                selectedTool === tool.id ? 'border-teal-500' : ''
              }`}
              onClick={() => handleToolSelect(tool.id)}
            >
              <div className="text-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${
                  selectedTool === tool.id ? 'bg-teal-600/20' : 'bg-slate-800'
                }`}>
                  <tool.icon className={`w-6 h-6 ${
                    selectedTool === tool.id ? 'text-teal-400' : 'text-slate-400'
                  }`} />
                </div>
                <h3 className="text-white font-medium mb-1">{tool.name}</h3>
                <p className="text-xs text-slate-400 mb-2">{tool.description}</p>
                {tool.cost > 0 && (
                  <Badge variant="default" size="sm">{tool.cost} credits</Badge>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Work Area */}
      {selectedTool && (
        <Card variant="glass">
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-white mb-2">
                {pdfTools.find(t => t.id === selectedTool)?.name}
              </h2>
              <p className="text-slate-400">
                {pdfTools.find(t => t.id === selectedTool)?.description}
              </p>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Upload PDF Files
              </label>
              <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-teal-500 transition-colors">
                <input
                  type="file"
                  accept=".pdf"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  id="pdf-upload"
                />
                <label htmlFor="pdf-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-white font-medium mb-1">Click to upload PDF files</p>
                  <p className="text-sm text-slate-400">or drag and drop</p>
                  <p className="text-xs text-slate-500 mt-2">Supports multiple files</p>
                </label>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-red-400" />
                        <div>
                          <p className="text-sm text-white">{file.name}</p>
                          <p className="text-xs text-slate-400">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== index))}
                        className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Process Button */}
            <Button
              variant="primary"
              fullWidth
              onClick={handleProcess}
              disabled={uploadedFiles.length === 0 || isProcessing}
              isLoading={isProcessing}
              leftIcon={!isProcessing && <Zap className="w-5 h-5" />}
            >
              {isProcessing ? 'Processing...' : `Process (${pdfTools.find(t => t.id === selectedTool)?.cost} credits)`}
            </Button>

            {/* Result Preview */}
            {isProcessing && (
              <div className="p-6 bg-slate-800/50 rounded-xl border border-slate-700">
                <div className="flex items-center justify-center gap-3">
                  <Loader2 className="w-6 h-6 text-teal-400 animate-spin" />
                  <span className="text-slate-300">Processing your PDF files...</span>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

