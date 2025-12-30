/**
 * PRIMUS AI - Comprehensive Tool Testing Suite
 * Tests all AI tools with multiple models across 4 complexity levels
 * 
 * Created: December 19, 2024
 */

const BASE_URL = 'http://localhost:33389';

// ============================================================================
// TEST DATA DEFINITIONS
// ============================================================================

interface TestCase {
  level: 'Easy' | 'Medium' | 'Hard' | 'Complex';
  prompt: string;
  expectedBehavior: string;
}

interface ToolTest {
  tool: string;
  endpoint: string;
  models: string[];
  testCases: TestCase[];
}

interface TestResult {
  tool: string;
  model: string;
  level: string;
  prompt: string;
  success: boolean;
  response?: string;
  error?: string;
  durationMs: number;
  timestamp: string;
}

// ============================================================================
// TEST CONFIGURATIONS
// ============================================================================

const TEXT_GENERATION_TESTS: TestCase[] = [
  {
    level: 'Easy',
    prompt: 'Say hello in 3 different languages.',
    expectedBehavior: 'Should return greetings in 3 languages'
  },
  {
    level: 'Medium',
    prompt: 'Explain what a REST API is in simple terms for a beginner. Include an example.',
    expectedBehavior: 'Should provide clear explanation with example'
  },
  {
    level: 'Hard',
    prompt: 'Write a Python function that implements binary search with proper error handling, type hints, and docstring. Then explain the time complexity.',
    expectedBehavior: 'Should provide complete code with explanation'
  },
  {
    level: 'Complex',
    prompt: 'Design a microservices architecture for an e-commerce platform. Include: 1) Service breakdown, 2) Communication patterns, 3) Database strategy, 4) Security considerations, 5) Scalability approach.',
    expectedBehavior: 'Should provide comprehensive architecture design'
  }
];

const CODE_GENERATION_TESTS: TestCase[] = [
  {
    level: 'Easy',
    prompt: 'Write a function to reverse a string in JavaScript.',
    expectedBehavior: 'Should return simple string reversal function'
  },
  {
    level: 'Medium',
    prompt: 'Create a TypeScript class for a shopping cart with add, remove, and total methods.',
    expectedBehavior: 'Should return complete class with types'
  },
  {
    level: 'Hard',
    prompt: 'Implement a rate limiter using the token bucket algorithm in Python with async support.',
    expectedBehavior: 'Should return production-ready rate limiter'
  },
  {
    level: 'Complex',
    prompt: 'Create a complete CRUD API for a user management system using FastAPI with: SQLAlchemy ORM, Pydantic schemas, JWT authentication, role-based access, and proper error handling.',
    expectedBehavior: 'Should return complete API implementation'
  }
];

const REASONING_TESTS: TestCase[] = [
  {
    level: 'Easy',
    prompt: 'If a train travels 60 miles per hour, how far will it travel in 2.5 hours?',
    expectedBehavior: 'Should calculate 150 miles'
  },
  {
    level: 'Medium',
    prompt: 'A store sells apples at $2 each. They offer a 20% discount for buying 10 or more. How much would 15 apples cost?',
    expectedBehavior: 'Should calculate $24 (15 * 2 * 0.8)'
  },
  {
    level: 'Hard',
    prompt: 'In a room of 23 people, what is the probability that at least two people share the same birthday? Explain your reasoning step by step.',
    expectedBehavior: 'Should explain birthday paradox (~50.7%)'
  },
  {
    level: 'Complex',
    prompt: 'A company needs to allocate resources across 5 projects. Each project has different ROI rates and risk levels. Given: Project A (15% ROI, low risk), B (25% ROI, medium risk), C (40% ROI, high risk), D (10% ROI, low risk), E (30% ROI, medium risk). With a budget of $1M and risk tolerance of medium, propose an optimal allocation strategy with justification.',
    expectedBehavior: 'Should provide balanced portfolio allocation'
  }
];

const IMAGE_GENERATION_TESTS: TestCase[] = [
  {
    level: 'Easy',
    prompt: 'A red apple on a white background',
    expectedBehavior: 'Should generate simple apple image'
  },
  {
    level: 'Medium',
    prompt: 'A cozy coffee shop interior with warm lighting and wooden furniture, photorealistic',
    expectedBehavior: 'Should generate detailed interior scene'
  },
  {
    level: 'Hard',
    prompt: 'A futuristic cyberpunk city at night with neon signs, flying cars, and rain reflections on wet streets, highly detailed, cinematic lighting',
    expectedBehavior: 'Should generate complex sci-fi scene'
  },
  {
    level: 'Complex',
    prompt: 'An ancient library with towering bookshelves, floating magical orbs providing light, a wizard studying at a desk, mystical runes glowing on the walls, dust particles visible in light beams, ultra detailed, fantasy art style',
    expectedBehavior: 'Should generate intricate fantasy scene'
  }
];

// Models to test with
const CHAT_MODELS = [
  'llama3.2:latest',
  'mistral:latest',
  'gemma3:1b',
  'hermes3:latest'
];

