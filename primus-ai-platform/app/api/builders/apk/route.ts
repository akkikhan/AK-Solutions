import { NextRequest, NextResponse } from 'next/server';
import { generateWithOllama } from '@/lib/services/ollama';

export const maxDuration = 300;

interface APKRequest {
  name: string;
  packageName: string;
  template: string;
  screens: any[];
  permissions: string[];
  prompt: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: APKRequest = await request.json();
    const { name, packageName, template, screens, permissions, prompt } = body;

    if (!name || !packageName) {
      return NextResponse.json(
        { success: false, error: 'App name and package name are required' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an expert Android developer using Kotlin and Jetpack Compose.
Generate production-ready Android app code with:
- Modern Android architecture (MVVM)
- Jetpack Compose UI
- Proper error handling
- Material Design 3
- Kotlin best practices
- Proper resource management`;

    const fullPrompt = `Generate Android app code for: ${name}
Package: ${packageName}
Template: ${template}
Screens: ${screens.map(s => s.name).join(', ')}
Permissions: ${permissions.join(', ')}
Additional: ${prompt}

Provide:
1. AndroidManifest.xml
2. MainActivity.kt (Jetpack Compose)
3. build.gradle.kts dependencies
4. ViewModels and State management
5. Navigation setup`;

    const code = await generateWithOllama('deepseek-coder:6.7b', `${systemPrompt}\n\n${fullPrompt}`, {
      temperature: 0.2,
      num_predict: 4096,
    });

    return NextResponse.json({
      success: true,
      code,
      manifest: generateManifest(name, packageName, screens, permissions),
      gradle: generateGradle(packageName),
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate APK code';
    console.error('Error generating APK:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

function generateManifest(name: string, packageName: string, screens: any[], permissions: string[]): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${packageName}">
${permissions.map(p => `    <uses-permission android:name="android.permission.${p}" />`).join('\n')}
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="${name}"
        android:theme="@style/Theme.App">
${screens.map(s => `        <activity android:name=".${s.name}" ${s.type === 'main' ? 'android:exported="true"' : ''} />`).join('\n')}
    </application>
</manifest>`;
}

function generateGradle(packageName: string): string {
  return `plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
}

android {
    namespace '${packageName}'
    compileSdk 34
    defaultConfig {
        applicationId "${packageName}"
        minSdk 21
        targetSdk 34
    }
}`;
}

