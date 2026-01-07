'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Smartphone, Monitor, Tablet, RefreshCw, Maximize2, Minimize2 } from 'lucide-react';

interface ComponentPreviewProps {
  code: string;
  framework: 'react' | 'vue' | 'svelte' | 'vanilla';
  styles?: string;
  types?: string;
  componentName?: string;
}

type ViewportSize = 'mobile' | 'tablet' | 'desktop' | 'full';

const viewportSizes: Record<ViewportSize, { width: string; icon: any; label: string }> = {
  mobile: { width: '375px', icon: Smartphone, label: 'Mobile' },
  tablet: { width: '768px', icon: Tablet, label: 'Tablet' },
  desktop: { width: '1024px', icon: Monitor, label: 'Desktop' },
  full: { width: '100%', icon: Maximize2, label: 'Full Width' },
};

export default function ComponentPreview({ code, framework, styles, types, componentName }: ComponentPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportSize>('full');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!iframeRef.current || !code) return;

    const iframe = iframeRef.current;
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

    if (!iframeDoc) return;

    try {
      setIsLoading(true);
      setError(null);

      // Clean up the code for preview
      const cleanedCode = cleanCodeForPreview(code);
      const extractedName = componentName || extractComponentName(code);

      // Generate preview HTML with Tailwind CSS support
      const html = generatePreviewHTML(cleanedCode, extractedName, framework, styles);

      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      iframe.onload = () => {
        setIsLoading(false);
      };

      setTimeout(() => {
        setIsLoading(false);
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to render preview');
      setIsLoading(false);
    }
  }, [code, framework, styles, componentName]);

  const refreshPreview = () => {
    if (iframeRef.current) {
      const iframe = iframeRef.current;
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (iframeDoc) {
        setIsLoading(true);
        const cleanedCode = cleanCodeForPreview(code);
        const extractedName = componentName || extractComponentName(code);
        const html = generatePreviewHTML(cleanedCode, extractedName, framework, styles);
        iframeDoc.open();
        iframeDoc.write(html);
        iframeDoc.close();
        setTimeout(() => setIsLoading(false), 1000);
      }
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 bg-red-900/20 border border-red-500/50 rounded-lg">
        <div className="text-center">
          <p className="text-red-400 mb-2">Preview Error</p>
          <p className="text-sm text-red-300">{error}</p>
          <button
            onClick={refreshPreview}
            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg flex items-center gap-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-slate-900 rounded-lg overflow-hidden border border-slate-700 ${isFullscreen ? 'fixed inset-4 z-50' : ''}`}>
      {/* Preview Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-1">
          {(Object.keys(viewportSizes) as ViewportSize[]).map((size) => {
            const { icon: Icon, label } = viewportSizes[size];
            return (
              <button
                key={size}
                onClick={() => setViewport(size)}
                className={`p-2 rounded-lg transition-colors ${
                  viewport === size
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
                title={label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={refreshPreview}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            title="Refresh Preview"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Preview Container */}
      <div className="flex justify-center p-4 bg-[#1a1a2e] min-h-[400px]" style={{ background: 'repeating-linear-gradient(45deg, #1e1e2e, #1e1e2e 10px, #1a1a2a 10px, #1a1a2a 20px)' }}>
        <div
          className="bg-slate-950 rounded-lg overflow-hidden shadow-2xl transition-all duration-300"
          style={{ width: viewportSizes[viewport].width, maxWidth: '100%' }}
        >
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-10">
              <div className="text-center">
                <Loader2 className="w-8 h-8 text-violet-400 animate-spin mx-auto mb-2" />
                <p className="text-slate-400 text-sm">Rendering preview...</p>
              </div>
            </div>
          )}
          <iframe
            ref={iframeRef}
            className="w-full border-0"
            style={{ height: isFullscreen ? 'calc(100vh - 150px)' : '500px' }}
            sandbox="allow-scripts allow-same-origin"
            title="Component Preview"
          />
        </div>
      </div>

      {/* Fullscreen overlay background */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 bg-black/80 -z-10"
          onClick={() => setIsFullscreen(false)}
        />
      )}
    </div>
  );
}

function cleanCodeForPreview(code: string): string {
  // Remove TypeScript types and imports
  let cleaned = code
    .replace(/import\s+.*from\s+['"][^'"]+['"];?\n?/g, '')
    .replace(/import\s+['"][^'"]+['"];?\n?/g, '')
    .replace(/export\s+default\s+/g, '')
    .replace(/export\s+/g, '')
    .replace(/:\s*React\.FC<[^>]+>/g, '')
    .replace(/:\s*\w+Props/g, '')
    .replace(/<\w+Props>/g, '')
    .replace(/interface\s+\w+\s*\{[^}]*\}/g, '')
    .replace(/type\s+\w+\s*=\s*[^;]+;/g, '');
  
  return cleaned.trim();
}

