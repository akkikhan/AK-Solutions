// PRIMUS-SOLUTION: Enterprise Testing Framework
// Phase 3: Test Execution Engine

import * as fs from 'fs/promises';
import * as path from 'path';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:33389';
const TEST_RESULTS_DIR = path.join(process.cwd(), '..', '_test-results');

interface TestCase {
  test_id: string;
  tool_name: string;
  tool_slug: string;
  tool_type: string;
  model: string;
  [key: string]: any;
}

interface TestResult {
  test_id: string;
  timestamp: string;
  tool: string;
  model: string;
  input_prompt?: string;
  input_config: any;
  output_file?: string;
  execution_time_ms: number;
  status: 'pass' | 'fail' | 'skipped';
  error?: string;
  tokens_consumed?: number;
  safety_filter_triggered?: boolean;
  quality_score?: number;
  notes?: string;
}

async function executeTest(testCase: TestCase, outputDir: string): Promise<TestResult> {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();
  
  try {
    // Determine API endpoint and request body based on tool type
    const { endpoint, body } = buildRequest(testCase);
    
    // Execute the test
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    
    const executionTime = Date.now() - startTime;
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      return {
        test_id: testCase.test_id,
        timestamp,
        tool: testCase.tool_name,
        model: testCase.model,
        input_config: testCase,
        execution_time_ms: executionTime,
        status: 'fail',
        error: data.error || `HTTP ${response.status}`,
      };
    }
    
    // Save output artifact if applicable
    let outputFile: string | undefined;
    if (testCase.tool_type === 'image' && data.data && data.data[0]?.url) {
      outputFile = await saveArtifact(testCase, data.data[0].url, outputDir);
    } else if (testCase.tool_type === 'video' && data.video_url) {
      outputFile = await saveArtifact(testCase, data.video_url, outputDir);
    } else if (testCase.tool_type === 'audio' && data.audio_url) {
      outputFile = await saveArtifact(testCase, data.audio_url, outputDir);
    }
    
    return {
      test_id: testCase.test_id,
      timestamp,
      tool: testCase.tool_name,
      model: testCase.model,
      input_prompt: body.prompt || body.config?.systemPrompt,
      input_config: testCase,
      output_file: outputFile,
      execution_time_ms: executionTime,
      status: 'pass',
      tokens_consumed: data.tokens_used || data.credits_consumed,
    };
    
  } catch (error: any) {
    const executionTime = Date.now() - startTime;
    return {
      test_id: testCase.test_id,
      timestamp,
      tool: testCase.tool_name,
      model: testCase.model,
      input_config: testCase,
      execution_time_ms: executionTime,
      status: 'fail',
      error: error.message || 'Unknown error',
    };
  }
}

function buildRequest(testCase: TestCase): { endpoint: string; body: any } {
  const basePrompt = `Test generation for ${testCase.tool_name} using ${testCase.model}`;
  
  switch (testCase.tool_type) {
    case 'image':
      return {
        endpoint: '/api/models/generate',
        body: {
          prompt: basePrompt + (testCase.style ? `, ${testCase.style} style` : ''),
          model: testCase.model,
          n: 1,
          size: testCase.resolution || '1024x1024',
        }
      };
      
    case 'video':
      return {
        endpoint: '/api/generate/video',
        body: {
          prompt: basePrompt,
          model: testCase.model,
          duration: testCase.duration || '10s',
          resolution: testCase.resolution || '1080p',
        }
      };
      
    case 'audio':
      return {
        endpoint: '/api/generate/voice',
        body: {
          text: basePrompt,
          model: testCase.model,
          format: testCase.format || 'wav',
        }
      };
      
    case 'agent':
    case 'text':
    default:
      return {
        endpoint: '/api/agents',
        body: {
          prompt: basePrompt,
          config: {
            name: testCase.tool_name,
            model: testCase.model,
            systemPrompt: `You are ${testCase.tool_name}. Provide helpful responses.`,
            tools: [],
            temperature: testCase.temperature || 0.7,
            maxTokens: testCase.maxTokens || 1024,
          }
        }
      };
  }
}

