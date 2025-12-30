'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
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
  Bug,
  Lightbulb,
  FileText,
  Wand2,
  Monitor,
  AlertCircle,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';

const languages = [
  // Frontend
  { id: 'html', name: 'HTML', extension: '.html', category: 'frontend' },
  { id: 'css', name: 'CSS', extension: '.css', category: 'frontend' },
  { id: 'javascript', name: 'JavaScript', extension: '.js', category: 'frontend' },
  { id: 'typescript', name: 'TypeScript', extension: '.ts', category: 'frontend' },
  // Backend
  { id: 'nodejs', name: 'Node.js', extension: '.js', category: 'backend' },
  { id: 'python-flask', name: 'Python Flask', extension: '.py', category: 'backend' },
  { id: 'python-fastapi', name: 'Python FastAPI', extension: '.py', category: 'backend' },
  { id: 'express', name: 'Express.js', extension: '.js', category: 'backend' },
  // Full Stack
  { id: 'fullstack', name: 'Full Stack', extension: '.html', category: 'fullstack' },
  // Other
  { id: 'python', name: 'Python', extension: '.py', category: 'other' },
  { id: 'java', name: 'Java', extension: '.java', category: 'other' },
  { id: 'cpp', name: 'C++', extension: '.cpp', category: 'other' },
  { id: 'go', name: 'Go', extension: '.go', category: 'other' },
  { id: 'rust', name: 'Rust', extension: '.rs', category: 'other' },
  { id: 'sql', name: 'SQL', extension: '.sql', category: 'other' },
];

const aiActions = [
  { id: 'generate', name: 'Generate Code', icon: Wand2, description: 'Create code from description' },
  { id: 'explain', name: 'Explain Code', icon: Lightbulb, description: 'Understand what code does' },
  { id: 'debug', name: 'Debug Code', icon: Bug, description: 'Find and fix issues' },
  { id: 'optimize', name: 'Optimize', icon: Zap, description: 'Improve performance' },
  { id: 'convert', name: 'Convert', icon: RefreshCw, description: 'Convert to another language' },
  { id: 'document', name: 'Document', icon: FileText, description: 'Add documentation' },
];

const mockCodeResponses: { [key: string]: string } = {
  generate: `def fibonacci(n):
    """
    Generate Fibonacci sequence up to n numbers.
    
    Args:
        n: Number of Fibonacci numbers to generate
        
    Returns:
        List of Fibonacci numbers
    """
    if n <= 0:
        return []
    elif n == 1:
        return [0]
    
    fib_sequence = [0, 1]
    while len(fib_sequence) < n:
        next_num = fib_sequence[-1] + fib_sequence[-2]
        fib_sequence.append(next_num)
    
    return fib_sequence

# Example usage
result = fibonacci(10)
print(result)  # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`,
  explain: `## Code Explanation

This code defines a function that calculates the Fibonacci sequence.

### How it works:
1. **Base cases**: Handles edge cases where n is 0 or 1
2. **Initialization**: Starts with [0, 1]
3. **Loop**: Continues adding the sum of the last two numbers
4. **Return**: Returns the complete sequence

### Time Complexity: O(n)
### Space Complexity: O(n)

The function is efficient and handles all edge cases properly.`,
  debug: `## Issues Found:

1. **Line 5**: Potential IndexError when accessing empty list
   - Fix: Add length check before accessing elements

2. **Line 12**: Missing type hints
   - Fix: Add proper type annotations

### Corrected Code:
\`\`\`python
def fibonacci(n: int) -> list[int]:
    if n <= 0:
        return []
    # ... rest of the code
\`\`\``,
  optimize: `## Optimization Suggestions:

### 1. Use Generator for Memory Efficiency
\`\`\`python
def fibonacci_generator(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b
\`\`\`

### 2. Add Memoization for Repeated Calls
\`\`\`python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n-1) + fib(n-2)
\`\`\`

### Performance Improvement: 10x faster for large n`,
};

