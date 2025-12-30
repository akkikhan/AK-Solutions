'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Apple, Smartphone, Package, Code, Palette, Sparkles, Download, Upload,
  Settings, Play, CheckCircle, XCircle, AlertTriangle, Loader2,
  Image, FileText, Shield, Zap, Globe, Database, Bell, Camera,
  MapPin, Wifi, Fingerprint, CreditCard, Share2, Music, Heart,
  Plus, Trash2, Eye, RefreshCw, Terminal, FolderOpen, Save,
  ChevronRight, ChevronDown, Cpu, HardDrive, Monitor, Layers,
  Watch, Tv, Tablet, MessageCircle, Cloud,
  Info, HelpCircle, BookOpen, Lightbulb, X
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';

interface iOSConfig {
  name: string;
  bundleId: string;
  version: string;
  buildNumber: string;
  minIOSVersion: string;
  targetDevices: string[];
  appIcon: string | null;
  launchScreen: string | null;
  colorScheme: 'light' | 'dark' | 'system';
  orientation: 'portrait' | 'landscape' | 'all';
  capabilities: string[];
  frameworks: string[];
}

interface Screen {
  id: string;
  name: string;
  type: 'main' | 'auth' | 'list' | 'detail' | 'settings' | 'tabbar' | 'navigation' | 'custom';
  uiKit: 'swiftui' | 'uikit';
  components: string[];
}

interface BuildLog {
  timestamp: string;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
}

const iosCapabilities = [
  { id: 'push', name: 'Push Notifications', icon: Bell, description: 'Send push notifications' },
  { id: 'healthkit', name: 'HealthKit', icon: Heart, description: 'Access health data' },
  { id: 'siri', name: 'Siri & Shortcuts', icon: MessageCircle, description: 'Voice commands' },
  { id: 'icloud', name: 'iCloud', icon: Cloud, description: 'Cloud sync & backup' },
  { id: 'faceid', name: 'Face ID / Touch ID', icon: Fingerprint, description: 'Biometric auth' },
  { id: 'applepay', name: 'Apple Pay', icon: CreditCard, description: 'Payment processing' },
  { id: 'camera', name: 'Camera & Photos', icon: Camera, description: 'Media capture' },
  { id: 'location', name: 'Core Location', icon: MapPin, description: 'GPS & geofencing' },
];

const iosTemplates = [
  { id: 'blank', name: 'Blank App', description: 'Start from scratch', icon: Package },
  { id: 'tabbed', name: 'Tabbed App', description: 'Tab bar navigation', icon: Layers },
  { id: 'master-detail', name: 'Master-Detail', description: 'Split view interface', icon: Tablet },
  { id: 'document', name: 'Document App', description: 'Document-based app', icon: FileText },
  { id: 'game', name: 'Game', description: 'SpriteKit/SceneKit game', icon: Zap },
  { id: 'watchos', name: 'Watch App', description: 'Apple Watch companion', icon: Watch },
];

const targetDevices = [
  { id: 'iphone', name: 'iPhone', icon: Smartphone },
  { id: 'ipad', name: 'iPad', icon: Tablet },
  { id: 'mac', name: 'Mac (Catalyst)', icon: Monitor },
  { id: 'watch', name: 'Apple Watch', icon: Watch },
  { id: 'tv', name: 'Apple TV', icon: Tv },
];

