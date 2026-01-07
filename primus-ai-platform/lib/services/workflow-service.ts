// Workflow Automation Service
// Build and execute multi-step AI workflows

export type NodeType = 'trigger' | 'ai' | 'transform' | 'condition' | 'action' | 'output';

export interface WorkflowNode {
  id: string;
  type: NodeType;
  name: string;
  config: Record<string, any>;
  position: { x: number; y: number };
  inputs: string[];   // Node IDs that feed into this node
  outputs: string[];  // Node IDs this node feeds into
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  userId: string;
  teamId?: string;
  nodes: WorkflowNode[];
  edges: { source: string; target: string; label?: string }[];
  variables: Record<string, any>;
  triggers: {
    type: 'manual' | 'schedule' | 'webhook' | 'event';
    config: Record<string, any>;
  }[];
  status: 'draft' | 'active' | 'paused' | 'archived';
  isPublic: boolean;
  version: number;
  lastRunAt?: Date;
  runCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkflowRun {
  id: string;
  workflowId: string;
  userId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  trigger: string;
  input: Record<string, any>;
  output?: Record<string, any>;
  nodeResults: Record<string, {
    status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
    input?: any;
    output?: any;
    error?: string;
    duration?: number;
    startedAt?: Date;
    completedAt?: Date;
  }>;
  error?: string;
  duration?: number;
  creditsUsed: number;
  startedAt: Date;
  completedAt?: Date;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  nodes: WorkflowNode[];
  edges: { source: string; target: string; label?: string }[];
  variables: Record<string, any>;
  useCases: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedCredits: number;
  usageCount: number;
  rating: number;
  createdAt: Date;
}

// Workflow templates
const workflowTemplates: WorkflowTemplate[] = [
  {
    id: 'content-pipeline',
    name: 'Content Generation Pipeline',
    description: 'Generate, edit, and format content automatically',
    category: 'Content',
    nodes: [
      { id: 'trigger', type: 'trigger', name: 'Start', config: {}, position: { x: 0, y: 0 }, inputs: [], outputs: ['generate'] },
      { id: 'generate', type: 'ai', name: 'Generate Draft', config: { model: 'gpt-4-turbo', prompt: 'Write about {{topic}}' }, position: { x: 200, y: 0 }, inputs: ['trigger'], outputs: ['edit'] },
      { id: 'edit', type: 'ai', name: 'Edit & Polish', config: { model: 'claude-3-opus', prompt: 'Improve this: {{input}}' }, position: { x: 400, y: 0 }, inputs: ['generate'], outputs: ['format'] },
      { id: 'format', type: 'transform', name: 'Format Output', config: { format: 'markdown' }, position: { x: 600, y: 0 }, inputs: ['edit'], outputs: ['output'] },
      { id: 'output', type: 'output', name: 'Result', config: {}, position: { x: 800, y: 0 }, inputs: ['format'], outputs: [] },
    ],
    edges: [
      { source: 'trigger', target: 'generate' },
      { source: 'generate', target: 'edit' },
      { source: 'edit', target: 'format' },
      { source: 'format', target: 'output' },
    ],
    variables: { topic: '' },
    useCases: ['Blog posts', 'Articles', 'Documentation'],
    difficulty: 'beginner',
    estimatedCredits: 15,
    usageCount: 8450,
    rating: 4.7,
    createdAt: new Date(),
  },
  {
    id: 'code-review',
    name: 'Automated Code Review',
    description: 'Analyze code for bugs, security issues, and improvements',
    category: 'Development',
    nodes: [
      { id: 'trigger', type: 'trigger', name: 'Code Input', config: {}, position: { x: 0, y: 0 }, inputs: [], outputs: ['analyze'] },
      { id: 'analyze', type: 'ai', name: 'Analyze Code', config: { model: 'gpt-4-turbo', task: 'code-review' }, position: { x: 200, y: 0 }, inputs: ['trigger'], outputs: ['security', 'quality'] },
      { id: 'security', type: 'ai', name: 'Security Check', config: { model: 'claude-3-opus', task: 'security-audit' }, position: { x: 400, y: -100 }, inputs: ['analyze'], outputs: ['merge'] },
      { id: 'quality', type: 'ai', name: 'Quality Check', config: { model: 'gpt-4-turbo', task: 'quality-analysis' }, position: { x: 400, y: 100 }, inputs: ['analyze'], outputs: ['merge'] },
      { id: 'merge', type: 'transform', name: 'Merge Reports', config: { type: 'merge' }, position: { x: 600, y: 0 }, inputs: ['security', 'quality'], outputs: ['output'] },
      { id: 'output', type: 'output', name: 'Review Report', config: {}, position: { x: 800, y: 0 }, inputs: ['merge'], outputs: [] },
    ],
    edges: [
      { source: 'trigger', target: 'analyze' },
      { source: 'analyze', target: 'security' },
      { source: 'analyze', target: 'quality' },
      { source: 'security', target: 'merge' },
      { source: 'quality', target: 'merge' },
      { source: 'merge', target: 'output' },
    ],
    variables: { code: '', language: 'typescript' },
    useCases: ['Code reviews', 'Security audits', 'Quality checks'],
    difficulty: 'intermediate',
    estimatedCredits: 25,
    usageCount: 5230,
    rating: 4.8,
    createdAt: new Date(),
  },
  {
    id: 'data-analysis',
    name: 'Data Analysis Pipeline',
    description: 'Analyze data and generate insights with visualizations',
    category: 'Analytics',
    nodes: [
      { id: 'trigger', type: 'trigger', name: 'Data Input', config: {}, position: { x: 0, y: 0 }, inputs: [], outputs: ['parse'] },
      { id: 'parse', type: 'transform', name: 'Parse Data', config: { format: 'auto' }, position: { x: 200, y: 0 }, inputs: ['trigger'], outputs: ['analyze'] },
      { id: 'analyze', type: 'ai', name: 'Analyze Patterns', config: { model: 'gpt-4-turbo', task: 'data-analysis' }, position: { x: 400, y: 0 }, inputs: ['parse'], outputs: ['insights'] },
      { id: 'insights', type: 'ai', name: 'Generate Insights', config: { model: 'claude-3-opus', task: 'insights' }, position: { x: 600, y: 0 }, inputs: ['analyze'], outputs: ['output'] },
      { id: 'output', type: 'output', name: 'Analysis Report', config: {}, position: { x: 800, y: 0 }, inputs: ['insights'], outputs: [] },
    ],
    edges: [
      { source: 'trigger', target: 'parse' },
      { source: 'parse', target: 'analyze' },
      { source: 'analyze', target: 'insights' },
      { source: 'insights', target: 'output' },
    ],
    variables: { data: '' },
    useCases: ['Data analysis', 'Business intelligence', 'Reporting'],
    difficulty: 'intermediate',
    estimatedCredits: 20,
    usageCount: 4120,
    rating: 4.6,
    createdAt: new Date(),
  },
];

// Workflow Service
class WorkflowService {
  private workflows: Map<string, Workflow> = new Map();
  private runs: Map<string, WorkflowRun> = new Map();

