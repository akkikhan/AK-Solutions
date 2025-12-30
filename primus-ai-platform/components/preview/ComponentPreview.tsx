'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface ComponentPreviewProps {
  code: string;
  framework: 'react' | 'vue' | 'svelte' | 'vanilla';
  styles?: string;
  types?: string;
}

export default function ComponentPreview({ code, framework, styles, types }: ComponentPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!iframeRef.current || !code) return;

    const iframe = iframeRef.current;
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

    if (!iframeDoc) return;

    try {
      setIsLoading(true);
      setError(null);

      // Generate HTML based on framework
      let html = '';
      let jsCode = '';

      if (framework === 'react') {
        // For React, we'll use React via CDN and render the component
        html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  ${styles ? `<style>${styles}</style>` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; background: #0f172a; color: #e2e8f0; }
    #root { width: 100%; min-height: 100vh; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel">
    const { useState, useEffect, useRef } = React;
    
    // Extract component code (remove imports and exports)
    ${code.replace(/^import.*$/gm, '').replace(/^export\s+(default\s+)?(function|const|class)\s+/gm, 'const ').replace(/export\s+default\s+/g, '')}
    
    // Render the component
    const root = ReactDOM.createRoot(document.getElementById('root'));
    const ComponentName = ${extractComponentName(code)};
    root.render(React.createElement(ComponentName));
  </script>
</body>
</html>`;
      } else if (framework === 'vue') {
        html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
  ${styles ? `<style>${styles}</style>` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; background: #0f172a; color: #e2e8f0; }
    #app { width: 100%; min-height: 100vh; }
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
    ${code.replace(/^import.*$/gm, '').replace(/^export\s+(default\s+)?/gm, '')}
    
    const { createApp } = Vue;
    const component = ${extractComponentName(code)};
    createApp(component).mount('#app');
  </script>
</body>
</html>`;
      } else if (framework === 'svelte') {
        html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  <script src="https://unpkg.com/svelte@3/index.mjs"></script>
  ${styles ? `<style>${styles}</style>` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; background: #0f172a; color: #e2e8f0; }
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
    // Svelte components need compilation - simplified version
    ${code}
  </script>
</body>
</html>`;
      } else {
        // Vanilla JS
        html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  ${styles ? `<style>${styles}</style>` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; background: #0f172a; color: #e2e8f0; }
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
    ${code}
  </script>
</body>
</html>`;
      }

      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      // Wait for iframe to load
      iframe.onload = () => {
        setIsLoading(false);
      };

      // Timeout fallback
      setTimeout(() => {
        setIsLoading(false);
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to render preview');
      setIsLoading(false);
    }
  }, [code, framework, styles]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 bg-red-900/20 border border-red-500/50 rounded-lg">
        <div className="text-center">
          <p className="text-red-400 mb-2">Preview Error</p>
          <p className="text-sm text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[400px] bg-slate-900 rounded-lg overflow-hidden border border-slate-700">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-10">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
        </div>
      )}
      <iframe
        ref={iframeRef}
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin"
        title="Component Preview"
      />
    </div>
  );
}

function extractComponentName(code: string): string {
  // Try to extract component name from code
  const functionMatch = code.match(/(?:function|const)\s+(\w+)\s*(?:=|\(|{)/);
  const classMatch = code.match(/class\s+(\w+)/);
  const exportMatch = code.match(/export\s+(?:default\s+)?(?:function|const|class)\s+(\w+)/);
  
  if (exportMatch) return exportMatch[1];
  if (functionMatch) return functionMatch[1];
  if (classMatch) return classMatch[1];
  
  // Default fallback
  return 'Component';
}