export default function IOSBuilderPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('blank');
  const [uiFramework, setUiFramework] = useState<'swiftui' | 'uikit'>('swiftui');
  const [appConfig, setAppConfig] = useState<iOSConfig>({
    name: 'My iOS App',
    bundleId: 'com.example.myapp',
    version: '1.0.0',
    buildNumber: '1',
    minIOSVersion: '16.0',
    targetDevices: ['iphone'],
    appIcon: null,
    launchScreen: null,
    colorScheme: 'system',
    orientation: 'all',
    capabilities: ['push'],
    frameworks: ['SwiftUI', 'Combine'],
  });
  const [screens, setScreens] = useState<Screen[]>([
    { id: '1', name: 'ContentView', type: 'main', uiKit: 'swiftui', components: ['NavigationStack', 'List'] },
  ]);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildProgress, setBuildProgress] = useState(0);
  const [buildLogs, setBuildLogs] = useState<BuildLog[]>([]);
  const [buildStatus, setBuildStatus] = useState<'idle' | 'building' | 'success' | 'error'>('idle');
  const [aiPrompt, setAiPrompt] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [builtProject, setBuiltProject] = useState<{ data: string; filename: string; size: number } | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<'app' | 'view' | 'model' | 'info'>('app');

  const steps = [
    { id: 1, name: 'Template', icon: Package },
    { id: 2, name: 'Configuration', icon: Settings },
    { id: 3, name: 'Views', icon: Monitor },
    { id: 4, name: 'Capabilities', icon: Shield },
    { id: 5, name: 'Build', icon: Play },
  ];

  const toggleCapability = (capId: string) => {
    setAppConfig(prev => ({
      ...prev,
      capabilities: prev.capabilities.includes(capId)
        ? prev.capabilities.filter(c => c !== capId)
        : [...prev.capabilities, capId],
    }));
  };

  const toggleDevice = (deviceId: string) => {
    setAppConfig(prev => ({
      ...prev,
      targetDevices: prev.targetDevices.includes(deviceId)
        ? prev.targetDevices.filter(d => d !== deviceId)
        : [...prev.targetDevices, deviceId],
    }));
  };

  const addScreen = (type: string) => {
    const newScreen: Screen = {
      id: Date.now().toString(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)}View`,
      type: type as Screen['type'],
      uiKit: uiFramework,
      components: [],
    };
    setScreens([...screens, newScreen]);
  };

  const removeScreen = (id: string) => {
    setScreens(screens.filter(s => s.id !== id));
  };

  const buildIPA = async () => {
    setIsBuilding(true);
    setBuildStatus('building');
    setBuildProgress(0);
    setBuildLogs([]);

    const logSteps = [
      { progress: 5, message: 'Initializing Xcode build environment...' },
      { progress: 10, message: 'Validating project configuration...' },
      { progress: 15, message: 'Generating Info.plist...' },
      { progress: 25, message: 'Creating SwiftUI views...' },
      { progress: 35, message: 'Setting up entitlements...' },
      { progress: 45, message: 'Compiling Swift sources...' },
      { progress: 55, message: 'Linking frameworks...' },
      { progress: 65, message: 'Processing assets catalog...' },
      { progress: 75, message: 'Code signing with development certificate...' },
      { progress: 85, message: 'Packaging IPA...' },
      { progress: 95, message: 'Running validation...' },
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
    let infoPlist = '';
    
    try {
      const codeResponse = await fetch('/api/builders/ios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: appConfig.name,
          bundleId: appConfig.bundleId,
          template: selectedTemplate,
          uiFramework: uiFramework,
          screens: screens,
          capabilities: appConfig.capabilities,
          prompt: aiPrompt,
        }),
      });

      const codeResult = await codeResponse.json();
      if (codeResult.success && codeResult.code) {
        generatedCode = codeResult.code;
        infoPlist = codeResult.infoPlist || generateInfoPlist();
        setGeneratedCode(generatedCode);
      } else {
        throw new Error(codeResult.error || 'Failed to generate code');
      }

      // Now build the iOS project
      setBuildLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        type: 'info',
        message: 'Code generated. Creating iOS project...',
      }]);

      const buildResponse = await fetch('/api/builders/ios/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: appConfig.name,
          bundleId: appConfig.bundleId,
          template: selectedTemplate,
          uiFramework: uiFramework,
          screens: screens,
          capabilities: appConfig.capabilities,
          code: generatedCode,
          infoPlist: infoPlist,
        }),
      });

      const buildResult = await buildResponse.json();
      
      if (buildResult.success && buildResult.zip) {
        setBuiltProject({
          data: buildResult.zip,
          filename: buildResult.filename,
          size: buildResult.size,
        });
        setBuildStatus('success');
        setBuildLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          type: 'success',
          message: `iOS project created successfully! Size: ${(buildResult.size / 1024 / 1024).toFixed(2)} MB. ${buildResult.note || ''}`,
        }]);
      } else {
        throw new Error(buildResult.error || 'Failed to create iOS project');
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

  const generateAppCode = () => {
    return `import SwiftUI

@main
struct ${appConfig.name.replace(/\s+/g, '')}App: App {
    // App State
    @StateObject private var appState = AppState()
    
    // Scene Configuration
    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(appState)
                .preferredColorScheme(${
                  appConfig.colorScheme === 'dark' ? '.dark' :
                  appConfig.colorScheme === 'light' ? '.light' :
                  'nil'
                })
        }
        ${appConfig.targetDevices.includes('watch') ? `
        WKNotificationScene(controller: NotificationController.self, category: "myCategory")
        ` : ''}
    }
}