const CODE_MODELS = [
  'deepseek-coder:6.7b',
  'codellama:7b',
  'qwen2.5-coder:1.5b'
];

const UNCENSORED_MODELS = [
  'dolphin-llama3:latest',
  'dolphin-mistral:7b'
];

// ============================================================================
// TEST EXECUTION FUNCTIONS
// ============================================================================

async function testTextGeneration(model: string, testCase: TestCase): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    const response = await fetch(`${BASE_URL}/api/models/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: testCase.prompt,
        temperature: 0.7,
        maxTokens: 1024
      })
    });
    
    const data = await response.json();
    const duration = Date.now() - startTime;
    
    return {
      tool: 'Text Generation',
      model,
      level: testCase.level,
      prompt: testCase.prompt.substring(0, 50) + '...',
      success: data.success && data.response?.length > 10,
      response: data.response?.substring(0, 200) + '...',
      durationMs: duration,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    return {
      tool: 'Text Generation',
      model,
      level: testCase.level,
      prompt: testCase.prompt.substring(0, 50) + '...',
      success: false,
      error: error.message,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString()
    };
  }
}

async function testImageGeneration(testCase: TestCase): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    const response = await fetch(`${BASE_URL}/api/local/image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: testCase.prompt,
        width: 512,
        height: 512,
        steps: 20
      })
    });
    
    const data = await response.json();
    const duration = Date.now() - startTime;
    
    return {
      tool: 'Image Generation',
      model: 'Local SD',
      level: testCase.level,
      prompt: testCase.prompt.substring(0, 50) + '...',
      success: data.success && data.image?.length > 100,
      response: data.image ? `Base64 image (${data.image.length} chars)` : 'No image',
      durationMs: duration,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    return {
      tool: 'Image Generation',
      model: 'Local SD',
      level: testCase.level,
      prompt: testCase.prompt.substring(0, 50) + '...',
      success: false,
      error: error.message,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString()
    };
  }
}

async function testCodeGeneration(model: string, testCase: TestCase): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    const response = await fetch(`${BASE_URL}/api/models/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: testCase.prompt,
        systemPrompt: 'You are an expert programmer. Provide clean, well-documented code.',
        temperature: 0.3,
        maxTokens: 2048
      })
    });
    
    const data = await response.json();
    const duration = Date.now() - startTime;
    
    // Check if response contains code markers
    const hasCode = data.response?.includes('```') || 
                    data.response?.includes('def ') || 
                    data.response?.includes('function') ||
                    data.response?.includes('class ');
    
    return {
      tool: 'Code Generation',
      model,
      level: testCase.level,
      prompt: testCase.prompt.substring(0, 50) + '...',
      success: data.success && hasCode,
      response: data.response?.substring(0, 300) + '...',
      durationMs: duration,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    return {
      tool: 'Code Generation',
      model,
      level: testCase.level,
      prompt: testCase.prompt.substring(0, 50) + '...',
      success: false,
      error: error.message,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString()
    };
  }
}

async function testVoiceGeneration(text: string): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    const response = await fetch(`${BASE_URL}/api/local/voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    
    const data = await response.json();
    const duration = Date.now() - startTime;
    
    return {
      tool: 'Voice Generation',
      model: 'Local TTS',
      level: 'Medium',
      prompt: text.substring(0, 50) + '...',
      success: data.success || data.audio?.length > 100,
      response: data.audio ? `Audio generated (${data.audio.length} chars)` : 'No audio',
      durationMs: duration,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    return {
      tool: 'Voice Generation',
      model: 'Local TTS',
      level: 'Medium',
      prompt: text.substring(0, 50) + '...',
      success: false,
      error: error.message,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString()
    };
  }
}

async function testVideoGeneration(prompt: string): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    const response = await fetch(`${BASE_URL}/api/generate/animated-video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        duration: 2,
        fps: 2
      })
    });
    
    const data = await response.json();
    const duration = Date.now() - startTime;
    
    return {
      tool: 'Video Generation',
      model: 'Local SD Animation',
      level: 'Hard',
      prompt: prompt.substring(0, 50) + '...',
      success: data.success || data.video?.length > 100,
      response: data.video ? `GIF generated (${data.video.length} chars)` : 'No video',
      durationMs: duration,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    return {
      tool: 'Video Generation',
      model: 'Local SD Animation',
      level: 'Hard',
      prompt: prompt.substring(0, 50) + '...',
      success: false,
      error: error.message,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString()
    };
  }
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

