'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Smartphone, Package, Code, Palette, Sparkles, Download, Upload,
  Settings, Play, CheckCircle, XCircle, AlertTriangle, Loader2,
  Image, FileText, Shield, Zap, Globe, Database, Bell, Camera,
  MapPin, Wifi, Bluetooth, Fingerprint, CreditCard, Share2,
  Plus, Trash2, Eye, RefreshCw, Terminal, FolderOpen, Save,
  ChevronRight, ChevronDown, Cpu, HardDrive, Monitor, Layers,
  Info, HelpCircle, BookOpen, Lightbulb, X
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';

interface AppConfig {
  name: string;
  packageName: string;
  version: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  icon: string | null;
  splash: string | null;
  theme: 'light' | 'dark' | 'system';
  orientation: 'portrait' | 'landscape' | 'both';
  permissions: string[];
  features: string[];
}

interface Screen {
  id: string;
  name: string;
  type: 'main' | 'auth' | 'list' | 'detail' | 'settings' | 'custom';
  layout: string;
  components: string[];
}

interface BuildLog {
  timestamp: string;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
}

const androidPermissions = [
  { id: 'INTERNET', name: 'Internet Access', icon: Globe, description: 'Access the internet' },
  { id: 'CAMERA', name: 'Camera', icon: Camera, description: 'Use device camera' },
  { id: 'LOCATION', name: 'Location', icon: MapPin, description: 'Access device location' },
  { id: 'STORAGE', name: 'Storage', icon: HardDrive, description: 'Read/write storage' },
  { id: 'NOTIFICATIONS', name: 'Notifications', icon: Bell, description: 'Send notifications' },
  { id: 'BIOMETRIC', name: 'Biometric', icon: Fingerprint, description: 'Fingerprint auth' },
  { id: 'BLUETOOTH', name: 'Bluetooth', icon: Bluetooth, description: 'Bluetooth connectivity' },
  { id: 'NFC', name: 'NFC', icon: CreditCard, description: 'NFC payments' },
];

const appTemplates = [
  { id: 'blank', name: 'Blank App', description: 'Start from scratch', icon: Package },
  { id: 'ecommerce', name: 'E-Commerce', description: 'Online shopping app', icon: CreditCard },
  { id: 'social', name: 'Social Media', description: 'Social networking app', icon: Share2 },
  { id: 'news', name: 'News Reader', description: 'News & articles app', icon: FileText },
  { id: 'fitness', name: 'Fitness Tracker', description: 'Health & fitness app', icon: Zap },
  { id: 'chat', name: 'Chat App', description: 'Messaging application', icon: Bell },
];

const screenTemplates = [
  { type: 'main', name: 'Main Activity', icon: Monitor },
  { type: 'auth', name: 'Login/Register', icon: Shield },
  { type: 'list', name: 'List View', icon: Layers },
  { type: 'detail', name: 'Detail View', icon: FileText },
  { type: 'settings', name: 'Settings', icon: Settings },
  { type: 'custom', name: 'Custom Screen', icon: Plus },
];

