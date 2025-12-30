import { NextRequest, NextResponse } from 'next/server';
import { generateWithOllama } from '@/lib/services/ollama';

export const maxDuration = 300;

interface iOSRequest {
  name: string;
  bundleId: string;
  template: string;
  uiFramework: string;
  screens: any[];
  capabilities: string[];
  prompt: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: iOSRequest = await request.json();
    const { name, bundleId, template, uiFramework, screens, capabilities, prompt } = body;

    if (!name || !bundleId) {
      return NextResponse.json(
        { success: false, error: 'App name and bundle ID are required' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an expert iOS developer using ${uiFramework === 'swiftui' ? 'SwiftUI' : 'UIKit'} and Swift.
Generate production-ready iOS app code with:
- Modern Swift patterns
- ${uiFramework === 'swiftui' ? 'SwiftUI declarative UI' : 'UIKit programmatic UI'}
- Combine framework for reactive programming
- Proper error handling
- Swift best practices
- iOS design guidelines`;

    const fullPrompt = `Generate iOS app code for: ${name}
Bundle ID: ${bundleId}
Template: ${template}
UI Framework: ${uiFramework}
Screens: ${screens.map(s => s.name).join(', ')}
Capabilities: ${capabilities.join(', ')}
Additional: ${prompt}

Provide:
1. App.swift (main app file)
2. ContentView.swift (main view)
3. ViewModels using Combine
4. Info.plist configuration
5. Model structures`;

    const code = await generateWithOllama('deepseek-coder:6.7b', `${systemPrompt}\n\n${fullPrompt}`, {
      temperature: 0.2,
      num_predict: 4096,
    });

    return NextResponse.json({
      success: true,
      code,
      infoPlist: generateInfoPlist(name, bundleId, capabilities),
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate iOS code';
    console.error('Error generating iOS code:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

function generateInfoPlist(name: string, bundleId: string, capabilities: string[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDisplayName</key>
    <string>${name}</string>
    <key>CFBundleIdentifier</key>
    <string>${bundleId}</string>
</dict>
</plist>`;
}