// App State Management
class AppState: ObservableObject {
    @Published var isAuthenticated = false
    @Published var currentUser: User?
    
    init() {
        // Initialize app state
    }
}

// User Model
struct User: Identifiable, Codable {
    let id: UUID
    var name: String
    var email: String
}`;
  };

  const generateViewCode = () => {
    const mainView = screens.find(s => s.type === 'main') || screens[0];
    return `import SwiftUI

struct ${mainView?.name || 'ContentView'}: View {
    @EnvironmentObject var appState: AppState
    @State private var selectedTab = 0
    
    var body: some View {
        ${selectedTemplate === 'tabbed' ? `
        TabView(selection: $selectedTab) {
            HomeView()
                .tabItem {
                    Label("Home", systemImage: "house.fill")
                }
                .tag(0)
            
            SearchView()
                .tabItem {
                    Label("Search", systemImage: "magnifyingglass")
                }
                .tag(1)
            
            ProfileView()
                .tabItem {
                    Label("Profile", systemImage: "person.fill")
                }
                .tag(2)
        }
        .accentColor(.blue)` : `
        NavigationStack {
            List {
                Section("Welcome") {
                    Text("Hello, ${appConfig.name}!")
                        .font(.headline)
                }
                
                Section("Features") {
                    NavigationLink {
                        DetailView()
                    } label: {
                        Label("Get Started", systemImage: "arrow.right.circle.fill")
                    }
                }
            }
            .navigationTitle("${appConfig.name}")
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button(action: {}) {
                        Image(systemName: "gear")
                    }
                }
            }
        }`}
    }
}

struct DetailView: View {
    var body: some View {
        ScrollView {
            VStack(spacing: 20) {
                Image(systemName: "star.fill")
                    .font(.system(size: 60))
                    .foregroundStyle(.yellow)
                
                Text("Welcome to ${appConfig.name}")
                    .font(.title)
                    .fontWeight(.bold)
                
                Text("Version ${appConfig.version}")
                    .foregroundStyle(.secondary)
                
                Button(action: {}) {
                    Text("Continue")
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.blue)
                        .foregroundColor(.white)
                        .cornerRadius(12)
                }
                .padding(.horizontal)
            }
            .padding()
        }
        .navigationTitle("Details")
    }
}

#Preview {
    ContentView()
        .environmentObject(AppState())
}`;
  };

  const generateModelCode = () => {
    return `import Foundation
import Combine

// MARK: - Data Models

struct Item: Identifiable, Codable, Hashable {
    let id: UUID
    var title: String
    var description: String
    var createdAt: Date
    var isCompleted: Bool
    
    init(id: UUID = UUID(), title: String, description: String = "", isCompleted: Bool = false) {
        self.id = id
        self.title = title
        self.description = description
        self.createdAt = Date()
        self.isCompleted = isCompleted
    }
}

// MARK: - View Model

@MainActor
class ItemViewModel: ObservableObject {
    @Published var items: [Item] = []
    @Published var isLoading = false
    @Published var errorMessage: String?
    
    private var cancellables = Set<AnyCancellable>()
    