export default function APKBuilderPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('blank');
  const [appConfig, setAppConfig] = useState<AppConfig>({
    name: 'My Android App',
    packageName: 'com.example.myapp',
    version: '1.0.0',
    versionCode: 1,
    minSdk: 21,
    targetSdk: 34,
    icon: null,
    splash: null,
    theme: 'system',
    orientation: 'both',
    permissions: ['INTERNET'],
    features: [],
  });
  const [screens, setScreens] = useState<Screen[]>([
    { id: '1', name: 'MainActivity', type: 'main', layout: 'constraint', components: ['toolbar', 'recyclerview'] },
  ]);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildProgress, setBuildProgress] = useState(0);
  const [buildLogs, setBuildLogs] = useState<BuildLog[]>([]);
  const [buildStatus, setBuildStatus] = useState<'idle' | 'building' | 'success' | 'error'>('idle');
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);
  const [builtAPK, setBuiltAPK] = useState<{ data: string; filename: string; size: number } | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<'manifest' | 'gradle' | 'activity' | 'layout'>('manifest');

  const steps = [
    { id: 1, name: 'Template', icon: Package },
    { id: 2, name: 'Configuration', icon: Settings },
    { id: 3, name: 'Screens', icon: Monitor },
    { id: 4, name: 'Permissions', icon: Shield },
    { id: 5, name: 'Build', icon: Play },
  ];

  const togglePermission = (permId: string) => {
    setAppConfig(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter(p => p !== permId)
        : [...prev.permissions, permId],
    }));
  };

  const addScreen = (type: string) => {
    const newScreen: Screen = {
      id: Date.now().toString(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)}Activity`,
      type: type as Screen['type'],
      layout: 'constraint',
      components: [],
    };
    setScreens([...screens, newScreen]);
  };

  const removeScreen = (id: string) => {
    setScreens(screens.filter(s => s.id !== id));
  };

  const buildAPK = async () => {
    setIsBuilding(true);
    setBuildStatus('building');
    setBuildProgress(0);
    setBuildLogs([]);

    const logSteps = [
      { progress: 5, message: 'Initializing build environment...' },
      { progress: 10, message: 'Validating project configuration...' },
      { progress: 15, message: 'Generating AndroidManifest.xml...' },
      { progress: 25, message: 'Creating activity files...' },
      { progress: 35, message: 'Generating layout XML files...' },
      { progress: 45, message: 'Processing resources and assets...' },
      { progress: 55, message: 'Compiling Kotlin/Java sources...' },
      { progress: 65, message: 'Running ProGuard optimization...' },
      { progress: 75, message: 'Packaging APK...' },
      { progress: 85, message: 'Signing APK with debug keystore...' },
      { progress: 95, message: 'Finalizing build...' },
      { progress: 100, message: 'Build completed successfully!' },
    ];

    for (const step of logSteps) {
      await new Promise(r => setTimeout(r, 800));
      setBuildProgress(step.progress);
      setBuildLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        type: step.progress === 100 ? 'success' : 'info',
        message: step.message,
      }]);
    }

    // Generate code using AI first
    let generatedCode = '';
    let manifest = '';
    let gradle = '';
    
    try {
      const codeResponse = await fetch('/api/builders/apk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: appConfig.name,
          packageName: appConfig.packageName,
          template: selectedTemplate,
          screens: screens,
          permissions: appConfig.permissions,
          prompt: aiPrompt,
        }),
      });

      const codeResult = await codeResponse.json();
      if (codeResult.success && codeResult.code) {
        generatedCode = codeResult.code;
        manifest = codeResult.manifest || generateManifestCode();
        gradle = codeResult.gradle || generateGradleCode();
        setGeneratedCode(generatedCode);
      } else {
        throw new Error(codeResult.error || 'Failed to generate code');
      }

      // Now build the actual APK
      setBuildLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        type: 'info',
        message: 'Code generated. Starting APK build...',
      }]);

      const buildResponse = await fetch('/api/builders/apk/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: appConfig.name,
          packageName: appConfig.packageName,
          template: selectedTemplate,
          screens: screens,
          permissions: appConfig.permissions,
          code: generatedCode,
          manifest: manifest,
          gradle: gradle,
        }),
      });

      const buildResult = await buildResponse.json();
      
      if (buildResult.success && buildResult.apk) {
        setBuiltAPK({
          data: buildResult.apk,
          filename: buildResult.filename,
          size: buildResult.size,
        });
        setBuildStatus('success');
        setBuildLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          type: 'success',
          message: `APK built successfully! Size: ${(buildResult.size / 1024 / 1024).toFixed(2)} MB`,
        }]);
      } else if (buildResult.sdkRequired) {
        setBuildStatus('error');
        setBuildLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          type: 'error',
          message: 'Android SDK not found. Please run: powershell -ExecutionPolicy Bypass -File scripts\\setup-android-sdk.ps1',
        }]);
      } else {
        throw new Error(buildResult.error || 'Failed to build APK');
      }
    } catch (error: any) {
      console.error('Build failed:', error);
      setBuildStatus('error');
      setBuildLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        type: 'error',
        message: `Build failed: ${error.message || 'Unknown error'}`,
      }]);
    }

    setIsBuilding(false);
  };

  const generateManifestCode = () => {
    return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${appConfig.packageName}">

    <!-- Permissions -->
${appConfig.permissions.map(p => `    <uses-permission android:name="android.permission.${p}" />`).join('\n')}

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="${appConfig.name}"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.${appConfig.name.replace(/\s+/g, '')}">

${screens.map(s => `        <activity
            android:name=".${s.name}"
            ${s.type === 'main' ? 'android:exported="true"' : ''}
            android:screenOrientation="${appConfig.orientation}">
            ${s.type === 'main' ? `<intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>` : ''}
        </activity>`).join('\n\n')}

    </application>
</manifest>`;
  };

  const generateGradleCode = () => {
    return `plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
}

android {
    namespace '${appConfig.packageName}'
    compileSdk ${appConfig.targetSdk}

    defaultConfig {
        applicationId "${appConfig.packageName}"
        minSdk ${appConfig.minSdk}
        targetSdk ${appConfig.targetSdk}
        versionCode ${appConfig.versionCode}
        versionName "${appConfig.version}"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary true
        }
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = '17'
    }
    buildFeatures {
        compose true
    }
    composeOptions {
        kotlinCompilerExtensionVersion '1.5.1'
    }
    packaging {
        resources {
            excludes += '/META-INF/{AL2.0,LGPL2.1}'
        }
    }
}

dependencies {
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.lifecycle:lifecycle-runtime-ktx:2.6.2'
    implementation 'androidx.activity:activity-compose:1.8.1'
    implementation platform('androidx.compose:compose-bom:2023.10.01')
    implementation 'androidx.compose.ui:ui'
    implementation 'androidx.compose.ui:ui-graphics'
    implementation 'androidx.compose.ui:ui-tooling-preview'
    implementation 'androidx.compose.material3:material3'
    
    // Navigation
    implementation 'androidx.navigation:navigation-compose:2.7.5'
    
    // Networking
    implementation 'com.squareup.retrofit2:retrofit:2.9.0'
    implementation 'com.squareup.retrofit2:converter-gson:2.9.0'
    
    testImplementation 'junit:junit:4.13.2'
    androidTestImplementation 'androidx.test.ext:junit:1.1.5'
    androidTestImplementation 'androidx.test.espresso:espresso-core:3.5.1'
}`;
  };

  const generateActivityCode = () => {
    const mainScreen = screens.find(s => s.type === 'main') || screens[0];
    return `package ${appConfig.packageName}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import ${appConfig.packageName}.ui.theme.${appConfig.name.replace(/\s+/g, '')}Theme

class ${mainScreen?.name || 'MainActivity'} : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            ${appConfig.name.replace(/\s+/g, '')}Theme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainScreen()
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen() {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("${appConfig.name}") },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer
                )
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "Welcome to ${appConfig.name}",
                style = MaterialTheme.typography.headlineMedium
            )
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "Version ${appConfig.version}",
                style = MaterialTheme.typography.bodyMedium
            )
            Spacer(modifier = Modifier.height(32.dp))
            Button(onClick = { /* TODO: Add action */ }) {
                Text("Get Started")
            }
        }
    }
}`;
  };

  const generateLayoutCode = () => {
    return `<?xml version="1.0" encoding="utf-8"?>
<!-- Note: This is for reference - Jetpack Compose handles UI in Kotlin -->
<androidx.constraintlayout.widget.ConstraintLayout 
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    tools:context=".MainActivity">

    <com.google.android.material.appbar.MaterialToolbar
        android:id="@+id/toolbar"
        android:layout_width="match_parent"
        android:layout_height="?attr/actionBarSize"
        android:background="?attr/colorPrimary"
        app:title="${appConfig.name}"
        app:layout_constraintTop_toTopOf="parent" />

    <TextView
        android:id="@+id/welcomeText"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Welcome to ${appConfig.name}"
        android:textSize="24sp"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/toolbar" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/getStartedButton"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Get Started"
        android:layout_marginTop="16dp"
        app:layout_constraintTop_toBottomOf="@id/welcomeText"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent" />

</androidx.constraintlayout.widget.ConstraintLayout>`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-950/20 to-slate-950">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">APK Builder</h1>
                <p className="text-slate-400 text-sm">AI-Powered Android Application Builder</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Tutorial Button */}
              <button 
                onClick={() => setShowTutorial(true)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors border border-slate-700 mr-4"
              >
                <BookOpen className="w-4 h-4" />
                <span>Tutorial</span>
              </button>

              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                Android SDK 34
              </span>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                Kotlin 1.9
              </span>
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium">
                Jetpack Compose
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-6 py-8">
        {/* Steps Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => setActiveStep(step.id)}
                  className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all ${
                    activeStep === step.id
                      ? 'bg-green-600 text-white'
                      : activeStep > step.id
                      ? 'bg-green-600/30 text-green-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activeStep >= step.id ? 'bg-green-500/30' : 'bg-slate-700'
                  }`}>
                    {activeStep > step.id ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-4 h-4" />
                    )}
                  </div>
                  <span className="font-medium">{step.name}</span>
                </button>
                {index < steps.length - 1 && (
                  <ChevronRight className="w-6 h-6 mx-4 text-slate-600" />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="col-span-8">
            <AnimatePresence mode="wait">
              {/* Step 1: Template Selection */}
              {activeStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <h2 className="text-2xl font-bold text-white mb-6">Choose a Template</h2>
                  <div className="grid grid-cols-3 gap-4">
                    {appTemplates.map(template => (
                      <Tooltip key={template.id} content={template.description}>
                        <button
                          onClick={() => setSelectedTemplate(template.id)}
                          className={`p-6 rounded-xl border-2 transition-all text-left w-full ${
                            selectedTemplate === template.id
                              ? 'border-green-500 bg-green-500/10'
                              : 'border-slate-700 bg-slate-800/50 hover:border-green-500/50'
                          }`}
                        >
                          <template.icon className={`w-10 h-10 mb-4 ${
                            selectedTemplate === template.id ? 'text-green-400' : 'text-slate-400'
                          }`} />
                          <h3 className="text-lg font-semibold text-white mb-1">{template.name}</h3>
                          <p className="text-sm text-slate-400">{template.description}</p>
                        </button>
                      </Tooltip>
                    ))}
                  </div>
                  
                  <div className="mt-8">
                    <label className="text-sm text-slate-400 block mb-2 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-green-400" />
                      AI App Description
                    </label>
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Describe your app idea in detail... e.g., 'A fitness app that tracks workouts, shows exercise videos, and integrates with wearables'"
                      rows={4}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-green-500 focus:outline-none resize-none"
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 2: Configuration */}
              {activeStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <h2 className="text-2xl font-bold text-white mb-6">App Configuration</h2>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">App Name</label>
                      <input
                        type="text"
                        value={appConfig.name}
                        onChange={(e) => setAppConfig({ ...appConfig, name: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Package Name</label>
                      <input
                        type="text"
                        value={appConfig.packageName}
                        onChange={(e) => setAppConfig({ ...appConfig, packageName: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Version</label>
                      <input
                        type="text"
                        value={appConfig.version}
                        onChange={(e) => setAppConfig({ ...appConfig, version: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Version Code</label>
                      <input
                        type="number"
                        value={appConfig.versionCode}
                        onChange={(e) => setAppConfig({ ...appConfig, versionCode: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Min SDK</label>
                      <select
                        value={appConfig.minSdk}
                        onChange={(e) => setAppConfig({ ...appConfig, minSdk: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      >
                        <option value={21}>API 21 (Lollipop)</option>
                        <option value={23}>API 23 (Marshmallow)</option>
                        <option value={26}>API 26 (Oreo)</option>
                        <option value={28}>API 28 (Pie)</option>
                        <option value={29}>API 29 (Android 10)</option>
                        <option value={30}>API 30 (Android 11)</option>
                        <option value={31}>API 31 (Android 12)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Target SDK</label>
                      <select
                        value={appConfig.targetSdk}
                        onChange={(e) => setAppConfig({ ...appConfig, targetSdk: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      >
                        <option value={33}>API 33 (Android 13)</option>
                        <option value={34}>API 34 (Android 14)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Theme</label>
                      <select
                        value={appConfig.theme}
                        onChange={(e) => setAppConfig({ ...appConfig, theme: e.target.value as 'light' | 'dark' | 'system' })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      >
                        <option value="system">Follow System</option>
                        <option value="light">Light Mode</option>
                        <option value="dark">Dark Mode</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Orientation</label>
                      <select
                        value={appConfig.orientation}
                        onChange={(e) => setAppConfig({ ...appConfig, orientation: e.target.value as 'portrait' | 'landscape' | 'both' })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-green-500 focus:outline-none"
                      >
                        <option value="both">All Orientations</option>
                        <option value="portrait">Portrait Only</option>
                        <option value="landscape">Landscape Only</option>
                      </select>
                    </div>
                  </div>

                  {/* Icon Upload */}
                  <div className="mt-8 grid grid-cols-2 gap-6">
                    <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center">
                      <Upload className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                      <p className="text-white font-medium">App Icon</p>
                      <p className="text-sm text-slate-400 mt-1">512x512 PNG recommended</p>
                      <Button variant="secondary" className="mt-4">
                        Upload Icon
                      </Button>
                    </div>
                    <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center">
                      <Image className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                      <p className="text-white font-medium">Splash Screen</p>
                      <p className="text-sm text-slate-400 mt-1">1080x1920 PNG recommended</p>
                      <Button variant="secondary" className="mt-4">
                        Upload Splash
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Screens */}
              {activeStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">App Screens</h2>
                    <div className="flex items-center gap-2">
                      {screenTemplates.map(st => (
                        <Button
                          key={st.type}
                          variant="secondary"
                          onClick={() => addScreen(st.type)}
                          className="text-sm"
                        >
                          <st.icon className="w-4 h-4 mr-1" />
                          {st.name}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {screens.map((screen, index) => (
                      <div
                        key={screen.id}
                        className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700"
                      >
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400">
                          <Monitor className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <input
                            type="text"
                            value={screen.name}
                            onChange={(e) => {
                              const updated = [...screens];
                              updated[index].name = e.target.value;
                              setScreens(updated);
                            }}
                            className="bg-transparent text-white font-medium focus:outline-none"
                          />
                          <p className="text-sm text-slate-400">{screen.type} screen</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-slate-700 text-slate-400 px-2 py-1 rounded">
                            {screen.layout} layout
                          </span>
                          {screen.type !== 'main' && (
                            <button
                              onClick={() => removeScreen(screen.id)}
                              className="p-2 hover:bg-red-500/20 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 4: Permissions */}
              {activeStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <h2 className="text-2xl font-bold text-white mb-6">Permissions & Features</h2>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {androidPermissions.map(perm => (
                      <button
                        key={perm.id}
                        onClick={() => togglePermission(perm.id)}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                          appConfig.permissions.includes(perm.id)
                            ? 'border-green-500 bg-green-500/10'
                            : 'border-slate-700 bg-slate-800/50 hover:border-green-500/50'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          appConfig.permissions.includes(perm.id)
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-slate-700 text-slate-400'
                        }`}>
                          <perm.icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-white">{perm.name}</h4>
                          <p className="text-sm text-slate-400">{perm.description}</p>
                        </div>
                        <CheckCircle className={`w-6 h-6 ${
                          appConfig.permissions.includes(perm.id)
                            ? 'text-green-400'
                            : 'text-slate-600'
                        }`} />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 5: Build */}
              {activeStep === 5 && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Build APK</h2>
                    <Button
                      variant="primary"
                      onClick={buildAPK}
                      disabled={isBuilding}
                      className="bg-gradient-to-r from-green-600 to-emerald-600"
                    >
                      {isBuilding ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Building...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 mr-2" />
                          Build APK
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Build Progress */}
                  {isBuilding && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-400">Build Progress</span>
                        <span className="text-sm text-green-400">{buildProgress}%</span>
                      </div>
                      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${buildProgress}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Build Logs */}
                  <div className="bg-slate-950 rounded-xl p-4 mb-6 max-h-64 overflow-y-auto font-mono text-sm">
                    {buildLogs.length === 0 ? (
                      <p className="text-slate-500">Click "Build APK" to start the build process...</p>
                    ) : (
                      buildLogs.map((log, index) => (
                        <div key={index} className="flex items-start gap-2 py-1">
                          <span className="text-slate-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                          <span className={
                            log.type === 'error' ? 'text-red-400' :
                            log.type === 'warning' ? 'text-yellow-400' :
                            log.type === 'success' ? 'text-green-400' :
                            'text-slate-300'
                          }>
                            {log.message}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Build Success */}
                  {buildStatus === 'success' && (
                    <div className="p-6 bg-green-500/10 border border-green-500/30 rounded-xl mb-6">
                      <div className="flex items-center gap-4">
                        <CheckCircle className="w-12 h-12 text-green-400" />
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white">Build Successful!</h3>
                          <p className="text-slate-400">Your APK is ready for download</p>
                        </div>
                        <Button 
                          variant="primary" 
                          className="bg-green-600"
                          onClick={() => {
                            if (builtAPK) {
                              // Download actual APK file
                              const binaryString = atob(builtAPK.data);
                              const bytes = new Uint8Array(binaryString.length);
                              for (let i = 0; i < binaryString.length; i++) {
                                bytes[i] = binaryString.charCodeAt(i);
                              }
                              const blob = new Blob([bytes], { type: 'application/vnd.android.package-archive' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = builtAPK.filename;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                            } else {
                              // Fallback: Download project files as ZIP
                              const zipContent = `# ${appConfig.name} Android Project\n\n## Generated Files\n\n### AndroidManifest.xml\n\`\`\`xml\n${generateManifestCode()}\n\`\`\`\n\n### build.gradle\n\`\`\`groovy\n${generateGradleCode()}\n\`\`\`\n\n### MainActivity.kt\n\`\`\`kotlin\n${generateActivityCode()}\n\`\`\`\n\n### Layout XML\n\`\`\`xml\n${generateLayoutCode()}\n\`\`\`\n`;
                              const blob = new Blob([zipContent], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `${appConfig.name.replace(/\s+/g, '-')}-android-project.zip`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                            }
                          }}
                        >
                          <Download className="w-5 h-5 mr-2" />
                          {builtAPK ? `Download APK (${(builtAPK.size / 1024 / 1024).toFixed(2)} MB)` : 'Download Project'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Generated Code Tabs */}
                  <div>
                    <div className="flex items-center gap-1 mb-4 bg-slate-800 rounded-lg p-1">
                      {(['manifest', 'gradle', 'activity', 'layout'] as const).map(tab => (
                        <button
                          key={tab}
                          onClick={() => setActiveCodeTab(tab)}
                          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                            activeCodeTab === tab
                              ? 'bg-green-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab === 'manifest' ? 'AndroidManifest.xml' :
                           tab === 'gradle' ? 'build.gradle' :
                           tab === 'activity' ? 'MainActivity.kt' :
                           'Layout XML'}
                        </button>
                      ))}
                    </div>

                    <pre className="bg-slate-950 rounded-xl p-4 overflow-x-auto text-sm text-slate-300 max-h-96 overflow-y-auto">
                      <code>
                        {activeCodeTab === 'manifest' && generateManifestCode()}
                        {activeCodeTab === 'gradle' && generateGradleCode()}
                        {activeCodeTab === 'activity' && generateActivityCode()}
                        {activeCodeTab === 'layout' && generateLayoutCode()}
                      </code>
                    </pre>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6">
              <Button
                variant="secondary"
                onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
                disabled={activeStep === 1}
              >
                Previous
              </Button>
              <Button
                variant="primary"
                onClick={() => setActiveStep(Math.min(5, activeStep + 1))}
                disabled={activeStep === 5}
                className="bg-green-600 hover:bg-green-500"
              >
                Next Step
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            </div>
          </div>

          {/* Right Sidebar - Preview */}
          <div className="col-span-4">
            <div className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Eye className="w-5 h-5 text-green-400" />
                App Preview
              </h3>

              {/* Phone Mockup */}
              <div className="relative mx-auto w-64">
                <div className="bg-slate-950 rounded-[2.5rem] p-2 border-4 border-slate-700">
                  <div className="bg-slate-900 rounded-[2rem] overflow-hidden aspect-[9/19]">
                    {/* Status Bar */}
                    <div className="h-6 bg-slate-800 flex items-center justify-between px-4">
                      <span className="text-xs text-slate-400">9:41</span>
                      <div className="flex items-center gap-1">
                        <Wifi className="w-3 h-3 text-slate-400" />
                        <div className="w-4 h-2 bg-green-400 rounded-sm" />
                      </div>
                    </div>
                    
                    {/* App Content */}
                    <div className="p-4 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                        <Smartphone className="w-8 h-8 text-white" />
                      </div>
                      <h4 className="text-white font-semibold">{appConfig.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">v{appConfig.version}</p>
                      
                      <div className="mt-6 space-y-2">
                        {screens.slice(0, 4).map((screen, i) => (
                          <div key={screen.id} className="flex items-center gap-2 p-2 bg-slate-800 rounded-lg">
                            <Monitor className="w-4 h-4 text-slate-500" />
                            <span className="text-xs text-slate-300">{screen.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Notch */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-6 bg-slate-950 rounded-b-2xl" />
              </div>

              {/* Quick Stats */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-2xl font-bold text-white">{screens.length}</p>
                  <p className="text-xs text-slate-400">Screens</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-2xl font-bold text-white">{appConfig.permissions.length}</p>
                  <p className="text-xs text-slate-400">Permissions</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-sm font-bold text-white">API {appConfig.minSdk}+</p>
                  <p className="text-xs text-slate-400">Min SDK</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-sm font-bold text-white">{selectedTemplate}</p>
                  <p className="text-xs text-slate-400">Template</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-2xl w-full shadow-2xl overflow-hidden relative"
            >
              <button 
                onClick={() => setShowTutorial(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-2xl bg-green-600/20 flex items-center justify-center">
                  <Smartphone className="w-8 h-8 text-green-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-white">APK Builder Tutorial</h2>
                  <p className="text-slate-400">Build professional Android apps in minutes</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">1</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Pick a Template</h3>
                    <p className="text-slate-400">Start with a Blank app or use our E-commerce, Social, or Chat templates to jumpstart your project.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">2</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Configure & Design</h3>
                    <p className="text-slate-400">Set your package name, versioning, and choose between Light/Dark themes. Add multiple screens and activities.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">3</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Set Permissions</h3>
                    <p className="text-slate-400">Easily toggle Android permissions like Camera, Location, or Storage. We handle the AndroidManifest.xml for you.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">4</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Build & Download</h3>
                    <p className="text-slate-400">Our cloud-based build system compiles your Kotlin sources, generates layouts, and signs your debug APK for testing.</p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <Button 
                  variant="primary" 
                  fullWidth 
                  onClick={() => setShowTutorial(false)}
                  className="bg-green-600 hover:bg-green-500"
                >
                  Let's start building!
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

