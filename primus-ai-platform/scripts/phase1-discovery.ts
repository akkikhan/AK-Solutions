// PRIMUS-SOLUTION: Enterprise Testing Framework
// Phase 1: Repository Analysis & Tool Discovery

import connectToDatabase from '../lib/db';
import App from '../lib/models/App';
import * as fs from 'fs/promises';
import * as path from 'path';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:33389';
const TEST_RESULTS_DIR = path.join(process.cwd(), '..', '_test-results');

interface ToolConfig {
  name: string;
  slug: string;
  type: 'image' | 'video' | 'audio' | 'text' | 'agent' | 'builder' | 'other';
  category: string;
  models: string[];
  options: {
    style?: string[];
    resolution?: string[];
    duration?: string[];
    format?: string[];
    temperature?: number[];
    maxTokens?: number[];
    [key: string]: any;
  };
  total_permutations: number;
  api_endpoint?: string;
}

interface TestManifest {
  repository: string;
  scan_date: string;
  tools: ToolConfig[];
  total_tools: number;
  total_permutations: number;
}

async function discoverTools(): Promise<ToolConfig[]> {
  await connectToDatabase();
  const apps = await App.find({ status: 'active' }).lean();
  
  const tools: ToolConfig[] = [];
  
  for (const app of apps) {
    const tool = await analyzeTool(app);
    tools.push(tool);
  }
  
  return tools;
}

async function analyzeTool(app: any): Promise<ToolConfig> {
  const type = determineToolType(app.category, app.slug);
  const models = await getAvailableModels(type);
  const options = await getToolOptions(app.slug, type);
  
  // Calculate permutations
  const permutations = calculatePermutations(models, options);
  
  return {
    name: app.name,
    slug: app.slug,
    type,
    category: app.category,
    models,
    options,
    total_permutations: permutations,
    api_endpoint: determineApiEndpoint(app.slug, type)
  };
}

function determineToolType(category: string, slug: string): ToolConfig['type'] {
  if (category === 'image' || slug.includes('image') || slug.includes('avatar') || slug.includes('photo')) {
    return 'image';
  }
  if (category === 'video' || slug.includes('video')) {
    return 'video';
  }
  if (category === 'voice' || slug.includes('voice') || slug.includes('audio') || slug.includes('podcast') || slug.includes('music')) {
    return 'audio';
  }
  if (slug.includes('agent') || slug.includes('mcp')) {
    return 'agent';
  }
  if (slug.includes('builder') || slug.includes('apk') || slug.includes('ios') || slug.includes('component') || slug.includes('website')) {
    return 'builder';
  }
  return 'text';
}

async function getAvailableModels(type: ToolConfig['type']): Promise<string[]> {
  // Query Ollama for available models
  try {
    const response = await fetch(`${BASE_URL}/api/ollama/models`);
    const data = await response.json();
    if (data.success && data.models) {
      return data.models;
    }
  } catch (e) {
    console.warn('Could not fetch Ollama models, using defaults');
  }
  
  // Default models based on type
  switch (type) {
    case 'image':
      return ['stable-diffusion-xl-base-1.0', 'runwayml/stable-diffusion-v1-5', 'stabilityai/stable-diffusion-xl-base-1.0'];
    case 'video':
      return ['zeroscope-v2', 'modelscope', 'animatediff'];
    case 'audio':
      return ['mms-tts', 'speecht5', 'bark'];
    case 'text':
    case 'agent':
      return ['llama3.2:latest', 'llama3:latest', 'mistral:latest', 'deepseek-coder:6.7b', 'codellama:7b'];
    default:
      return ['llama3.2:latest'];
  }
}

async function getToolOptions(slug: string, type: ToolConfig['type']): Promise<ToolConfig['options']> {
  const options: ToolConfig['options'] = {};
  
  switch (type) {
    case 'image':
      options.style = ['realistic', 'cinematic', 'anime', 'artistic', 'photographic', 'digital-art'];
      options.resolution = ['512x512', '768x768', '1024x1024', '1024x1536', '1536x1024'];
      break;
    case 'video':
      options.style = ['realistic', 'cinematic', 'anime', 'artistic'];
      options.duration = ['5s', '10s', '15s', '30s'];
      options.resolution = ['720p', '1080p', '4K'];
      break;
    case 'audio':
      options.format = ['wav', 'mp3', 'ogg'];
      break;
    case 'text':
    case 'agent':
      options.temperature = [0.1, 0.3, 0.7, 1.0];
      options.maxTokens = [512, 1024, 2048, 4096];
      break;
  }
  
  return options;
}

function calculatePermutations(models: string[], options: ToolConfig['options']): number {
  let count = models.length;
  
  for (const [key, values] of Object.entries(options)) {
    if (Array.isArray(values)) {
      count *= values.length;
    }
  }
  
  return count;
}

function determineApiEndpoint(slug: string, type: ToolConfig['type']): string {
  if (type === 'image') {
    return '/api/models/generate';
  }
  if (type === 'video') {
    return '/api/generate/video';
  }
  if (type === 'audio') {
    return '/api/generate/voice';
  }
  if (type === 'agent') {
    return '/api/agents';
  }
  return '/api/agents';
}

async function generateManifest(tools: ToolConfig[]): Promise<TestManifest> {
  const totalPermutations = tools.reduce((sum, tool) => sum + tool.total_permutations, 0);
  
  return {
    repository: 'primus-solution',
    scan_date: new Date().toISOString(),
    tools,
    total_tools: tools.length,
    total_permutations: totalPermutations
  };
}

async function main() {
  console.log('🔍 Phase 1: Repository Analysis & Tool Discovery');
  console.log('='.repeat(60));
  
  // Ensure test results directory exists
  await fs.mkdir(TEST_RESULTS_DIR, { recursive: true });
  
  // Discover all tools
  console.log('\n📦 Discovering tools from database...');
  const tools = await discoverTools();
  
  console.log(`✅ Found ${tools.length} tools`);
  
  // Generate manifest
  console.log('\n📝 Generating tool inventory manifest...');
  const manifest = await generateManifest(tools);
  
  // Save manifest
  const manifestPath = path.join(TEST_RESULTS_DIR, '_manifest.json');
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
  
  console.log(`✅ Manifest saved to: ${manifestPath}`);
  
  // Print summary
  console.log('\n📊 Discovery Summary:');
  console.log(`   Total Tools: ${manifest.total_tools}`);
  console.log(`   Total Permutations: ${manifest.total_permutations.toLocaleString()}`);
  console.log(`\n   By Type:`);
  const byType = tools.reduce((acc, tool) => {
    acc[tool.type] = (acc[tool.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  for (const [type, count] of Object.entries(byType)) {
    console.log(`     ${type}: ${count} tools`);
  }
  
  console.log('\n✅ Phase 1 Complete!');
  console.log(`\n📁 Results stored in: ${TEST_RESULTS_DIR}`);
  
  return manifest;
}

if (require.main === module) {
  main().catch(console.error);
}

export { discoverTools, generateManifest, ToolConfig, TestManifest };

