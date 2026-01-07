export { };

// Comprehensive Ollama Integration Testing Script
// Tests all features with real Ollama models

const BASE_URL = 'http://localhost:3000';
const OLLAMA_URL = 'http://localhost:11434';

interface TestCase {
  name: string;
  description: string;
  endpoint: string;
  method: string;
  body?: any;
  expectedStatus: number;
  validate?: (data: any) => boolean;
}

const testCases: TestCase[] = [
  // 1. Check Ollama Availability
  {
    name: 'Check Ollama Availability',
    description: 'Verify Ollama is running and accessible',
    endpoint: '/api/ollama/models',
    method: 'GET',
    expectedStatus: 200,
    validate: (data) => {
      return data.models && Array.isArray(data.models);
    },
  },

  // 2. List Available Models
  {
    name: 'List Available Models',
    description: 'Get list of all available Ollama models',
    endpoint: '/api/ollama/models',
    method: 'GET',
    expectedStatus: 200,
    validate: (data) => {
      const models = data.models || [];
      console.log(`Found ${models.length} models:`, models.map((m: any) => m.name));
      return models.length > 0;
    },
  },

  // 3. Simple Chat Test
  {
    name: 'Simple Chat Test',
    description: 'Test basic chat completion with a simple prompt',
    endpoint: '/api/ollama/chat',
    method: 'POST',
    body: {
      model: 'llama3.2',
      messages: [
        { role: 'user', content: 'Say hello in one sentence.' }
      ],
      stream: false,
    },
    expectedStatus: 200,
    validate: (data) => {
      return data.message && data.message.content && data.message.content.length > 0;
    },
  },

  // 4. Code Generation Test
  {
    name: 'Code Generation Test',
    description: 'Test code generation capability',
    endpoint: '/api/ollama/chat',
    method: 'POST',
    body: {
      model: 'llama3.2',
      messages: [
        { role: 'user', content: 'Write a Python function to calculate factorial of a number.' }
      ],
      stream: false,
    },
    expectedStatus: 200,
    validate: (data) => {
      const content = data.message?.content || '';
      return content.includes('def') || content.includes('function') || content.includes('factorial');
    },
  },

  // 5. Creative Writing Test
  {
    name: 'Creative Writing Test',
    description: 'Test creative writing capability',
    endpoint: '/api/ollama/chat',
    method: 'POST',
    body: {
      model: 'llama3.2',
      messages: [
        { role: 'user', content: 'Write a short story about a robot learning to paint in exactly 3 sentences.' }
      ],
      stream: false,
    },
    expectedStatus: 200,
    validate: (data) => {
      const content = data.message?.content || '';
      return content.length > 50; // Should be substantial
    },
  },

  // 6. Email Writing Test
  {
    name: 'Email Writing Test',
    description: 'Test professional email generation',
    endpoint: '/api/ollama/chat',
    method: 'POST',
    body: {
      model: 'llama3.2',
      messages: [
        { role: 'user', content: 'Write a professional email to a client thanking them for their business.' }
      ],
      stream: false,
    },
    expectedStatus: 200,
    validate: (data) => {
      const content = data.message?.content || '';
      return content.toLowerCase().includes('thank') || content.toLowerCase().includes('dear');
    },
  },

  // 7. Technical Explanation Test
  {
    name: 'Technical Explanation Test',
    description: 'Test ability to explain technical concepts',
    endpoint: '/api/ollama/chat',
    method: 'POST',
    body: {
      model: 'llama3.2',
      messages: [
        { role: 'user', content: 'Explain quantum computing in simple terms for a beginner.' }
      ],
      stream: false,
    },
    expectedStatus: 200,
    validate: (data) => {
      const content = data.message?.content || '';
      return content.length > 100; // Should be detailed
    },
  },

  // 8. Multi-turn Conversation Test
  {
    name: 'Multi-turn Conversation Test',
    description: 'Test conversation context across multiple turns',
    endpoint: '/api/ollama/chat',
    method: 'POST',
    body: {
      model: 'llama3.2',
      messages: [
        { role: 'user', content: 'My name is Alice.' },
        { role: 'assistant', content: 'Hello Alice! Nice to meet you.' },
        { role: 'user', content: 'What is my name?' }
      ],
      stream: false,
    },
    expectedStatus: 200,
    validate: (data) => {
      const content = data.message?.content || '';
      return content.toLowerCase().includes('alice');
    },
  },

  // 9. Generate API Test
  {
    name: 'Generate API Test',
    description: 'Test the generate endpoint (non-chat)',
    endpoint: '/api/ollama/generate',
    method: 'POST',
    body: {
      model: 'llama3.2',
      prompt: 'List 5 benefits of using AI in healthcare.',
      stream: false,
    },
    expectedStatus: 200,
    validate: (data) => {
      return data.response && data.response.length > 0;
    },
  },

  // 10. Error Handling Test
  {
    name: 'Error Handling Test',
    description: 'Test error handling with invalid model',
    endpoint: '/api/ollama/chat',
    method: 'POST',
    body: {
      model: 'non-existent-model-12345',
      messages: [
        { role: 'user', content: 'Hello' }
      ],
      stream: false,
    },
    expectedStatus: 500, // Should return error
    validate: (data) => {
      return data.error !== undefined;
    },
  },
];

