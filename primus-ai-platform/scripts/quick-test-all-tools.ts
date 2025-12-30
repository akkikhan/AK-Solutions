/**
 * PRIMUS AI - Quick Validation Test Suite
 * Fast tests across all AI tools with best models
 * 
 * Created: December 19, 2024
 */

const BASE_URL = 'http://localhost:33389';

interface TestResult {
  tool: string;
  model: string;
  level: string;
  success: boolean;
  response?: string;
  error?: string;
  durationMs: number;
}

const results: TestResult[] = [];

async function logTest(
  tool: string, 
  model: string, 
  level: string, 
  testFn: () => Promise<{success: boolean, response?: string, error?: string}>
): Promise<void> {
  const start = Date.now();
  process.stdout.write(`[${tool}] ${model} - ${level}: `);
  
  try {
    const result = await testFn();
    const duration = Date.now() - start;
    results.push({ tool, model, level, ...result, durationMs: duration });
    console.log(result.success ? `PASS (${duration}ms)` : `FAIL - ${result.error}`);
  } catch (e: any) {
    const duration = Date.now() - start;
    results.push({ tool, model, level, success: false, error: e.message, durationMs: duration });
    console.log(`ERROR - ${e.message}`);
  }
}

async function testChat(model: string, prompt: string): Promise<{success: boolean, response?: string, error?: string}> {
  const res = await fetch(`${BASE_URL}/api/models/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, maxTokens: 512 })
  });
  const data = await res.json();
  return { 
    success: data.success && data.response?.length > 5, 
    response: data.response?.substring(0, 100),
    error: data.error 
  };
}

async function testImage(prompt: string): Promise<{success: boolean, response?: string, error?: string}> {
  const res = await fetch(`${BASE_URL}/api/local/image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, width: 512, height: 512, steps: 15 })
  });
  const data = await res.json();
  return { 
    success: data.success && data.image?.length > 100, 
    response: data.image ? `Image: ${data.image.length} chars` : 'No image',
    error: data.error 
  };
}