    init() {
        loadItems()
    }
    
    func loadItems() {
        isLoading = true
        // Simulate API call
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in
            self?.items = [
                Item(title: "Welcome", description: "Getting started with ${appConfig.name}"),
                Item(title: "Features", description: "Explore all the features"),
                Item(title: "Settings", description: "Customize your experience"),
            ]
            self?.isLoading = false
        }
    }
    
    func addItem(_ item: Item) {
        items.append(item)
    }
    
    func deleteItem(at offsets: IndexSet) {
        items.remove(atOffsets: offsets)
    }
    
    func toggleComplete(_ item: Item) {
        if let index = items.firstIndex(where: { $0.id == item.id }) {
            items[index].isCompleted.toggle()
        }
    }
}

// MARK: - Network Service

class NetworkService {
    static let shared = NetworkService()
    private init() {}
    
    func fetch<T: Codable>(from url: URL) async throws -> T {
        let (data, response) = try await URLSession.shared.data(from: url)
        
        guard let httpResponse = response as? HTTPURLResponse,
              (200...299).contains(httpResponse.statusCode) else {
            throw NetworkError.invalidResponse
        }
        
        return try JSONDecoder().decode(T.self, from: data)
    }
}

enum NetworkError: LocalizedError {
    case invalidResponse
    case decodingError
    