async function runTest(testCase: TestCase): Promise<boolean> {
  try {
    console.log(`\n🧪 Testing: ${testCase.name}`);
    console.log(`   ${testCase.description}`);

    const startTime = Date.now();

    const response = await fetch(`${BASE_URL}${testCase.endpoint}`, {
      method: testCase.method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: testCase.body ? JSON.stringify(testCase.body) : undefined,
    });

    const duration = Date.now() - startTime;
    const data = await response.json();

    if (response.status !== testCase.expectedStatus) {
      console.log(`   ❌ FAILED: Expected status ${testCase.expectedStatus}, got ${response.status}`);
      console.log(`   Response:`, JSON.stringify(data, null, 2));
      return false;
    }

    if (testCase.validate && !testCase.validate(data)) {
      console.log(`   ❌ FAILED: Validation failed`);
      console.log(`   Response:`, JSON.stringify(data, null, 2));
      return false;
    }

    console.log(`   ✅ PASSED (${duration}ms)`);
    if (testCase.name.includes('Chat') || testCase.name.includes('Generate')) {
      const content = data.message?.content || data.response || '';
      console.log(`   Response preview: ${content.substring(0, 100)}...`);
    }

    return true;
  } catch (error: any) {
    console.log(`   ❌ FAILED: ${error.message}`);
    return false;
  }
}

async function checkOllamaDirectly(): Promise<boolean> {
  try {
    console.log('\n🔍 Checking Ollama directly...');
    const response = await fetch(`${OLLAMA_URL}/api/tags`);
    if (response.ok) {
      const data = await response.json();
      const models = data.models || [];
      console.log(`✅ Ollama is running with ${models.length} models`);
      if (models.length > 0) {
        console.log(`   Available models: ${models.map((m: any) => m.name).join(', ')}`);
      } else {
        console.log(`   ⚠️  No models found. Pull a model with: ollama pull llama3.2`);
      }
      return true;
    }
    return false;
  } catch (error) {
    console.log(`❌ Ollama is not running on ${OLLAMA_URL}`);
    console.log(`   Please start Ollama: ollama serve`);
    return false;
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('🚀 Ollama Integration Testing');
  console.log('='.repeat(60));

  // Check Ollama directly first
  const ollamaRunning = await checkOllamaDirectly();

  if (!ollamaRunning) {
    console.log('\n⚠️  Ollama is not running. Some tests will fail.');
    console.log('   To start Ollama:');
    console.log('   1. Install from https://ollama.ai');
    console.log('   2. Run: ollama serve');
    console.log('   3. Pull a model: ollama pull llama3.2');
    console.log('\n   Continuing with tests anyway...\n');
  }

  // Wait for Next.js dev server
  console.log('\n⏳ Waiting for Next.js server to be ready...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    const result = await runTest(testCase);
    if (result) {
      passed++;
    } else {
      failed++;
    }
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 Test Results Summary');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / testCases.length) * 100).toFixed(1)}%`);
  console.log('='.repeat(60));

  if (failed === 0) {
    console.log('\n🎉 All tests passed! Ollama integration is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.');
  }
}

// Run tests
main().catch(console.error);




