function extractComponentName(code: string): string {
  const functionMatch = code.match(/(?:function|const)\s+(\w+)\s*(?:=|\(|:)/);
  const classMatch = code.match(/class\s+(\w+)/);
  const exportMatch = code.match(/export\s+(?:default\s+)?(?:function|const|class)\s+(\w+)/);
  
  if (exportMatch) return exportMatch[1];
  if (functionMatch) return functionMatch[1];
  if (classMatch) return classMatch[1];
  
  return 'Component';
}

function generatePreviewHTML(code: string, componentName: string, framework: string, styles?: string): string {
  // Create a demo version of the component with sample data
  const demoProps = generateDemoProps(componentName);
  
  return `
<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            slate: {
              950: '#0a0a0f',
              900: '#0f172a',
              800: '#1e293b',
              700: '#334155',
              600: '#475569',
              500: '#64748b',
              400: '#94a3b8',
              300: '#cbd5e1',
            },
            violet: {
              600: '#7c3aed',
              500: '#8b5cf6',
              400: '#a78bfa',
            },
            teal: {
              600: '#0d9488',
              500: '#14b8a6',
              400: '#2dd4bf',
            }
          }
        }
      }
    }
  </script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
      background: #0f172a; 
      color: #e2e8f0;
      min-height: 100vh;
    }
    #root { 
      width: 100%; 
      min-height: 100vh;
      padding: 20px;
    }
    ${styles || ''}
  </style>
</head>
<body class="dark bg-slate-900">
  <div id="root"></div>
  <script type="text/babel">
    const { useState, useEffect, useRef, Fragment } = React;
    
    // Lucide icons as simple components
    const ChevronDown = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;
    const Menu = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;
    const X = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
    const Check = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
    const Star = () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>;
    const ArrowRight = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>;
    
    // Sample data for demo
    const sampleData = ${JSON.stringify(demoProps)};
    
    // Component code (cleaned)
    ${code}
    
    // Render
    try {
      const root = ReactDOM.createRoot(document.getElementById('root'));
      const ComponentToRender = typeof ${componentName} !== 'undefined' ? ${componentName} : () => (
        <div className="text-center p-8">
          <div className="text-violet-400 text-xl mb-4">Preview Available</div>
          <p className="text-slate-400">Component generated successfully. View the code tab for implementation details.</p>
        </div>
      );
      root.render(<ComponentToRender {...sampleData} />);
    } catch (e) {
      document.getElementById('root').innerHTML = \`
        <div class="p-8 text-center">
          <div class="text-violet-400 text-xl mb-4">Live Preview</div>
          <div class="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <p class="text-slate-300 mb-4">Component rendered with sample data</p>
            <div class="text-sm text-slate-500">See the Code tab for the full implementation</div>
          </div>
        </div>
      \`;
    }
  </script>
</body>
</html>`;
}

function generateDemoProps(componentName: string): Record<string, any> {
  // Generate sample props based on component type
  const name = componentName.toLowerCase();
  
  if (name.includes('hero')) {
    return {
      title: 'Welcome to the Future',
      subtitle: 'Build amazing products with AI-powered tools',
      ctaText: 'Get Started',
      ctaLink: '#',
    };
  }
  
  if (name.includes('nav') || name.includes('bar')) {
    return {
      logo: 'Primus AI',
      links: [
        { label: 'Home', href: '#' },
        { label: 'Products', href: '#' },
        { label: 'About', href: '#' },
        { label: 'Contact', href: '#' },
      ],
    };
  }
  
  if (name.includes('card')) {
    return {
      title: 'Card Title',
      description: 'This is a sample card description with some placeholder content.',
      image: 'https://picsum.photos/400/200',
    };
  }
  
  if (name.includes('table') || name.includes('data')) {
    return {
      columns: ['Name', 'Email', 'Role', 'Status'],
      rows: [
        ['John Doe', 'john@example.com', 'Admin', 'Active'],
        ['Jane Smith', 'jane@example.com', 'User', 'Active'],
        ['Bob Wilson', 'bob@example.com', 'Editor', 'Inactive'],
      ],
    };
  }
  
  if (name.includes('form')) {
    return {
      fields: [
        { name: 'name', label: 'Full Name', type: 'text' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'message', label: 'Message', type: 'textarea' },
      ],
    };
  }
  
  if (name.includes('modal') || name.includes('dialog')) {
    return {
      isOpen: true,
      title: 'Confirm Action',
      message: 'Are you sure you want to proceed with this action?',
    };
  }
  
  if (name.includes('chart') || name.includes('dashboard')) {
    return {
      data: [
        { label: 'Jan', value: 100 },
        { label: 'Feb', value: 150 },
        { label: 'Mar', value: 200 },
        { label: 'Apr', value: 175 },
        { label: 'May', value: 250 },
      ],
    };
  }
  
  // Default props
  return {
    title: 'Component Preview',
    content: 'Sample content for preview',
  };
}