export default function CodeAssistantPage() {
  const { user, updateCredits } = useAuthStore();
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('html');
  const [selectedAction, setSelectedAction] = useState('generate');
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [ollamaModel, setOllamaModel] = useState('codellama:7b');
  const [ollamaAvailable, setOllamaAvailable] = useState(false);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  
  // Preview/Compiler state
  const [showPreview, setShowPreview] = useState(false);
  const [executionOutput, setExecutionOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionError, setExecutionError] = useState('');
  const previewRef = useRef<HTMLIFrameElement>(null);

  // Conversational compiler state
  const [conversationHistory, setConversationHistory] = useState<Array<{role: 'user' | 'assistant', content: string, timestamp: Date}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatProcessing, setIsChatProcessing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [backendCode, setBackendCode] = useState('');
  const [showBackend, setShowBackend] = useState(false);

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
            // Prefer coding-specific models for Code Assistant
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

  // Auto-preview when code is generated for web languages
  useEffect(() => {
    if (code && showPreview && ['html', 'css', 'javascript', 'typescript'].includes(selectedLanguage.toLowerCase()) && !isExecuting) {
      // Small delay to ensure code is set and avoid infinite loops
      const timer = setTimeout(() => {
        (async () => {
          // First check if we have HTML content in the output (regardless of language)
          const appParts = extractCompleteApp(code || output);
          
          // If we found complete HTML, render it directly
          if (appParts.html && (appParts.html.includes('<!DOCTYPE') || appParts.html.includes('<html'))) {
            if (previewRef.current) {
              previewRef.current.srcdoc = appParts.html;
            }
            setExecutionOutput('Complete HTML app rendered');
            return;
          }
          
          const codeToRun = extractCodeFromOutput(code || output);
          if (codeToRun.trim()) {
            const lang = selectedLanguage.toLowerCase();
            if (['html', 'css', 'javascript', 'typescript'].includes(lang)) {
              try {
                let htmlContent = '';
                
                if (lang === 'html') {
          // Check if we have separate HTML/CSS/JS blocks
          const appParts = extractCompleteApp(code || output);
          
          if (appParts.html || appParts.css || appParts.js) {
            // Combine HTML, CSS, and JS into a complete app
            htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated App</title>
  <style>
    ${appParts.css || '/* No CSS provided */'}
  </style>
</head>
<body>
  ${appParts.html || codeToRun}
  <script>
    ${appParts.js || '// No JavaScript provided'}
  </script>
</body>
</html>`;
          } else {
            // Single HTML block
            htmlContent = codeToRun;
          }
                } else if (lang === 'typescript') {
                  // Transpile TypeScript to JavaScript and execute
                  const transpileResult = await transpileTypeScript(codeToRun);
                
                if (transpileResult.errors.length > 0) {
                  // Show compilation errors
                  htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>TypeScript Compilation Error</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      padding: 20px; 
      background: #f5f5f5;
    }
    .error {
      background: #ffebee;
      color: #d32f2f;
      padding: 16px;
      border-radius: 4px;
      border-left: 4px solid #d32f2f;
      margin-bottom: 16px;
    }
    pre {
      background: #1e1e1e;
      color: #d4d4d4;
      padding: 16px;
      border-radius: 4px;
      overflow-x: auto;
    }
  </style>
</head>
<body>
  <div class="error">
    <h3>TypeScript Compilation Errors:</h3>
    <pre>${escapeHtml(transpileResult.errors.join('\n'))}</pre>
  </div>
  <h3>Original TypeScript Code:</h3>
  <pre><code>${escapeHtml(codeToRun)}</code></pre>
</body>
</html>`;
                } else {
                  // Execute transpiled JavaScript
                  htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>TypeScript Code Execution</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      padding: 20px; 
      background: #f5f5f5;
    }
    #output {
      background: white;
      padding: 16px;
      border-radius: 4px;
      min-height: 200px;
      border: 1px solid #ddd;
      margin-bottom: 16px;
    }
    .success {
      background: #e8f5e9;
      color: #2e7d32;
      padding: 12px;
      border-radius: 4px;
      margin-bottom: 16px;
      font-size: 13px;
    }
    .error {
      color: #d32f2f;
      background: #ffebee;
      padding: 12px;
      border-radius: 4px;
      margin-top: 12px;
    }
    pre {
      background: #1e1e1e;
      color: #d4d4d4;
      padding: 12px;
      border-radius: 4px;
      overflow-x: auto;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="success">
    ✓ TypeScript code transpiled to JavaScript successfully
  </div>
  <h3>Execution Output:</h3>
  <div id="output">Running code...</div>
  <script>
    (function() {
      const outputDiv = document.getElementById('output');
      try {
        ${transpileResult.js}
        // If code doesn't produce visible output, show success message
        if (outputDiv.innerHTML === 'Running code...') {
          outputDiv.innerHTML = '<div style="color: green;">✓ Code executed successfully (no visible output)</div>';
        }
      } catch (error) {
        outputDiv.innerHTML = '<div class="error"><strong>Runtime Error:</strong> ' + error.message + '<br><pre>' + error.stack + '</pre></div>';
      }
    })();
  </script>
</body>
</html>`;
                }
              } else if (lang === 'javascript') {
                htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>JavaScript Code Preview</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      padding: 20px; 
      background: #f5f5f5;
    }
    #output {
      background: white;
      padding: 16px;
      border-radius: 4px;
      min-height: 200px;
      border: 1px solid #ddd;
    }
    .error {
      color: #d32f2f;
      background: #ffebee;
      padding: 12px;
      border-radius: 4px;
      margin-top: 12px;
    }
  </style>
</head>
<body>
  <h3>JavaScript Output:</h3>
  <div id="output">Running code...</div>
  <script>
    (function() {
      const outputDiv = document.getElementById('output');
      try {
        ${codeToRun}
        if (outputDiv.innerHTML === 'Running code...') {
          outputDiv.innerHTML = '<div style="color: green;">✓ Code executed successfully (no output)</div>';
        }
      } catch (error) {
        outputDiv.innerHTML = '<div class="error"><strong>Error:</strong> ' + error.message + '<br><pre>' + error.stack + '</pre></div>';
      }
    })();
  </script>
</body>
</html>`;
              } else if (lang === 'css') {
                // Check if we have HTML structure to apply CSS to
                const appParts = extractCompleteApp(code || output);
                
                if (appParts.html) {
                  // Use provided HTML with CSS
                  htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CSS Preview</title>
  <style>
    ${appParts.css || codeToRun}
  </style>
</head>
<body>
  ${appParts.html}
  ${appParts.js ? `<script>${appParts.js}</script>` : ''}
</body>
</html>`;
                } else {
                  // Default CSS preview with sample HTML
                  htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CSS Preview</title>
  <style>
    ${codeToRun}
  </style>
</head>
<body>
  <div class="container">
    <h1>CSS Preview</h1>
    <p>This is a sample paragraph to preview your CSS styles.</p>
    <div class="box">
      <h2>Sample Box</h2>
      <p>This box demonstrates padding, margin, and border styles.</p>
      <button class="btn">Sample Button</button>
    </div>
    <div class="card">
      <h3>Card Component</h3>
      <p>This is a card component to test your CSS.</p>
    </div>
  </div>
</body>
</html>`;
                }
              }

              if (previewRef.current) {
                previewRef.current.srcdoc = htmlContent;
              }
              setExecutionOutput('Preview rendered successfully');
            } catch (error: any) {
                setExecutionError(error.message || 'Failed to render preview');
              }
            }
          }
        })();
      }, 300);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, showPreview, selectedLanguage]);

  const handleProcess = async () => {
    if (selectedAction === 'generate' && !prompt.trim()) return;
    if (selectedAction !== 'generate' && !code.trim()) return;

    setIsProcessing(true);

    try {
      let userPrompt = '';
      
      if (selectedAction === 'generate') {
        const lang = selectedLanguage.toLowerCase();
        
        // Full-stack app generation
        if (lang === 'fullstack') {
          userPrompt = `Generate a complete full-stack application with frontend and backend.

REQUIREMENTS:
1. Frontend: Complete HTML file with CSS and JavaScript (client-side)
2. Backend: REST API server (choose Node.js/Express or Python Flask/FastAPI based on requirements)
3. Include API endpoints that the frontend will call
4. Make them work together seamlessly

FRONTEND REQUIREMENTS:
- Complete HTML file with embedded CSS and JavaScript
- Modern, responsive UI design
- API calls to backend endpoints using fetch()

BACKEND REQUIREMENTS:
- REST API server code
- CORS enabled for frontend communication
- Proper error handling
- Include instructions for running the backend

User Requirements: ${prompt}

OUTPUT FORMAT:
\`\`\`html
<!-- Frontend HTML/CSS/JS code here -->
\`\`\`

\`\`\`javascript
// Backend API server code here
\`\`\`

Generate both frontend and backend code.`;
        }
        // Backend-only generation
        else if (['nodejs', 'express', 'python-flask', 'python-fastapi'].includes(lang)) {
          const backendType = lang === 'nodejs' || lang === 'express' ? 'Node.js/Express' : 
                            lang === 'python-flask' ? 'Python Flask' : 'Python FastAPI';
          userPrompt = `Generate a complete ${backendType} backend API server.

REQUIREMENTS:
1. REST API endpoints
2. CORS enabled for frontend communication
3. Proper error handling
4. Include instructions for installation and running
5. Include example API requests

User Requirements: ${prompt}

OUTPUT FORMAT:
\`\`\`${lang === 'python-flask' || lang === 'python-fastapi' ? 'python' : 'javascript'}
// Complete backend server code here
\`\`\`

Generate ONLY the backend code.`;
        }
        // Frontend-only generation
        else if (['html', 'css', 'javascript', 'typescript'].includes(lang)) {
          userPrompt = `You MUST generate a complete, working web application. DO NOT write descriptions or explanations - ONLY generate executable code.

CRITICAL REQUIREMENTS:
1. Generate ONLY code - no descriptions, no explanations, no text outside code blocks
2. Create a complete HTML file with embedded CSS and JavaScript
3. Format as a SINGLE complete HTML file with <!DOCTYPE html>, <head>, <style>, <body>, and <script> tags
4. Make it fully functional and interactive
5. Use modern, clean UI design
6. Include all functionality from: ${prompt}

OUTPUT FORMAT - Generate ONLY this structure:
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated App</title>
  <style>
    /* All CSS here */
  </style>
</head>
<body>
  <!-- All HTML structure here -->
  <script>
    // All JavaScript functionality here
  </script>
</body>
</html>
\`\`\`

IMPORTANT: Generate ONLY the code block above. No text before or after. No explanations.`;
        } else {
        userPrompt = `Generate ${selectedLanguage} code for: ${prompt}`;
        }
      } else if (selectedAction === 'explain') {
        userPrompt = `Explain this ${selectedLanguage} code:\n\n${code}`;
      } else if (selectedAction === 'debug') {
        userPrompt = `Debug and fix errors in this ${selectedLanguage} code:\n\n${code}`;
      } else if (selectedAction === 'optimize') {
        userPrompt = `Optimize this ${selectedLanguage} code for better performance:\n\n${code}`;
      } else if (selectedAction === 'refactor') {
        userPrompt = `Refactor this ${selectedLanguage} code to be cleaner and more maintainable:\n\n${code}`;
      }

      const response = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: ollamaModel,
          messages: [
            { 
              role: 'system', 
              content: `You are an expert ${selectedLanguage} programmer. Provide clear, well-formatted code with explanations.` 
            },
            { role: 'user', content: userPrompt }
          ],
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from Ollama');
      }

      const data = await response.json();
      const result = data.message?.content || 'No response generated';

      if (selectedAction === 'generate') {
        const lang = selectedLanguage.toLowerCase();
        
        // Handle full-stack generation - separate frontend and backend
        if (lang === 'fullstack') {
          const frontendMatch = result.match(/```html\n([\s\S]*?)```/);
          const backendMatch = result.match(/```(?:javascript|python|js)\n([\s\S]*?)```/);
          
          if (frontendMatch) {
            setCode(frontendMatch[1]);
            setShowPreview(true);
          }
          if (backendMatch) {
            setBackendCode(backendMatch[1]);
            setShowBackend(true);
          }
          
          // Add to conversation history
          setConversationHistory(prev => [...prev, 
            { role: 'user', content: prompt, timestamp: new Date() },
            { role: 'assistant', content: result, timestamp: new Date() }
          ]);
        }
        // Handle backend-only generation
        else if (['nodejs', 'express', 'python-flask', 'python-fastapi'].includes(lang)) {
          setBackendCode(result);
          setShowBackend(true);
          setCode(''); // Clear frontend code
        }
        // Handle frontend generation
        else {
          setCode(result);
          // Auto-show preview for web languages when code is generated
          if (['html', 'css', 'javascript', 'typescript'].includes(lang)) {
            setShowPreview(true);
          }
        }
      }
      setOutput(result);
      updateCredits(-2);
    } catch (error: any) {
      console.error('Error calling Ollama:', error);
      // Fallback to mock response
      const response = mockCodeResponses[selectedAction] || 'Processing complete!';
      if (selectedAction === 'generate') {
        setCode(response);
      }
      setOutput(`⚠️ Error: ${error.message}\n\nFallback response:\n\n${response}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(code || output);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Conversational compiler - handle iterative changes through chat
  const handleChatSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chatInput.trim() || isChatProcessing || !code.trim()) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setIsChatProcessing(true);

    // Add user message to conversation
    const newUserMessage = { role: 'user' as const, content: userMessage, timestamp: new Date() };
    setConversationHistory(prev => [...prev, newUserMessage]);

    try {
      const lang = selectedLanguage.toLowerCase();
      const isWebLang = ['html', 'css', 'javascript', 'typescript', 'fullstack'].includes(lang);
      
      // Build context-aware prompt
      const contextPrompt = isWebLang 
        ? `You are modifying an existing web application. The current code is:

\`\`\`html
${code}
\`\`\`

${backendCode ? `Backend code:\n\`\`\`javascript\n${backendCode}\n\`\`\`` : ''}

User wants to: ${userMessage}

IMPORTANT:
1. Return ONLY the modified code - no explanations
2. Keep the same structure and format
3. Make the requested changes while preserving existing functionality
4. If modifying HTML/CSS/JS, return the complete HTML file with embedded CSS and JavaScript
5. Format as: \`\`\`html\n[complete code]\n\`\`\`

Generate the updated code:`
        : `You are modifying existing ${selectedLanguage} code:

\`\`\`${lang}
${code}
\`\`\`

User wants to: ${userMessage}

Return ONLY the modified code. Make the requested changes while preserving existing functionality.`;

      // Build messages with conversation history
      const messages = [
        { 
          role: 'system', 
          content: `You are an expert ${selectedLanguage} programmer helping to iteratively improve code through conversation. Provide ONLY code, no explanations.` 
        },
        ...conversationHistory.map(msg => ({ role: msg.role, content: msg.content })),
        { role: 'user', content: contextPrompt }
      ];

      const response = await fetch('/api/ollama/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: ollamaModel,
          messages,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from Ollama');
      }

      const data = await response.json();
      const assistantResponse = data.message?.content || 'No response generated';

      // Extract code from response
      const codeMatch = assistantResponse.match(/```(?:html|javascript|typescript|css|python|js)?\n([\s\S]*?)```/);
      const updatedCode = codeMatch ? codeMatch[1] : assistantResponse;

      // Update code
      if (isWebLang && updatedCode.includes('<!DOCTYPE html>')) {
        setCode(updatedCode);
        setShowPreview(true);
      } else {
        setCode(updatedCode);
      }

      // Add assistant response to conversation
      setConversationHistory(prev => [...prev, 
        { role: 'assistant', content: assistantResponse, timestamp: new Date() }
      ]);

      updateCredits(-1);
    } catch (error: any) {
      console.error('Error in conversational compiler:', error);
      setConversationHistory(prev => [...prev, 
        { role: 'assistant', content: `Error: ${error.message}`, timestamp: new Date() }
      ]);
    } finally {
      setIsChatProcessing(false);
    }
  };

  // Helper function to escape HTML
  const escapeHtml = (text: string): string => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  // Transpile TypeScript to JavaScript using TypeScript compiler from CDN
  const transpileTypeScript = async (tsCode: string): Promise<{ js: string; errors: string[] }> => {
    return new Promise((resolve) => {
      // Check if TypeScript compiler is already loaded
      if ((window as any).ts) {
        try {
          const result = (window as any).ts.transpile(tsCode, {
            target: (window as any).ts.ScriptTarget.ES2020,
            module: (window as any).ts.ModuleKind.ES2020,
            esModuleInterop: true,
            skipLibCheck: true,
          });
          resolve({ js: result, errors: [] });
        } catch (error: any) {
          resolve({ js: '', errors: [error.message] });
        }
      } else {
        // Load TypeScript compiler from CDN
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/typescript@5.3.3/lib/typescript.js';
        script.onload = () => {
          try {
            const result = (window as any).ts.transpile(tsCode, {
              target: (window as any).ts.ScriptTarget.ES2020,
              module: (window as any).ts.ModuleKind.ES2020,
              esModuleInterop: true,
              skipLibCheck: true,
            });
            resolve({ js: result, errors: [] });
          } catch (error: any) {
            resolve({ js: '', errors: [error.message] });
          }
        };
        script.onerror = () => {
          resolve({ js: '', errors: ['Failed to load TypeScript compiler'] });
        };
        document.head.appendChild(script);
      }
    });
  };

  // Extract code blocks from markdown output
  const extractCodeFromOutput = (output: string): string => {
    if (!output) return code || '';
    
    // Try to find code blocks in markdown format (handle various formats)
    const codeBlockRegex = /```(?:typescript|javascript|python|html|css|js|ts|json)?\n?([\s\S]*?)```/g;
    const matches = [...output.matchAll(codeBlockRegex)];
    
    if (matches.length > 0) {
      // Find the largest code block (most likely the main code)
      let largestBlock = matches[0][1].trim();
      for (const match of matches) {
        if (match[1].trim().length > largestBlock.length) {
          largestBlock = match[1].trim();
        }
      }
      return largestBlock;
    }
    
    // If no code blocks found, check if the entire output looks like code
    // (starts with common code patterns)
    const codePatterns = /^(interface|class|function|const|let|var|export|import|type|enum|<!DOCTYPE|<html)/m;
    if (codePatterns.test(output)) {
      return output.trim();
    }
    
    // If no code blocks found, return the original code or output
    return code || output;
  };

  // Extract separate HTML, CSS, and JS blocks from output
  const extractCompleteApp = (output: string): { html: string; css: string; js: string } => {
    const result = { html: '', css: '', js: '' };
    
    // First, try to find a complete HTML file (most common case)
    const completeHtmlRegex = /```(?:html)?\s*\n([\s\S]*?)```/g;
    const htmlMatches = [...output.matchAll(completeHtmlRegex)];
    
    if (htmlMatches.length > 0) {
      // Find the largest HTML block (most likely the complete app)
      let largestHtml = htmlMatches[0][1].trim();
      for (const match of htmlMatches) {
        if (match[1].trim().length > largestHtml.length) {
          largestHtml = match[1].trim();
        }
      }
      
      // Check if it's a complete HTML file
      if (largestHtml.includes('<!DOCTYPE') || largestHtml.includes('<html')) {
        result.html = largestHtml;
        return result; // Return early if we have complete HTML
      }
    }
    
    // Also check for HTML without code block markers
    if (!result.html && (output.includes('<!DOCTYPE') || output.includes('<html'))) {
      const htmlStart = output.indexOf('<!DOCTYPE') >= 0 ? output.indexOf('<!DOCTYPE') : output.indexOf('<html');
      const htmlEnd = output.lastIndexOf('</html>') + 7;
      if (htmlStart >= 0 && htmlEnd > htmlStart) {
        result.html = output.substring(htmlStart, htmlEnd).trim();
        return result; // Return early if we have complete HTML
      }
    }
    
    // If no complete HTML found, extract separate blocks
    // Extract HTML body content
    const htmlBodyRegex = /```(?:html)?\s*\n([\s\S]*?)```/g;
    const htmlBodyMatches = [...output.matchAll(htmlBodyRegex)];
    if (htmlBodyMatches.length > 0) {
      let largestHtml = htmlBodyMatches[0][1].trim();
      for (const match of htmlBodyMatches) {
        if (match[1].trim().length > largestHtml.length) {
          largestHtml = match[1].trim();
        }
      }
      // Extract body content if it's not a complete HTML file
      if (!largestHtml.includes('<!DOCTYPE') && !largestHtml.includes('<html')) {
        result.html = largestHtml;
      }
    }
    
    // Extract CSS block - match ```css specifically
    const cssRegex = /```css\s*\n([\s\S]*?)```/g;
    const cssMatches = [...output.matchAll(cssRegex)];
    if (cssMatches.length > 0) {
      let largestCss = cssMatches[0][1].trim();
      for (const match of cssMatches) {
        if (match[1].trim().length > largestCss.length) {
          largestCss = match[1].trim();
        }
      }
      result.css = largestCss;
    }
    
    // Extract JavaScript/TypeScript block
    const jsRegex = /```(?:javascript|typescript|js|ts)\s*\n([\s\S]*?)```/g;
    const jsMatches = [...output.matchAll(jsRegex)];
    if (jsMatches.length > 0) {
      let largestJs = jsMatches[0][1].trim();
      for (const match of jsMatches) {
        if (match[1].trim().length > largestJs.length) {
          largestJs = match[1].trim();
        }
      }
      result.js = largestJs;
    }
    
    return result;
  };

  const handleRunCode = async () => {
    const codeToRun = extractCodeFromOutput(code || output);
    
    if (!codeToRun.trim()) {
      setExecutionError('No code to execute');
      return;
    }

    setIsExecuting(true);
    setExecutionOutput('');
    setExecutionError('');
    setShowPreview(true);

    const lang = selectedLanguage.toLowerCase();

    // Handle web languages (HTML/CSS/JS) with client-side preview
    if (['html', 'css', 'javascript', 'typescript'].includes(lang)) {
      try {
        let htmlContent = '';
        
        if (lang === 'html') {
          // Check if we have separate HTML/CSS/JS blocks
          const appParts = extractCompleteApp(code || output);
          
          if (appParts.html || appParts.css || appParts.js) {
            // Combine HTML, CSS, and JS into a complete app
            htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated App</title>
  <style>
    ${appParts.css || '/* No CSS provided */'}
  </style>
</head>
<body>
  ${appParts.html || codeToRun}
  <script>
    ${appParts.js || '// No JavaScript provided'}
  </script>
</body>
</html>`;
          } else {
            // Single HTML block
            htmlContent = codeToRun;
          }
        } else if (lang === 'typescript') {
          // Check if TypeScript code contains HTML/CSS/JS
          const appParts = extractCompleteApp(code || output);
          
          // If we have HTML content, render it directly (TypeScript might be generating HTML)
          if (appParts.html && (appParts.html.includes('<!DOCTYPE') || appParts.html.includes('<html'))) {
            htmlContent = appParts.html;
            setExecutionOutput('Complete HTML app rendered');
          } else if (appParts.html || appParts.css || appParts.js) {
            // Combine extracted parts
            htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated App</title>
  <style>
    ${appParts.css || '/* No CSS provided */'}
  </style>
</head>
<body>
  ${appParts.html || ''}
  <script>
    ${appParts.js || '// No JavaScript provided'}
  </script>
</body>
</html>`;
            setExecutionOutput('App rendered from extracted code blocks');
          } else {
            // Transpile TypeScript to JavaScript and execute
            const transpileResult = await transpileTypeScript(codeToRun);
            
            if (transpileResult.errors.length > 0) {
            // Show compilation errors
            htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>TypeScript Compilation Error</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      padding: 20px; 
      background: #f5f5f5;
    }
    .error {
      background: #ffebee;
      color: #d32f2f;
      padding: 16px;
      border-radius: 4px;
      border-left: 4px solid #d32f2f;
      margin-bottom: 16px;
    }
    pre {
      background: #1e1e1e;
      color: #d4d4d4;
      padding: 16px;
      border-radius: 4px;
      overflow-x: auto;
    }
  </style>
</head>
<body>
  <div class="error">
    <h3>TypeScript Compilation Errors:</h3>
    <pre>${escapeHtml(transpileResult.errors.join('\n'))}</pre>
  </div>
  <h3>Original TypeScript Code:</h3>
  <pre><code>${escapeHtml(codeToRun)}</code></pre>
</body>
</html>`;
            setExecutionError(transpileResult.errors.join('\n'));
          } else {
            // Execute transpiled JavaScript
            htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>TypeScript Code Execution</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      padding: 20px; 
      background: #f5f5f5;
    }
    #output {
      background: white;
      padding: 16px;
      border-radius: 4px;
      min-height: 200px;
      border: 1px solid #ddd;
      margin-bottom: 16px;
    }
    .success {
      background: #e8f5e9;
      color: #2e7d32;
      padding: 12px;
      border-radius: 4px;
      margin-bottom: 16px;
      font-size: 13px;
    }
    .error {
      color: #d32f2f;
      background: #ffebee;
      padding: 12px;
      border-radius: 4px;
      margin-top: 12px;
    }
    pre {
      background: #1e1e1e;
      color: #d4d4d4;
      padding: 12px;
      border-radius: 4px;
      overflow-x: auto;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="success">
    ✓ TypeScript code transpiled to JavaScript successfully
  </div>
  <h3>Execution Output:</h3>
  <div id="output">Running code...</div>
  <script>
    (function() {
      const outputDiv = document.getElementById('output');
      try {
        ${transpileResult.js}
        // If code doesn't produce visible output, show success message
        if (outputDiv.innerHTML === 'Running code...') {
          outputDiv.innerHTML = '<div style="color: green;">✓ Code executed successfully (no visible output)</div>';
        }
      } catch (error) {
        outputDiv.innerHTML = '<div class="error"><strong>Runtime Error:</strong> ' + error.message + '<br><pre>' + error.stack + '</pre></div>';
      }
    })();
  </script>
</body>
</html>`;
            setExecutionOutput('TypeScript code transpiled and executed successfully');
          }
          }
        } else if (lang === 'javascript') {
          // Wrap JS in HTML with better error handling
          htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>JavaScript Code Preview</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      padding: 20px; 
      background: #f5f5f5;
    }
    #output {
      background: white;
      padding: 16px;
      border-radius: 4px;
      min-height: 200px;
      border: 1px solid #ddd;
    }
    .error {
      color: #d32f2f;
      background: #ffebee;
      padding: 12px;
      border-radius: 4px;
      margin-top: 12px;
    }
  </style>
</head>
<body>
  <h3>JavaScript Output:</h3>
  <div id="output">Running code...</div>
  <script>
    (function() {
      const outputDiv = document.getElementById('output');
      try {
        ${codeToRun}
        // If code doesn't produce visible output, show success message
        if (outputDiv.innerHTML === 'Running code...') {
          outputDiv.innerHTML = '<div style="color: green;">✓ Code executed successfully (no output)</div>';
        }
      } catch (error) {
        outputDiv.innerHTML = '<div class="error"><strong>Error:</strong> ' + error.message + '<br><pre>' + error.stack + '</pre></div>';
      }
    })();
  </script>
</body>
</html>`;
        } else if (lang === 'css') {
          htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>CSS Preview</title>
  <style>${codeToRun}</style>
</head>
<body>
  <h1>CSS Preview</h1>
  <p>This is a sample paragraph to preview your CSS styles.</p>
  <div style="padding: 20px; margin: 20px 0; border: 2px solid #333;">
    <h2>Sample Box</h2>
    <p>This box demonstrates padding, margin, and border styles.</p>
  </div>
</body>
</html>`;
        }

        // Update iframe with the HTML content
        if (previewRef.current) {
          previewRef.current.srcdoc = htmlContent;
        }
        
        setExecutionOutput('Preview rendered successfully');
      } catch (error: any) {
        setExecutionError(error.message || 'Failed to render preview');
        // Fallback: show code in preview even if rendering fails
        if (previewRef.current) {
          previewRef.current.srcdoc = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Code Preview</title>
  <style>
    body { font-family: monospace; padding: 20px; background: #1e1e1e; color: #d4d4d4; }
    pre { background: #252526; padding: 16px; border-radius: 4px; }
  </style>
</head>
<body>
  <pre>${escapeHtml(codeToRun)}</pre>
</body>
</html>`;
        }
      } finally {
        setIsExecuting(false);
      }
      return;
    }

    // For other languages, use server-side execution
    try {
      const response = await fetch('/api/code/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: codeToRun,
          language: lang,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setExecutionOutput(data.output || 'Code executed successfully');
        setExecutionError(data.error || '');
      } else {
        setExecutionError(data.error || 'Execution failed');
        setExecutionOutput(data.output || '');
      }
    } catch (error: any) {
      setExecutionError(error.message || 'Failed to execute code');
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-600/20">
            <Code className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Primus Code</h1>
            <p className="text-sm text-slate-400">AI-powered coding assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={ollamaModel}
            onChange={(e) => setOllamaModel(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
          >
            {availableModels.length > 0 ? (
              availableModels
                .filter((m) => m.includes('code') || m.includes('llama') || m.includes('mistral') || m.includes('deepseek'))
                .map((model) => (
                  <option key={model} value={model}>
                    {model.includes('code') ? `[CODE] ${model}` : model}
                  </option>
                ))
            ) : (
              <option value="">No models available</option>
            )}
          </select>
          {ollamaAvailable && (
            <Badge variant="success" size="sm">
              Online
            </Badge>
          )}
        <Badge variant="primary">
          <Zap className="w-3 h-3 mr-1" />
            2 credits
        </Badge>
        </div>
      </div>

      {/* AI Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {aiActions.map((action) => (
          <button
            key={action.id}
            onClick={() => setSelectedAction(action.id)}
            className={`
              p-4 rounded-xl text-center transition-all
              ${selectedAction === action.id
                ? 'bg-emerald-600/20 border-2 border-emerald-500'
                : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
              }
            `}
          >
            <action.icon className={`w-6 h-6 mx-auto mb-2 ${
              selectedAction === action.id ? 'text-emerald-400' : 'text-slate-400'
            }`} />
            <p className="text-sm font-medium text-white">{action.name}</p>
            <p className="text-xs text-slate-500 mt-1">{action.description}</p>
          </button>
        ))}
      </div>

      {/* Main Editor Area */}
      <div className={`grid gap-6 ${showPreview && showBackend ? 'lg:grid-cols-4' : showPreview || showBackend ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
        {/* Input Panel */}
        <Card variant="glass" padding="none">
          <div className="flex items-center justify-between p-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              >
                {languages.map((lang) => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
              <Badge variant="default" size="sm">
                <FileCode className="w-3 h-3 mr-1" />
                {languages.find(l => l.id === selectedLanguage)?.extension}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={`p-2 rounded-lg transition-colors ${
                  showPreview 
                    ? 'bg-emerald-600/20 text-emerald-400' 
                    : 'hover:bg-slate-700 text-slate-400 hover:text-white'
                }`}
                title="Toggle Preview"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={handleCopyCode}
                className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                {copiedCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {selectedAction === 'generate' ? (
            <div className="p-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Describe what you want to create
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., Create a function that calculates the Fibonacci sequence up to n numbers..."
                rows={5}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none mb-4"
              />
              <Button
                variant="primary"
                fullWidth
                onClick={handleProcess}
                isLoading={isProcessing}
                disabled={!prompt.trim()}
                leftIcon={!isProcessing && <Wand2 className="w-5 h-5" />}
                className="bg-emerald-600 hover:bg-emerald-500"
              >
                {isProcessing ? 'Generating...' : 'Generate Code'}
              </Button>
            </div>
          ) : (
            <div className="h-96 relative">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your code here..."
                className="w-full h-full p-4 bg-transparent text-white placeholder-slate-500 font-mono text-sm resize-none focus:outline-none"
              />
              <div className="absolute bottom-4 right-4 flex gap-2">
                {(code.trim() || output.trim()) && (
                  <Button
                    variant="secondary"
                    onClick={handleRunCode}
                    isLoading={isExecuting}
                    disabled={isExecuting || (!code.trim() && !output.trim())}
                    size="sm"
                    leftIcon={!isExecuting && <Play className="w-4 h-4" />}
                    className="bg-blue-600 hover:bg-blue-500"
                  >
                    {isExecuting ? 'Running...' : 'Run Code'}
                  </Button>
                )}
                <Button
                  variant="primary"
                  onClick={handleProcess}
                  isLoading={isProcessing}
                  disabled={!code.trim()}
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-500"
                >
                  {isProcessing ? 'Processing...' : aiActions.find(a => a.id === selectedAction)?.name}
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Output Panel */}
        <Card variant="glass" padding="none">
          <div className="flex items-center justify-between p-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-white">Output</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setOutput('')}
                className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={handleCopyCode}
                className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                {copiedCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="h-96 p-4 overflow-auto">
            {isProcessing ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mx-auto mb-3" />
                  <p className="text-slate-400">Processing your request...</p>
                </div>
              </div>
            ) : output ? (
              <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap">{output}</pre>
            ) : (
              <div className="h-full flex items-center justify-center text-center">
                <div>
                  <Code className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">Output will appear here</p>
                  <p className="text-sm text-slate-500">Select an action and process your code</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Preview/Compiler Panel */}
        {showPreview && (
          <Card variant="glass" padding="none" className="lg:col-span-1">
            <div className="flex items-center justify-between p-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Monitor className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-white">Preview</span>
                {['html', 'css', 'javascript', 'typescript'].includes(selectedLanguage.toLowerCase()) && (
                  <Badge variant="success" size="sm">Live</Badge>
                )}
              </div>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="h-96 relative">
              {['html', 'css', 'javascript', 'typescript'].includes(selectedLanguage.toLowerCase()) ? (
                // Web preview using iframe
                <iframe
                  ref={previewRef}
                  className="w-full h-full border-0 bg-white"
                  sandbox="allow-scripts allow-same-origin"
                  title="Code Preview"
                />
              ) : (
                // Execution output for other languages
                <div className="h-full p-4 overflow-auto">
                  {isExecuting ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center">
                        <Loader2 className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-3" />
                        <p className="text-slate-400">Executing code...</p>
                      </div>
                    </div>
                  ) : executionError ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-red-400">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-medium">Execution Error</span>
                      </div>
                      <pre className="text-sm text-red-300 font-mono whitespace-pre-wrap bg-red-900/20 p-3 rounded-lg">
                        {executionError}
                      </pre>
                      {executionOutput && (
                        <>
                          <div className="text-sm text-slate-400 mt-4">Output:</div>
                          <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap bg-slate-800/50 p-3 rounded-lg">
                            {executionOutput}
                          </pre>
                        </>
                      )}
                    </div>
                  ) : executionOutput ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-green-400">
                        <Check className="w-5 h-5" />
                        <span className="font-medium">Execution Successful</span>
                      </div>
                      <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap bg-slate-800/50 p-3 rounded-lg">
                        {executionOutput}
                      </pre>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-center">
                      <div>
                        <Play className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                        <p className="text-slate-400">Click "Run Code" to execute</p>
                        <p className="text-sm text-slate-500 mt-1">
                          {selectedLanguage === 'python' 
                            ? 'Python code will be executed server-side'
                            : 'Code execution preview will appear here'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Backend Code Panel */}
        {showBackend && backendCode && (
          <Card variant="glass" padding="none" className="lg:col-span-1">
            <div className="flex items-center justify-between p-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-medium text-white">Backend API</span>
                <Badge variant="primary" size="sm">Server</Badge>
              </div>
              <button
                onClick={() => setShowBackend(false)}
                className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="h-96 p-4 overflow-auto">
              <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap">{backendCode}</pre>
            </div>
          </Card>
        )}
      </div>

      {/* Conversational Compiler Chat */}
      {code.trim() && (
        <Card variant="glass" padding="none">
          <div className="flex items-center justify-between p-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-white">Conversational Compiler</span>
              <Badge variant="success" size="sm">Chat</Badge>
            </div>
            <button
              onClick={() => setShowChat(!showChat)}
              className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              {showChat ? <X className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
            </button>
          </div>
          {showChat && (
            <div className="h-96 flex flex-col">
              {/* Chat History */}
              <div className="flex-1 p-4 overflow-auto space-y-4">
                {conversationHistory.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center">
                    <div>
                      <Settings className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                      <p className="text-slate-400">Start a conversation to modify your code</p>
                      <p className="text-sm text-slate-500 mt-1">Try: "Make the button blue" or "Add a login form"</p>
                    </div>
                  </div>
                ) : (
                  conversationHistory.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          msg.role === 'user'
                            ? 'bg-emerald-600/20 text-emerald-100'
                            : 'bg-slate-800/50 text-slate-300'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        <p className="text-xs mt-1 opacity-60">
                          {msg.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                {isChatProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-slate-800/50 rounded-lg p-3">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    </div>
                  </div>
                )}
              </div>
              {/* Chat Input */}
              <div className="p-4 border-t border-slate-800">
                <form onSubmit={handleChatSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask to modify the code... (e.g., 'Make the button blue', 'Add a login form')"
                    className="flex-1 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    disabled={isChatProcessing}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isChatProcessing}
                    disabled={!chatInput.trim() || isChatProcessing}
                    className="bg-emerald-600 hover:bg-emerald-500"
                  >
                    Send
                  </Button>
                </form>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Quick Tips */}
      <Card variant="bordered">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Tips</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { tip: 'Be specific in your prompts for better code generation results' },
            { tip: 'Use the debug feature to find potential issues before running code' },
            { tip: 'The convert feature can help you learn new programming languages' },
          ].map((item, index) => (
            <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/30">
              <Lightbulb className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-300">{item.tip}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