async function testVoice(text: string): Promise<{success: boolean, response?: string, error?: string}> {
  const res = await fetch(`${BASE_URL}/api/local/voice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  const data = await res.json();
  return { 
    success: data.success || data.audio?.length > 100, 
    response: data.audio ? `Audio: ${data.audio.length} chars` : 'No audio',
    error: data.error 
  };
}

async function testVideo(prompt: string): Promise<{success: boolean, response?: string, error?: string}> {
  const res = await fetch(`${BASE_URL}/api/generate/animated-video`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, duration: 2, fps: 2 })
  });
  const data = await res.json();
  return { 
    success: data.success || data.video?.length > 100, 
    response: data.video ? `Video: ${data.video.length} chars` : 'No video',
    error: data.error 
  };
}

async function main() {
  console.log('='.repeat(70));
  console.log('PRIMUS AI - QUICK VALIDATION TEST SUITE');
  console.log('Started:', new Date().toISOString());
  console.log('='.repeat(70));
  console.log('');

  // =====================================================
  // 1. TEXT GENERATION - Multiple Models
  // =====================================================
  console.log('>>> TEXT GENERATION <<<');
  console.log('-'.repeat(50));
  
  // Llama 3.2 (Fast)
  await logTest('Text', 'llama3.2:latest', 'Easy', 
    () => testChat('llama3.2:latest', 'What is 2+2? Reply in one word.'));
  
  await logTest('Text', 'llama3.2:latest', 'Medium', 
    () => testChat('llama3.2:latest', 'Explain REST API in 2 sentences.'));
  
  // Gemma 3 (Lightweight)
  await logTest('Text', 'gemma3:1b', 'Easy', 
    () => testChat('gemma3:1b', 'Say hello in French.'));
  
  // Hermes 3
  await logTest('Text', 'hermes3:latest', 'Hard', 
    () => testChat('hermes3:latest', 'Write a haiku about programming.'));
  
  // Dolphin (Uncensored)
  await logTest('Text', 'dolphin-llama3:latest', 'Complex', 
    () => testChat('dolphin-llama3:latest', 'Explain how neural networks learn.'));
  
  console.log('');

  // =====================================================
  // 2. CODE GENERATION - Code Models
  // =====================================================
  console.log('>>> CODE GENERATION <<<');
  console.log('-'.repeat(50));
  
  await logTest('Code', 'deepseek-coder:6.7b', 'Easy', 
    () => testChat('deepseek-coder:6.7b', 'Write a Python function to reverse a string.'));
  
  await logTest('Code', 'deepseek-coder:6.7b', 'Medium', 
    () => testChat('deepseek-coder:6.7b', 'Create a JavaScript class for a Stack with push, pop, and peek.'));
  
  await logTest('Code', 'codellama:7b', 'Hard', 
    () => testChat('codellama:7b', 'Write a TypeScript function for binary search with proper types.'));
  
  await logTest('Code', 'qwen2.5-coder:1.5b', 'Complex', 
    () => testChat('qwen2.5-coder:1.5b', 'Create a React hook for debouncing with cleanup.'));
  
  console.log('');

  // =====================================================
  // 3. REASONING - Math & Logic
  // =====================================================
  console.log('>>> REASONING <<<');
  console.log('-'.repeat(50));
  
  await logTest('Reasoning', 'llama3.2:latest', 'Easy', 
    () => testChat('llama3.2:latest', 'If I have 5 apples and eat 2, how many left?'));
  
  await logTest('Reasoning', 'mistral:latest', 'Medium', 
    () => testChat('mistral:latest', 'A train travels 60mph for 2.5 hours. Distance?'));
  
  await logTest('Reasoning', 'hermes3:latest', 'Hard', 
    () => testChat('hermes3:latest', 'If today is Wednesday and a meeting is in 10 days, what day?'));
  
  console.log('');

  // =====================================================
  // 4. IMAGE GENERATION - Local SD
  // =====================================================
  console.log('>>> IMAGE GENERATION <<<');
  console.log('-'.repeat(50));
  
  await logTest('Image', 'Local-SD', 'Easy', 
    () => testImage('A red apple on white background'));
  
  await logTest('Image', 'Local-SD', 'Medium', 
    () => testImage('A cozy coffee shop with warm lighting'));
  
  await logTest('Image', 'Local-SD', 'Hard', 
    () => testImage('Cyberpunk city at night with neon lights and rain'));
  
  await logTest('Image', 'Local-SD', 'Complex', 
    () => testImage('Ancient magical library with floating books and glowing runes'));
  
  console.log('');

  // =====================================================
  // 5. VOICE GENERATION - TTS
  // =====================================================
  console.log('>>> VOICE GENERATION <<<');
  console.log('-'.repeat(50));
  
  await logTest('Voice', 'Local-TTS', 'Easy', 
    () => testVoice('Hello world'));
  
  await logTest('Voice', 'Local-TTS', 'Medium', 
    () => testVoice('Welcome to Primus AI, your intelligent assistant.'));
  
  console.log('');

  // =====================================================
  // 6. VIDEO GENERATION - Animated GIF
  // =====================================================
  console.log('>>> VIDEO GENERATION <<<');
  console.log('-'.repeat(50));
  
  await logTest('Video', 'Local-SD-Anim', 'Easy', 
    () => testVideo('A sunset over ocean'));
  
  await logTest('Video', 'Local-SD-Anim', 'Medium', 
    () => testVideo('Clouds moving in blue sky'));
  
  console.log('');

  // =====================================================
  // SUMMARY REPORT
  // =====================================================
  console.log('='.repeat(70));
  console.log('TEST RESULTS SUMMARY');
  console.log('='.repeat(70));
  
  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const total = results.length;
  
  console.log(`Total: ${total} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`Success Rate: ${((passed/total)*100).toFixed(1)}%`);
  console.log('');
  
  // By Tool
  console.log('BY TOOL:');
  const byTool: Record<string, TestResult[]> = {};
  results.forEach(r => {
    if (!byTool[r.tool]) byTool[r.tool] = [];
    byTool[r.tool].push(r);
  });
  Object.entries(byTool).forEach(([tool, tests]) => {
    const p = tests.filter(t => t.success).length;
    console.log(`  ${tool}: ${p}/${tests.length} (${tests.filter(t=>t.success).map(t=>t.level).join(', ')})`);
  });
  
  console.log('');
  
  // By Level
  console.log('BY COMPLEXITY:');
  ['Easy', 'Medium', 'Hard', 'Complex'].forEach(level => {
    const tests = results.filter(r => r.level === level);
    if (tests.length > 0) {
      const p = tests.filter(t => t.success).length;
      console.log(`  ${level}: ${p}/${tests.length} passed`);
    }
  });
  
  console.log('');
  
  // Failed Details
  const failures = results.filter(r => !r.success);
  if (failures.length > 0) {
    console.log('FAILURES:');
    failures.forEach(f => {
      console.log(`  [${f.tool}] ${f.model} ${f.level}: ${f.error || 'Unknown error'}`);
    });
  }
  
  console.log('');
  console.log('='.repeat(70));
  console.log('Completed:', new Date().toISOString());
  console.log('='.repeat(70));
  
  // JSON output
  console.log('');
  console.log('JSON_OUTPUT:');
  console.log(JSON.stringify({
    summary: { total, passed, failed, successRate: ((passed/total)*100).toFixed(1) + '%' },
    results
  }, null, 2));
}

main().catch(console.error);





