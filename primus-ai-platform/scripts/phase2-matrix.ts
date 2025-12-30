// PRIMUS-SOLUTION: Enterprise Testing Framework
// Phase 2: Test Matrix Generation

import * as fs from 'fs/promises';
import * as path from 'path';

const TEST_RESULTS_DIR = path.join(process.cwd(), '..', '_test-results');

interface TestCase {
  test_id: string;
  tool_name: string;
  tool_slug: string;
  tool_type: string;
  model: string;
  category?: string;
  style?: string;
  resolution?: string;
  duration?: string;
  format?: string;
  temperature?: number;
  maxTokens?: number;
  [key: string]: any;
}

interface TestMatrix {
  tool_name: string;
  tool_slug: string;
  total_cases: number;
  test_cases: TestCase[];
}

async function generateTestMatrix(manifestPath: string): Promise<TestMatrix[]> {
  const manifestContent = await fs.readFile(manifestPath, 'utf-8');
  const manifest = JSON.parse(manifestContent);
  
  const matrices: TestMatrix[] = [];
  
  for (const tool of manifest.tools) {
    const testCases = generatePermutations(tool);
    matrices.push({
      tool_name: tool.name,
      tool_slug: tool.slug,
      total_cases: testCases.length,
      test_cases: testCases
    });
  }
  
  return matrices;
}

function generatePermutations(tool: any): TestCase[] {
  const cases: TestCase[] = [];
  let testIdCounter = 1;
  
  // Generate all permutations
  for (const model of tool.models) {
    const baseCase: TestCase = {
      test_id: `${tool.type.toUpperCase()}-${String(testIdCounter).padStart(4, '0')}`,
      tool_name: tool.name,
      tool_slug: tool.slug,
      tool_type: tool.type,
      model: model
    };
    
    // Generate permutations for each option
    const permutations = generateOptionPermutations(tool.options, baseCase, tool.type);
    cases.push(...permutations);
    testIdCounter += permutations.length;
  }
  
  return cases;
}

function generateOptionPermutations(options: any, baseCase: TestCase, type: string): TestCase[] {
  if (!options || Object.keys(options).length === 0) {
    return [{ ...baseCase }];
  }
  
  const keys = Object.keys(options).filter(k => Array.isArray(options[k]));
  if (keys.length === 0) {
    return [{ ...baseCase }];
  }
  
  // Generate cartesian product of all option arrays
  const arrays = keys.map(k => options[k].map((v: any) => ({ [k]: v })));
  const combinations = cartesianProduct(arrays);
  
  return combinations.map((combo, idx) => {
    const testCase = { ...baseCase };
    testCase.test_id = `${baseCase.test_id}-${String(idx + 1).padStart(3, '0')}`;
    
    for (const obj of combo) {
      Object.assign(testCase, obj);
    }
    
    return testCase;
  });
}

function cartesianProduct(arrays: any[][]): any[][] {
  return arrays.reduce((acc, curr) => {
    const result: any[][] = [];
    for (const a of acc) {
      for (const b of curr) {
        result.push([...a, b]);
      }
    }
    return result;
  }, [[]]);
}

async function main() {
  console.log('📊 Phase 2: Test Matrix Generation');
  console.log('='.repeat(60));
  
  const manifestPath = path.join(TEST_RESULTS_DIR, '_manifest.json');
  
  if (!await fs.access(manifestPath).then(() => true).catch(() => false)) {
    console.error('❌ Manifest not found. Run Phase 1 first.');
    process.exit(1);
  }
  
  console.log('\n🔢 Generating test matrices...');
  const matrices = await generateTestMatrix(manifestPath);
  
  // Save individual matrices
  const matricesDir = path.join(TEST_RESULTS_DIR, '_matrices');
  await fs.mkdir(matricesDir, { recursive: true });
  
  let totalCases = 0;
  for (const matrix of matrices) {
    const matrixPath = path.join(matricesDir, `${matrix.tool_slug}_matrix.json`);
    await fs.writeFile(matrixPath, JSON.stringify(matrix, null, 2));
    totalCases += matrix.total_cases;
  }
  
  // Save master matrix index
  const masterMatrix = {
    generated_at: new Date().toISOString(),
    total_tools: matrices.length,
    total_test_cases: totalCases,
    matrices: matrices.map(m => ({
      tool_name: m.tool_name,
      tool_slug: m.tool_slug,
      total_cases: m.total_cases,
      matrix_file: `${m.tool_slug}_matrix.json`
    }))
  };
  
  const masterPath = path.join(TEST_RESULTS_DIR, '_master-matrix.json');
  await fs.writeFile(masterPath, JSON.stringify(masterMatrix, null, 2));
  
  console.log(`✅ Generated ${matrices.length} test matrices`);
  console.log(`✅ Total test cases: ${totalCases.toLocaleString()}`);
  console.log(`✅ Matrices saved to: ${matricesDir}`);
  console.log(`✅ Master matrix saved to: ${masterPath}`);
  
  console.log('\n✅ Phase 2 Complete!');
}

if (require.main === module) {
  main().catch(console.error);
}

export { generateTestMatrix, TestMatrix, TestCase };