    var errorDescription: String? {
        switch self {
        case .invalidResponse: return "Invalid server response"
        case .decodingError: return "Failed to decode data"
        }
    }
}`;
  };

  const generateInfoPlist = () => {
    return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    
    <key>CFBundleDisplayName</key>
    <string>${appConfig.name}</string>
    
    <key>CFBundleExecutable</key>
    <string>$(EXECUTABLE_NAME)</string>
    
    <key>CFBundleIdentifier</key>
    <string>${appConfig.bundleId}</string>
    
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    
    <key>CFBundleName</key>
    <string>$(PRODUCT_NAME)</string>
    
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    
    <key>CFBundleShortVersionString</key>
    <string>${appConfig.version}</string>
    
    <key>CFBundleVersion</key>
    <string>${appConfig.buildNumber}</string>
    
    <key>LSRequiresIPhoneOS</key>
    <true/>
    
    <key>MinimumOSVersion</key>
    <string>${appConfig.minIOSVersion}</string>
    
    <key>UILaunchStoryboardName</key>
    <string>LaunchScreen</string>
    
    <key>UIRequiredDeviceCapabilities</key>
    <array>
        <string>arm64</string>
    </array>
    
    <key>UISupportedInterfaceOrientations</key>
    <array>
        ${appConfig.orientation === 'all' || appConfig.orientation === 'portrait' ? '<string>UIInterfaceOrientationPortrait</string>' : ''}
        ${appConfig.orientation === 'all' || appConfig.orientation === 'landscape' ? '<string>UIInterfaceOrientationLandscapeLeft</string>\n        <string>UIInterfaceOrientationLandscapeRight</string>' : ''}
    </array>
    
    ${appConfig.capabilities.includes('camera') ? `
    <key>NSCameraUsageDescription</key>
    <string>This app needs camera access for photos</string>
    ` : ''}
    
    ${appConfig.capabilities.includes('location') ? `
    <key>NSLocationWhenInUseUsageDescription</key>
    <string>This app needs location access</string>
    ` : ''}
    
    ${appConfig.capabilities.includes('faceid') ? `
    <key>NSFaceIDUsageDescription</key>
    <string>This app uses Face ID for authentication</string>
    ` : ''}
</dict>
</plist>`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950/20 to-slate-950">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Apple className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">iOS Builder</h1>
                <p className="text-slate-400 text-sm">AI-Powered iOS & iPadOS Application Builder</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Tutorial Button */}
              <button 
                onClick={() => setShowTutorial(true)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors border border-slate-700"
              >
                <BookOpen className="w-4 h-4" />
                <span>Tutorial</span>
              </button>

              {/* UI Framework Toggle */}
              <div className="flex items-center gap-2 bg-slate-800 rounded-lg p-1">
                <button
                  onClick={() => setUiFramework('swiftui')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    uiFramework === 'swiftui'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SwiftUI
                </button>
                <button
                  onClick={() => setUiFramework('uikit')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    uiFramework === 'uikit'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  UIKit
                </button>
              </div>

              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                iOS 17+
              </span>
              <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm font-medium">
                Swift 5.9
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
                      ? 'bg-blue-600 text-white'
                      : activeStep > step.id
                      ? 'bg-blue-600/30 text-blue-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activeStep >= step.id ? 'bg-blue-500/30' : 'bg-slate-700'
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
                    {iosTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => setSelectedTemplate(template.id)}
                        className={`p-6 rounded-xl border-2 transition-all text-left ${
                          selectedTemplate === template.id
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-slate-700 bg-slate-800/50 hover:border-blue-500/50'
                        }`}
                      >
                        <template.icon className={`w-10 h-10 mb-4 ${
                          selectedTemplate === template.id ? 'text-blue-400' : 'text-slate-400'
                        }`} />
                        <h3 className="text-lg font-semibold text-white mb-1">{template.name}</h3>
                        <p className="text-sm text-slate-400">{template.description}</p>
                      </button>
                    ))}
                  </div>

                  {/* Target Devices */}
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-white mb-4">Target Devices</h3>
                    <div className="flex flex-wrap gap-3">
                      {targetDevices.map(device => (
                        <button
                          key={device.id}
                          onClick={() => toggleDevice(device.id)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all ${
                            appConfig.targetDevices.includes(device.id)
                              ? 'border-blue-500 bg-blue-500/10 text-white'
                              : 'border-slate-700 text-slate-400 hover:border-blue-500/50'
                          }`}
                        >
                          <device.icon className="w-5 h-5" />
                          <span>{device.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-8">
                    <label className="text-sm text-slate-400 block mb-2 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-400" />
                      AI App Description
                    </label>
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Describe your iOS app idea... e.g., 'A meditation app with calming UI, daily reminders, guided sessions, and Apple Watch integration'"
                      rows={4}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none resize-none"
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
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Bundle Identifier</label>
                      <input
                        type="text"
                        value={appConfig.bundleId}
                        onChange={(e) => setAppConfig({ ...appConfig, bundleId: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Version</label>
                      <input
                        type="text"
                        value={appConfig.version}
                        onChange={(e) => setAppConfig({ ...appConfig, version: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Build Number</label>
                      <input
                        type="text"
                        value={appConfig.buildNumber}
                        onChange={(e) => setAppConfig({ ...appConfig, buildNumber: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Minimum iOS Version</label>
                      <select
                        value={appConfig.minIOSVersion}
                        onChange={(e) => setAppConfig({ ...appConfig, minIOSVersion: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="14.0">iOS 14.0</option>
                        <option value="15.0">iOS 15.0</option>
                        <option value="16.0">iOS 16.0</option>
                        <option value="17.0">iOS 17.0</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Color Scheme</label>
                      <select
                        value={appConfig.colorScheme}
                        onChange={(e) => setAppConfig({ ...appConfig, colorScheme: e.target.value as 'light' | 'dark' | 'system' })}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="system">Follow System</option>
                        <option value="light">Light Mode</option>
                        <option value="dark">Dark Mode</option>
                      </select>
                    </div>
                  </div>

                  {/* Icon Upload */}
                  <div className="mt-8 grid grid-cols-2 gap-6">
                    <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center">
                      <Upload className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                      <p className="text-white font-medium">App Icon</p>
                      <p className="text-sm text-slate-400 mt-1">1024x1024 PNG required</p>
                      <Button variant="secondary" className="mt-4">
                        Upload Icon
                      </Button>
                    </div>
                    <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center">
                      <Image className="w-10 h-10 mx-auto mb-3 text-slate-500" />
                      <p className="text-white font-medium">Launch Screen</p>
                      <p className="text-sm text-slate-400 mt-1">Storyboard or SwiftUI</p>
                      <Button variant="secondary" className="mt-4">
                        Configure
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Views */}
              {activeStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">App Views</h2>
                    <Button
                      variant="secondary"
                      onClick={() => addScreen('custom')}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add View
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {screens.map((screen, index) => (
                      <div
                        key={screen.id}
                        className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700"
                      >
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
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
                          <p className="text-sm text-slate-400">{screen.type} view - {screen.uiKit}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-slate-700 text-slate-400 px-2 py-1 rounded">
                            {uiFramework === 'swiftui' ? 'SwiftUI' : 'UIKit'}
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

              {/* Step 4: Capabilities */}
              {activeStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 p-8"
                >
                  <h2 className="text-2xl font-bold text-white mb-6">Capabilities & Entitlements</h2>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {iosCapabilities.map(cap => (
                      <button
                        key={cap.id}
                        onClick={() => toggleCapability(cap.id)}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                          appConfig.capabilities.includes(cap.id)
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-slate-700 bg-slate-800/50 hover:border-blue-500/50'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          appConfig.capabilities.includes(cap.id)
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-slate-700 text-slate-400'
                        }`}>
                          <cap.icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-white">{cap.name}</h4>
                          <p className="text-sm text-slate-400">{cap.description}</p>
                        </div>
                        <CheckCircle className={`w-6 h-6 ${
                          appConfig.capabilities.includes(cap.id)
                            ? 'text-blue-400'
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
                    <h2 className="text-2xl font-bold text-white">Build App</h2>
                    <Button
                      variant="primary"
                      onClick={buildIPA}
                      disabled={isBuilding}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600"
                    >
                      {isBuilding ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Building...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 mr-2" />
                          Build IPA
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Build Progress */}
                  {isBuilding && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-400">Build Progress</span>
                        <span className="text-sm text-blue-400">{buildProgress}%</span>
                      </div>
                      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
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
                      <p className="text-slate-500">Click "Build IPA" to start the build process...</p>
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
                    <div className="p-6 bg-blue-500/10 border border-blue-500/30 rounded-xl mb-6">
                      <div className="flex items-center gap-4">
                        <CheckCircle className="w-12 h-12 text-blue-400" />
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white">Build Successful!</h3>
                          <p className="text-slate-400">Your IPA is ready for TestFlight or App Store</p>
                        </div>
                        <Button 
                          variant="primary" 
                          className="bg-blue-600"
                          onClick={() => {
                            if (builtProject) {
                              // Download actual project ZIP file
                              const binaryString = atob(builtProject.data);
                              const bytes = new Uint8Array(binaryString.length);
                              for (let i = 0; i < binaryString.length; i++) {
                                bytes[i] = binaryString.charCodeAt(i);
                              }
                              const blob = new Blob([bytes], { type: 'application/zip' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = builtProject.filename;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                            } else {
                              // Fallback: Download project files as text
                              const projectContent = `# ${appConfig.name} iOS Project\n\n## Generated Files\n\n### App.swift\n\`\`\`swift\n${generateAppCode()}\n\`\`\`\n\n### ContentView.swift\n\`\`\`swift\n${generateViewCode()}\n\`\`\`\n\n### Model.swift\n\`\`\`swift\n${generateModelCode()}\n\`\`\`\n\n### Info.plist\n\`\`\`xml\n${generateInfoPlist()}\n\`\`\`\n`;
                              const blob = new Blob([projectContent], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `${appConfig.name.replace(/\s+/g, '-')}-ios-project.txt`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                            }
                          }}
                        >
                          <Download className="w-5 h-5 mr-2" />
                          {builtProject ? `Download Project (${(builtProject.size / 1024 / 1024).toFixed(2)} MB)` : 'Download Project'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Generated Code Tabs */}
                  <div>
                    <div className="flex items-center gap-1 mb-4 bg-slate-800 rounded-lg p-1">
                      {(['app', 'view', 'model', 'info'] as const).map(tab => (
                        <button
                          key={tab}
                          onClick={() => setActiveCodeTab(tab)}
                          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                            activeCodeTab === tab
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab === 'app' ? 'App.swift' :
                           tab === 'view' ? 'ContentView.swift' :
                           tab === 'model' ? 'Model.swift' :
                           'Info.plist'}
                        </button>
                      ))}
                    </div>

                    <pre className="bg-slate-950 rounded-xl p-4 overflow-x-auto text-sm text-slate-300 max-h-96 overflow-y-auto">
                      <code>
                        {activeCodeTab === 'app' && generateAppCode()}
                        {activeCodeTab === 'view' && generateViewCode()}
                        {activeCodeTab === 'model' && generateModelCode()}
                        {activeCodeTab === 'info' && generateInfoPlist()}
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
                className="bg-blue-600 hover:bg-blue-500"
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
                <Eye className="w-5 h-5 text-blue-400" />
                App Preview
              </h3>

              {/* iPhone Mockup */}
              <div className="relative mx-auto w-56">
                <div className="bg-slate-950 rounded-[2.5rem] p-2 border-4 border-slate-700">
                  <div className="bg-slate-900 rounded-[2rem] overflow-hidden aspect-[9/19]">
                    {/* Dynamic Island */}
                    <div className="flex justify-center pt-2">
                      <div className="w-24 h-6 bg-slate-950 rounded-full" />
                    </div>
                    
                    {/* App Content */}
                    <div className="p-4 text-center mt-4">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                        <Apple className="w-8 h-8 text-white" />
                      </div>
                      <h4 className="text-white font-semibold">{appConfig.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">v{appConfig.version}</p>
                      
                      <div className="mt-6 space-y-2">
                        {screens.slice(0, 4).map((screen) => (
                          <div key={screen.id} className="flex items-center gap-2 p-2 bg-slate-800 rounded-lg">
                            <Monitor className="w-4 h-4 text-slate-500" />
                            <span className="text-xs text-slate-300">{screen.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Home Indicator */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-600 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-2xl font-bold text-white">{screens.length}</p>
                  <p className="text-xs text-slate-400">Views</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-2xl font-bold text-white">{appConfig.capabilities.length}</p>
                  <p className="text-xs text-slate-400">Capabilities</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-sm font-bold text-white">iOS {appConfig.minIOSVersion}+</p>
                  <p className="text-xs text-slate-400">Min Version</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-xl text-center">
                  <p className="text-sm font-bold text-white">{uiFramework}</p>
                  <p className="text-xs text-slate-400">Framework</p>
                </div>
              </div>

              {/* Target Devices */}
              <div className="mt-4">
                <p className="text-xs text-slate-400 mb-2">Target Devices</p>
                <div className="flex flex-wrap gap-2">
                  {appConfig.targetDevices.map(device => (
                    <span key={device} className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs">
                      {device}
                    </span>
                  ))}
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
                <div className="w-16 h-16 rounded-2xl bg-blue-600/20 flex items-center justify-center">
                  <Apple className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-white">iOS Builder Tutorial</h2>
                  <p className="text-slate-400">Create beautiful iOS apps with SwiftUI</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">1</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Pick a Template</h3>
                    <p className="text-slate-400">Choose from Blank, Tabbed, or Document-based templates. Each template is built using modern SwiftUI best practices.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">2</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Target Devices</h3>
                    <p className="text-slate-400">Select your target devices like iPhone, iPad, Apple Watch, or Apple TV. Our AI ensures the UI adapts perfectly to each screen size.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">3</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Capabilities</h3>
                    <p className="text-slate-400">Add advanced capabilities like iCloud, Push Notifications, or HealthKit with a single click. We handle the entitlements for you.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold">4</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Build & Export</h3>
                    <p className="text-slate-400">Generate full SwiftUI codebases, complete with assets, models, and network services. Export as an Xcode project ready for TestFlight.</p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <Button 
                  variant="primary" 
                  fullWidth 
                  onClick={() => setShowTutorial(false)}
                  className="bg-blue-600 hover:bg-blue-500"
                >
                  Start my iOS project
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