function sanitizePathSegment(segment: string): string {
  return segment.replace(/[<>:"/\\|?*]/g, '_');
}

async function saveArtifact(testCase: TestCase, url: string, baseDir: string): Promise<string> {
  const sanitizedModel = sanitizePathSegment(testCase.model);
  const toolDir = path.join(baseDir, testCase.tool_type + '-generators', testCase.tool_slug, sanitizedModel);
  await fs.mkdir(toolDir, { recursive: true });
  
  // Extract file extension from URL or determine from type
  let ext = 'png';
  if (testCase.tool_type === 'video') ext = 'mp4';
  if (testCase.tool_type === 'audio') ext = testCase.format || 'wav';
  
  const filename = `output_${testCase.test_id}.${ext}`;
  const filepath = path.join(toolDir, filename);
  
  // If URL is data URI, decode it; otherwise fetch
  if (url.startsWith('data:')) {
    const base64Data = url.split(',')[1];
    await fs.writeFile(filepath, Buffer.from(base64Data, 'base64'));
  } else {
    const response = await fetch(url);
    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(filepath, buffer);
  }
  
  return path.relative(baseDir, filepath);
}

async function executeTestSuite(limit?: number): Promise<void> {
  console.log('🚀 Phase 3: Test Execution');
  console.log('='.repeat(60));
  
  const masterMatrixPath = path.join(TEST_RESULTS_DIR, '_master-matrix.json');
  const masterMatrix = JSON.parse(await fs.readFile(masterMatrixPath, 'utf-8'));
  
  const matricesDir = path.join(TEST_RESULTS_DIR, '_matrices');
  const resultsDir = path.join(TEST_RESULTS_DIR);
  
  let totalExecuted = 0;
  let totalPassed = 0;
  let totalFailed = 0;
  let totalSkipped = 0;
  
  const executionLog: TestResult[] = [];
  
  console.log(`\n📋 Executing tests for ${masterMatrix.total_tools} tools...`);
  console.log(`📊 Total test cases: ${masterMatrix.total_test_cases.toLocaleString()}`);
  if (limit) {
    console.log(`⚠️  Limited to first ${limit} test cases`);
  }
  
  for (const matrixInfo of masterMatrix.matrices) {
    const matrixPath = path.join(matricesDir, matrixInfo.matrix_file);
    const matrix = JSON.parse(await fs.readFile(matrixPath, 'utf-8'));
    
    console.log(`\n🔧 Testing: ${matrix.tool_name} (${matrix.total_cases} cases)`);
    
    const testCases = limit ? matrix.test_cases.slice(0, limit) : matrix.test_cases;
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      process.stdout.write(`\r   [${i + 1}/${testCases.length}] ${testCase.test_id}...`);
      
      const result = await executeTest(testCase, resultsDir);
      executionLog.push(result);
      
      if (result.status === 'pass') totalPassed++;
      else if (result.status === 'fail') totalFailed++;
      else totalSkipped++;
      
      totalExecuted++;
      
      // Save metadata for each test
      const sanitizedModel = sanitizePathSegment(testCase.model);
      const metadataDir = path.join(resultsDir, testCase.tool_type + '-generators', testCase.tool_slug, sanitizedModel);
      await fs.mkdir(metadataDir, { recursive: true });
      const metadataPath = path.join(metadataDir, `metadata_${testCase.test_id}.json`);
      await fs.writeFile(metadataPath, JSON.stringify(result, null, 2));
      
      // Small delay to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`\n   ✅ Completed: ${matrix.tool_name}`);
  }
  
  // Save execution summary
  const summary = {
    executed_at: new Date().toISOString(),
    total_executed: totalExecuted,
    total_passed: totalPassed,
    total_failed: totalFailed,
    total_skipped: totalSkipped,
    pass_rate: `${((totalPassed / totalExecuted) * 100).toFixed(2)}%`,
    execution_log: executionLog,
  };
  
  const summaryPath = path.join(TEST_RESULTS_DIR, '_execution-summary.json');
  await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));
  
  console.log(`\n✅ Phase 3 Complete!`);
  console.log(`\n📊 Execution Summary:`);
  console.log(`   Executed: ${totalExecuted.toLocaleString()}`);
  console.log(`   Passed: ${totalPassed.toLocaleString()} (${summary.pass_rate})`);
  console.log(`   Failed: ${totalFailed.toLocaleString()}`);
  console.log(`   Skipped: ${totalSkipped.toLocaleString()}`);
}

async function main() {
  const limit = process.argv[2] ? parseInt(process.argv[2]) : undefined;
  await executeTestSuite(limit);
}

if (require.main === module) {
  main().catch(console.error);
}

export { executeTestSuite, executeTest, TestResult };