  constructor() {
    this.initializeDemoWorkflows();
  }

  private initializeDemoWorkflows(): void {
    const demoWorkflow: Workflow = {
      id: 'demo-workflow',
      name: 'Demo Content Workflow',
      description: 'A demo workflow for testing',
      userId: 'demo-user-id',
      nodes: workflowTemplates[0].nodes,
      edges: workflowTemplates[0].edges,
      variables: { topic: 'AI and the Future' },
      triggers: [{ type: 'manual', config: {} }],
      status: 'active',
      isPublic: false,
      version: 1,
      runCount: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.workflows.set(demoWorkflow.id, demoWorkflow);
  }

  // Workflow CRUD
  async createWorkflow(params: {
    name: string;
    description?: string;
    userId: string;
    teamId?: string;
    templateId?: string;
  }): Promise<Workflow> {
    let nodes: WorkflowNode[] = [];
    let edges: { source: string; target: string }[] = [];
    let variables = {};

    if (params.templateId) {
      const template = workflowTemplates.find(t => t.id === params.templateId);
      if (template) {
        nodes = JSON.parse(JSON.stringify(template.nodes));
        edges = JSON.parse(JSON.stringify(template.edges));
        variables = JSON.parse(JSON.stringify(template.variables));
      }
    }

    const workflow: Workflow = {
      id: `wf_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      name: params.name,
      description: params.description,
      userId: params.userId,
      teamId: params.teamId,
      nodes,
      edges,
      variables,
      triggers: [{ type: 'manual', config: {} }],
      status: 'draft',
      isPublic: false,
      version: 1,
      runCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.workflows.set(workflow.id, workflow);
    return workflow;
  }

  async getWorkflow(workflowId: string): Promise<Workflow | null> {
    return this.workflows.get(workflowId) || null;
  }

  async listWorkflows(userId: string): Promise<Workflow[]> {
    return Array.from(this.workflows.values())
      .filter(w => w.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async updateWorkflow(workflowId: string, userId: string, updates: Partial<Workflow>): Promise<Workflow | null> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow || workflow.userId !== userId) return null;

    const updated: Workflow = {
      ...workflow,
      ...updates,
      id: workflow.id,
      userId: workflow.userId,
      createdAt: workflow.createdAt,
      updatedAt: new Date(),
      version: workflow.version + 1,
    };

    this.workflows.set(workflowId, updated);
    return updated;
  }

  async deleteWorkflow(workflowId: string, userId: string): Promise<boolean> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow || workflow.userId !== userId) return false;

    this.workflows.delete(workflowId);
    return true;
  }

  // Workflow Execution
  async runWorkflow(workflowId: string, userId: string, input: Record<string, any> = {}): Promise<WorkflowRun> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) throw new Error('Workflow not found');
    if (workflow.userId !== userId) throw new Error('Access denied');
    if (workflow.status !== 'active') throw new Error('Workflow is not active');

    const run: WorkflowRun = {
      id: `run_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      workflowId,
      userId,
      status: 'pending',
      trigger: 'manual',
      input,
      nodeResults: {},
      creditsUsed: 0,
      startedAt: new Date(),
    };

    this.runs.set(run.id, run);

    // Start async execution
    this.executeWorkflow(run.id, workflow, input);

    return run;
  }

  private async executeWorkflow(runId: string, workflow: Workflow, input: Record<string, any>): Promise<void> {
    const run = this.runs.get(runId);
    if (!run) return;

    run.status = 'running';
    this.runs.set(runId, run);

    try {
      // Execute nodes in order (simplified - real implementation would handle DAG)
      const variables = { ...workflow.variables, ...input };
      let currentOutput = input;

      for (const node of workflow.nodes) {
        run.nodeResults[node.id] = { status: 'running', startedAt: new Date() };
        this.runs.set(runId, run);

        await new Promise(r => setTimeout(r, 500)); // Simulate processing

        try {
          const output = await this.executeNode(node, currentOutput, variables);
          run.nodeResults[node.id] = {
            status: 'completed',
            input: currentOutput,
            output,
            duration: 500,
            startedAt: run.nodeResults[node.id].startedAt,
            completedAt: new Date(),
          };
          currentOutput = output;
          run.creditsUsed += this.getNodeCreditCost(node);
        } catch (error) {
          run.nodeResults[node.id] = {
            status: 'failed',
            input: currentOutput,
            error: error instanceof Error ? error.message : 'Unknown error',
            completedAt: new Date(),
          };
          throw error;
        }

        this.runs.set(runId, run);
      }

      run.status = 'completed';
      run.output = currentOutput;
      run.completedAt = new Date();
      run.duration = run.completedAt.getTime() - run.startedAt.getTime();

      // Update workflow stats
      workflow.runCount++;
      workflow.lastRunAt = new Date();
      this.workflows.set(workflow.id, workflow);

    } catch (error) {
      run.status = 'failed';
      run.error = error instanceof Error ? error.message : 'Execution failed';
      run.completedAt = new Date();
      run.duration = run.completedAt.getTime() - run.startedAt.getTime();
    }

    this.runs.set(runId, run);
  }

  private async executeNode(node: WorkflowNode, input: any, variables: Record<string, any>): Promise<any> {
    switch (node.type) {
      case 'trigger':
        return input;

      case 'ai':
        // Mock AI execution
        return {
          text: `[AI Output for ${node.name}] Processed with model ${node.config.model || 'default'}`,
          metadata: { model: node.config.model, task: node.config.task },
        };

      case 'transform':
        return { transformed: true, data: input, format: node.config.format };

      case 'condition':
        const condition = node.config.condition || 'true';
        return { passed: true, input };

      case 'action':
        return { action: node.config.action, executed: true, input };

      case 'output':
        return input;

      default:
        return input;
    }
  }

  private getNodeCreditCost(node: WorkflowNode): number {
    if (node.type === 'ai') return 5;
    if (node.type === 'transform') return 1;
    return 0;
  }

  async getRun(runId: string): Promise<WorkflowRun | null> {
    return this.runs.get(runId) || null;
  }

  async listRuns(workflowId: string, userId: string): Promise<WorkflowRun[]> {
    return Array.from(this.runs.values())
      .filter(r => r.workflowId === workflowId && r.userId === userId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  }

  // Templates
  async listTemplates(category?: string): Promise<WorkflowTemplate[]> {
    let templates = [...workflowTemplates];
    if (category) {
      templates = templates.filter(t => t.category === category);
    }
    return templates.sort((a, b) => b.usageCount - a.usageCount);
  }

  async getTemplate(templateId: string): Promise<WorkflowTemplate | null> {
    return workflowTemplates.find(t => t.id === templateId) || null;
  }

  getTemplateCategories(): string[] {
    return [...new Set(workflowTemplates.map(t => t.category))].sort();
  }
}

// Export singleton
export const workflowService = new WorkflowService();

// Convenience exports
export async function createWorkflow(params: Parameters<WorkflowService['createWorkflow']>[0]) {
  return workflowService.createWorkflow(params);
}

export async function runWorkflow(workflowId: string, userId: string, input?: Record<string, any>) {
  return workflowService.runWorkflow(workflowId, userId, input);
}

export async function listWorkflowTemplates(category?: string) {
  return workflowService.listTemplates(category);
}