async function runAllTests(): Promise<void> {
  console.log('='.repeat(80));
  console.log('PRIMUS AI - COMPREHENSIVE TOOL TESTING SUITE');
  console.log('Started:', new Date().toISOString());
  console.log('='.repeat(80));
  console.log('');
  
  const allResults: TestResult[] = [];
  
  // 1. TEXT GENERATION TESTS
  console.log('### TEXT GENERATION TESTS ###');
  console.log('-'.repeat(40));
  
  for (const model of CHAT_MODELS) {
    console.log(`Testing model: ${model}`);
    for (const testCase of TEXT_GENERATION_TESTS) {
      process.stdout.write(`  [${testCase.level}] `);
      const result = await testTextGeneration(model, testCase);
      allResults.push(result);
      console.log(result.success ? 'PASS' : 'FAIL', `(${result.durationMs}ms)`);
    }
    console.log('');
  }
  
  // 2. CODE GENERATION TESTS
  console.log('### CODE GENERATION TESTS ###');
  console.log('-'.repeat(40));
  
  for (const model of CODE_MODELS) {
    console.log(`Testing model: ${model}`);
    for (const testCase of CODE_GENERATION_TESTS) {
      process.stdout.write(`  [${testCase.level}] `);
      const result = await testCodeGeneration(model, testCase);
      allResults.push(result);
      console.log(result.success ? 'PASS' : 'FAIL', `(${result.durationMs}ms)`);
    }
    console.log('');
  }
  
  // 3. REASONING TESTS
  console.log('### REASONING TESTS ###');
  console.log('-'.repeat(40));
  
  for (const model of CHAT_MODELS.slice(0, 2)) {
    console.log(`Testing model: ${model}`);
    for (const testCase of REASONING_TESTS) {
      process.stdout.write(`  [${testCase.level}] `);
      const result = await testTextGeneration(model, testCase);
      result.tool = 'Reasoning';
      allResults.push(result);
      console.log(result.success ? 'PASS' : 'FAIL', `(${result.durationMs}ms)`);
    }
    console.log('');
  }
  
  // 4. IMAGE GENERATION TESTS
  console.log('### IMAGE GENERATION TESTS ###');
  console.log('-'.repeat(40));
  
  for (const testCase of IMAGE_GENERATION_TESTS) {
    process.stdout.write(`[${testCase.level}] `);
    const result = await testImageGeneration(testCase);
    allResults.push(result);
    console.log(result.success ? 'PASS' : 'FAIL', `(${result.durationMs}ms)`);
  }
  console.log('');
  
  // 5. VOICE GENERATION TEST
  console.log('### VOICE GENERATION TEST ###');
  console.log('-'.repeat(40));
  const voiceResult = await testVoiceGeneration('Hello, this is a test of the Primus AI voice generation system.');
  allResults.push(voiceResult);
  console.log(voiceResult.success ? 'PASS' : 'FAIL', `(${voiceResult.durationMs}ms)`);
  console.log('');
  
  // 6. VIDEO GENERATION TEST
  console.log('### VIDEO GENERATION TEST ###');
  console.log('-'.repeat(40));
  const videoResult = await testVideoGeneration('A sunset over the ocean with waves');
  allResults.push(videoResult);
  console.log(videoResult.success ? 'PASS' : 'FAIL', `(${videoResult.durationMs}ms)`);
  console.log('');
  
  // ============================================================================
  // GENERATE REPORT
  // ============================================================================
  
  console.log('='.repeat(80));
  console.log('TEST RESULTS SUMMARY');
  console.log('='.repeat(80));
  
  const passed = allResults.filter(r => r.success).length;
  const failed = allResults.filter(r => !r.success).length;
  const total = allResults.length;
  
  console.log(`Total Tests: ${total}`);
  console.log(`Passed: ${passed} (${((passed/total)*100).toFixed(1)}%)`);
  console.log(`Failed: ${failed} (${((failed/total)*100).toFixed(1)}%)`);
  console.log('');
  
  // Group by tool
  const byTool: Record<string, TestResult[]> = {};
  allResults.forEach(r => {
    if (!byTool[r.tool]) byTool[r.tool] = [];
    byTool[r.tool].push(r);
  });
  
  console.log('Results by Tool:');
  console.log('-'.repeat(40));
  Object.entries(byTool).forEach(([tool, results]) => {
    const p = results.filter(r => r.success).length;
    console.log(`  ${tool}: ${p}/${results.length} passed`);
  });
  console.log('');
  
  // Group by level
  const byLevel: Record<string, TestResult[]> = {};
  allResults.forEach(r => {
    if (!byLevel[r.level]) byLevel[r.level] = [];
    byLevel[r.level].push(r);
  });
  
  console.log('Results by Complexity:');
  console.log('-'.repeat(40));
  ['Easy', 'Medium', 'Hard', 'Complex'].forEach(level => {
    const results = byLevel[level] || [];
    const p = results.filter(r => r.success).length;
    console.log(`  ${level}: ${p}/${results.length} passed`);
  });
  console.log('');
  
  // Failed tests detail
  if (failed > 0) {
    console.log('Failed Tests:');
    console.log('-'.repeat(40));
    allResults.filter(r => !r.success).forEach(r => {
      console.log(`  [${r.tool}] ${r.model} - ${r.level}`);
      console.log(`    Error: ${r.error || 'Unknown error'}`);
    });
  }
  
  console.log('');
  console.log('='.repeat(80));
  console.log('Testing completed at:', new Date().toISOString());
  console.log('='.repeat(80));
  
  // Return JSON results
  console.log('');
  console.log('JSON_RESULTS_START');
  console.log(JSON.stringify(allResults, null, 2));
  console.log('JSON_RESULTS_END');
}

// Run tests
runAllTests().catch(console.error);





