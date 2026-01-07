// Plugin/Extension Service
// Manages third-party integrations and custom extensions

export interface Plugin {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  category: string;
  icon: string;
  permissions: string[];
  configSchema?: Record<string, any>;
  webhookUrl?: string;
  status: 'active' | 'inactive' | 'pending' | 'error';
  installCount: number;
  rating: number;
  isOfficial: boolean;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PluginInstallation {
  id: string;
  pluginId: string;
  userId: string;
  teamId?: string;
  config: Record<string, any>;
  status: 'enabled' | 'disabled' | 'error';
  lastUsed?: Date;
  installedAt: Date;
}

export interface Integration {
  id: string;
  name: string;
  provider: string;
  type: 'oauth' | 'api_key' | 'webhook';
  description: string;
  icon: string;
  scopes?: string[];
  configFields: {
    name: string;
    type: 'text' | 'password' | 'url' | 'select';
    label: string;
    required: boolean;
    options?: string[];
  }[];
  category: string;
  isPopular: boolean;
}

// Available plugins catalog
const pluginsCatalog: Plugin[] = [
  {
    id: 'slack-notifier',
    name: 'Slack Notifier',
    description: 'Send AI results and notifications to Slack channels',
    version: '1.2.0',
    author: 'Primus Team',
    category: 'Communication',
    icon: '/icons/plugins/slack.svg',
    permissions: ['notifications', 'webhooks'],
    configSchema: {
      webhookUrl: { type: 'string', required: true },
      channel: { type: 'string', required: false },
      notifyOn: { type: 'array', items: 'string', default: ['completion', 'error'] },
    },
    status: 'active',
    installCount: 5420,
    rating: 4.7,
    isOfficial: true,
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Save and load files from Google Drive',
    version: '2.0.1',
    author: 'Primus Team',
    category: 'Storage',
    icon: '/icons/plugins/google-drive.svg',
    permissions: ['files:read', 'files:write', 'oauth'],
    status: 'active',
    installCount: 8930,
    rating: 4.8,
    isOfficial: true,
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'notion-sync',
    name: 'Notion Sync',
    description: 'Sync AI-generated content with Notion pages',
    version: '1.5.0',
    author: 'Primus Team',
    category: 'Productivity',
    icon: '/icons/plugins/notion.svg',
    permissions: ['files:read', 'files:write', 'oauth'],
    status: 'active',
    installCount: 6210,
    rating: 4.6,
    isOfficial: true,
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'github-integration',
    name: 'GitHub Integration',
    description: 'Commit code, create PRs, and manage repos with AI',
    version: '1.8.2',
    author: 'Primus Team',
    category: 'Development',
    icon: '/icons/plugins/github.svg',
    permissions: ['code', 'files:write', 'oauth'],
    status: 'active',
    installCount: 12450,
    rating: 4.9,
    isOfficial: true,
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'zapier-connector',
    name: 'Zapier Connector',
    description: 'Connect to 5000+ apps via Zapier webhooks',
    version: '2.1.0',
    author: 'Primus Team',
    category: 'Automation',
    icon: '/icons/plugins/zapier.svg',
    permissions: ['webhooks', 'triggers'],
    status: 'active',
    installCount: 7890,
    rating: 4.5,
    isOfficial: true,
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'analytics-dashboard',
    name: 'Analytics Dashboard',
    description: 'Advanced usage analytics and insights',
    version: '1.3.0',
    author: 'Primus Team',
    category: 'Analytics',
    icon: '/icons/plugins/analytics.svg',
    permissions: ['analytics:read'],
    status: 'active',
    installCount: 4560,
    rating: 4.4,
    isOfficial: true,
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Available integrations
const integrationsCatalog: Integration[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    provider: 'OpenAI',
    type: 'api_key',
    description: 'Connect your OpenAI account for GPT-4 and DALL-E access',
    icon: '/icons/integrations/openai.svg',
    configFields: [
      { name: 'apiKey', type: 'password', label: 'API Key', required: true },
      { name: 'organization', type: 'text', label: 'Organization ID (optional)', required: false },
    ],
    category: 'AI Provider',
    isPopular: true,
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    provider: 'Anthropic',
    type: 'api_key',
    description: 'Connect your Anthropic account for Claude access',
    icon: '/icons/integrations/anthropic.svg',
    configFields: [
      { name: 'apiKey', type: 'password', label: 'API Key', required: true },
    ],
    category: 'AI Provider',
    isPopular: true,
  },
  {
    id: 'google-ai',
    name: 'Google AI',
    provider: 'Google',
    type: 'api_key',
    description: 'Connect Google AI for Gemini models',
    icon: '/icons/integrations/google.svg',
    configFields: [
      { name: 'apiKey', type: 'password', label: 'API Key', required: true },
    ],
    category: 'AI Provider',
    isPopular: true,
  },
  {
    id: 'azure',
    name: 'Azure OpenAI',
    provider: 'Microsoft',
    type: 'api_key',
    description: 'Use Azure-hosted OpenAI models',
    icon: '/icons/integrations/azure.svg',
    configFields: [
      { name: 'endpoint', type: 'url', label: 'Endpoint URL', required: true },
      { name: 'apiKey', type: 'password', label: 'API Key', required: true },
      { name: 'deployment', type: 'text', label: 'Deployment Name', required: true },
    ],
    category: 'AI Provider',
    isPopular: false,
  },
  {
    id: 'slack',
    name: 'Slack',
    provider: 'Slack',
    type: 'oauth',
    description: 'Send notifications and interact via Slack',
    icon: '/icons/integrations/slack.svg',
    scopes: ['chat:write', 'channels:read', 'users:read'],
    configFields: [],
    category: 'Communication',
    isPopular: true,
  },
  {
    id: 'discord',
    name: 'Discord',
    provider: 'Discord',
    type: 'webhook',
    description: 'Send notifications to Discord channels',
    icon: '/icons/integrations/discord.svg',
    configFields: [
      { name: 'webhookUrl', type: 'url', label: 'Webhook URL', required: true },
    ],
    category: 'Communication',
    isPopular: true,
  },
  {
    id: 'github',
    name: 'GitHub',
    provider: 'GitHub',
    type: 'oauth',
    description: 'Access repositories and create commits',
    icon: '/icons/integrations/github.svg',
    scopes: ['repo', 'read:user'],
    configFields: [],
    category: 'Development',
    isPopular: true,
  },
  {
    id: 'stripe',
    name: 'Stripe',
    provider: 'Stripe',
    type: 'api_key',
    description: 'Manage payments and subscriptions',
    icon: '/icons/integrations/stripe.svg',
    configFields: [
      { name: 'secretKey', type: 'password', label: 'Secret Key', required: true },
      { name: 'publishableKey', type: 'text', label: 'Publishable Key', required: true },
    ],
    category: 'Payments',
    isPopular: true,
  },
];

// Plugin Service
class PluginService {
  private installations: Map<string, PluginInstallation> = new Map();
  private userIntegrations: Map<string, { integrationId: string; config: Record<string, any>; status: string }[]> = new Map();

  // Plugins
  async listPlugins(filters?: {
    category?: string;
    isOfficial?: boolean;
    status?: string;
  }): Promise<Plugin[]> {
    let plugins = [...pluginsCatalog];

    if (filters?.category) {
      plugins = plugins.filter(p => p.category === filters.category);
    }
    if (filters?.isOfficial !== undefined) {
      plugins = plugins.filter(p => p.isOfficial === filters.isOfficial);
    }
    if (filters?.status) {
      plugins = plugins.filter(p => p.status === filters.status);
    }

    return plugins.sort((a, b) => b.installCount - a.installCount);
  }

  async getPlugin(pluginId: string): Promise<Plugin | null> {
    return pluginsCatalog.find(p => p.id === pluginId) || null;
  }

  async installPlugin(params: {
    pluginId: string;
    userId: string;
    teamId?: string;
    config?: Record<string, any>;
  }): Promise<PluginInstallation> {
    const plugin = await this.getPlugin(params.pluginId);
    if (!plugin) throw new Error('Plugin not found');

    const installation: PluginInstallation = {
      id: `inst_${Date.now()}`,
      pluginId: params.pluginId,
      userId: params.userId,
      teamId: params.teamId,
      config: params.config || {},
      status: 'enabled',
      installedAt: new Date(),
    };

    this.installations.set(installation.id, installation);
    
    // Update install count
    plugin.installCount++;

    return installation;
  }

  async uninstallPlugin(installationId: string, userId: string): Promise<boolean> {
    const installation = this.installations.get(installationId);
    if (!installation || installation.userId !== userId) return false;

    this.installations.delete(installationId);
    return true;
  }

  async updatePluginConfig(installationId: string, userId: string, config: Record<string, any>): Promise<PluginInstallation | null> {
    const installation = this.installations.get(installationId);
    if (!installation || installation.userId !== userId) return null;

    installation.config = { ...installation.config, ...config };
    this.installations.set(installationId, installation);
    return installation;
  }

  async getUserPlugins(userId: string): Promise<(PluginInstallation & { plugin: Plugin | null })[]> {
    const installations = Array.from(this.installations.values())
      .filter(i => i.userId === userId);

    return Promise.all(installations.map(async i => ({
      ...i,
      plugin: await this.getPlugin(i.pluginId),
    })));
  }

  // Integrations
  async listIntegrations(category?: string): Promise<Integration[]> {
    let integrations = [...integrationsCatalog];
    
    if (category) {
      integrations = integrations.filter(i => i.category === category);
    }

    return integrations.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
  }

  async getIntegration(integrationId: string): Promise<Integration | null> {
    return integrationsCatalog.find(i => i.id === integrationId) || null;
  }

  async connectIntegration(params: {
    integrationId: string;
    userId: string;
    config: Record<string, any>;
  }): Promise<{ success: boolean; error?: string }> {
    const integration = await this.getIntegration(params.integrationId);
    if (!integration) return { success: false, error: 'Integration not found' };

    // Validate required config fields
    for (const field of integration.configFields) {
      if (field.required && !params.config[field.name]) {
        return { success: false, error: `${field.label} is required` };
      }
    }

    const userIntegrations = this.userIntegrations.get(params.userId) || [];
    
    // Remove existing connection if any
    const existingIndex = userIntegrations.findIndex(i => i.integrationId === params.integrationId);
    if (existingIndex >= 0) {
      userIntegrations.splice(existingIndex, 1);
    }

    userIntegrations.push({
      integrationId: params.integrationId,
      config: params.config,
      status: 'connected',
    });

    this.userIntegrations.set(params.userId, userIntegrations);
    return { success: true };
  }

  async disconnectIntegration(integrationId: string, userId: string): Promise<boolean> {
    const userIntegrations = this.userIntegrations.get(userId) || [];
    const index = userIntegrations.findIndex(i => i.integrationId === integrationId);
    
    if (index < 0) return false;

    userIntegrations.splice(index, 1);
    this.userIntegrations.set(userId, userIntegrations);
    return true;
  }

  async getUserIntegrations(userId: string): Promise<{
    integration: Integration | null;
    status: string;
    hasConfig: boolean;
  }[]> {
    const userIntegrations = this.userIntegrations.get(userId) || [];
    
    return Promise.all(userIntegrations.map(async ui => ({
      integration: await this.getIntegration(ui.integrationId),
      status: ui.status,
      hasConfig: Object.keys(ui.config).length > 0,
    })));
  }

  // Categories
  getPluginCategories(): string[] {
    return [...new Set(pluginsCatalog.map(p => p.category))].sort();
  }

  getIntegrationCategories(): string[] {
    return [...new Set(integrationsCatalog.map(i => i.category))].sort();
  }
}

// Export singleton
export const pluginService = new PluginService();

// Convenience exports
export async function listPlugins(filters?: Parameters<PluginService['listPlugins']>[0]) {
  return pluginService.listPlugins(filters);
}

export async function installPlugin(params: Parameters<PluginService['installPlugin']>[0]) {
  return pluginService.installPlugin(params);
}

export async function listIntegrations(category?: string) {
  return pluginService.listIntegrations(category);
}

export async function connectIntegration(params: Parameters<PluginService['connectIntegration']>[0]) {
  return pluginService.connectIntegration(params);
}










