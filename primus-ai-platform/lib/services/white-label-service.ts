// White-Label Service
// Enables customization of the platform for enterprise clients

export interface WhiteLabelConfig {
  id: string;
  tenantId: string;
  domain: string;
  branding: {
    name: string;
    logo: string;
    logoLight?: string;
    logoDark?: string;
    favicon: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    fontFamily?: string;
  };
  theme: {
    mode: 'light' | 'dark' | 'auto';
    customCss?: string;
    headerStyle?: 'default' | 'minimal' | 'custom';
    footerStyle?: 'default' | 'minimal' | 'hidden';
  };
  features: {
    hideWorkflows: boolean;
    hideModelsHub: boolean;
    hidePlugins: boolean;
    hidePricing: boolean;
    customLandingPage: boolean;
    customDashboard: boolean;
  };
  pages: {
    landing?: { title: string; content: string };
    terms?: string;
    privacy?: string;
    support?: { email: string; url?: string };
  };
  emails: {
    fromName: string;
    fromEmail: string;
    replyTo?: string;
    templates?: Record<string, string>;
  };
  analytics: {
    googleAnalyticsId?: string;
    mixpanelToken?: string;
    customScripts?: string[];
  };
  sso: {
    enabled: boolean;
    provider?: string;
    config?: Record<string, any>;
  };
  status: 'active' | 'inactive' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantDomain {
  domain: string;
  tenantId: string;
  verified: boolean;
  ssl: {
    enabled: boolean;
    autoRenew: boolean;
    expiresAt?: Date;
  };
  dnsRecords: {
    type: string;
    name: string;
    value: string;
    verified: boolean;
  }[];
  createdAt: Date;
}

// White-Label Service
class WhiteLabelService {
  private configs: Map<string, WhiteLabelConfig> = new Map();
  private domains: Map<string, TenantDomain> = new Map();

  constructor() {
    this.initializeDemo();
  }

  private initializeDemo(): void {
    const demoConfig: WhiteLabelConfig = {
      id: 'wl-demo',
      tenantId: 'tenant-demo',
      domain: 'demo.primussolutions.ai',
      branding: {
        name: 'Demo AI Platform',
        logo: '/images/demo-logo.svg',
        favicon: '/favicon.ico',
        primaryColor: '#6366f1',
        secondaryColor: '#8b5cf6',
        accentColor: '#10b981',
      },
      theme: {
        mode: 'dark',
        headerStyle: 'default',
        footerStyle: 'default',
      },
      features: {
        hideWorkflows: false,
        hideModelsHub: false,
        hidePlugins: false,
        hidePricing: false,
        customLandingPage: false,
        customDashboard: false,
      },
      pages: {
        support: { email: 'support@primussolutions.ai' },
      },
      emails: {
        fromName: 'Primus AI',
        fromEmail: 'noreply@primussolutions.ai',
      },
      analytics: {},
      sso: { enabled: false },
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.configs.set(demoConfig.id, demoConfig);
  }

  async createConfig(params: {
    tenantId: string;
    domain: string;
    branding: Partial<WhiteLabelConfig['branding']>;
  }): Promise<WhiteLabelConfig> {
    const config: WhiteLabelConfig = {
      id: `wl_${Date.now()}`,
      tenantId: params.tenantId,
      domain: params.domain,
      branding: {
        name: params.branding.name || 'AI Platform',
        logo: params.branding.logo || '/images/logo.svg',
        favicon: params.branding.favicon || '/favicon.ico',
        primaryColor: params.branding.primaryColor || '#6366f1',
        secondaryColor: params.branding.secondaryColor || '#8b5cf6',
        accentColor: params.branding.accentColor || '#10b981',
        ...params.branding,
      },
      theme: { mode: 'auto', headerStyle: 'default', footerStyle: 'default' },
      features: {
        hideWorkflows: false,
        hideModelsHub: false,
        hidePlugins: false,
        hidePricing: false,
        customLandingPage: false,
        customDashboard: false,
      },
      pages: {},
      emails: {
        fromName: params.branding.name || 'AI Platform',
        fromEmail: `noreply@${params.domain}`,
      },
      analytics: {},
      sso: { enabled: false },
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.configs.set(config.id, config);
    return config;
  }

  async getConfigByDomain(domain: string): Promise<WhiteLabelConfig | null> {
    return Array.from(this.configs.values()).find(c => c.domain === domain) || null;
  }

  async getConfigByTenant(tenantId: string): Promise<WhiteLabelConfig | null> {
    return Array.from(this.configs.values()).find(c => c.tenantId === tenantId) || null;
  }

  async updateConfig(configId: string, updates: Partial<WhiteLabelConfig>): Promise<WhiteLabelConfig | null> {
    const config = this.configs.get(configId);
    if (!config) return null;

    const updated: WhiteLabelConfig = {
      ...config,
      ...updates,
      id: config.id,
      tenantId: config.tenantId,
      createdAt: config.createdAt,
      updatedAt: new Date(),
    };

    this.configs.set(configId, updated);
    return updated;
  }

  async addDomain(params: {
    domain: string;
    tenantId: string;
  }): Promise<TenantDomain> {
    const tenantDomain: TenantDomain = {
      domain: params.domain,
      tenantId: params.tenantId,
      verified: false,
      ssl: { enabled: false, autoRenew: true },
      dnsRecords: [
        {
          type: 'CNAME',
          name: params.domain,
          value: 'app.primussolutions.ai',
          verified: false,
        },
        {
          type: 'TXT',
          name: `_primus.${params.domain}`,
          value: `primus-verify=${params.tenantId}`,
          verified: false,
        },
      ],
      createdAt: new Date(),
    };

    this.domains.set(params.domain, tenantDomain);
    return tenantDomain;
  }

  async verifyDomain(domain: string): Promise<{ verified: boolean; errors?: string[] }> {
    const tenantDomain = this.domains.get(domain);
    if (!tenantDomain) {
      return { verified: false, errors: ['Domain not found'] };
    }

    // Mock verification - in production would check DNS
    await new Promise(r => setTimeout(r, 500));
    
    tenantDomain.verified = true;
    tenantDomain.ssl.enabled = true;
    tenantDomain.dnsRecords.forEach(r => r.verified = true);
    this.domains.set(domain, tenantDomain);

    return { verified: true };
  }

  async getDomain(domain: string): Promise<TenantDomain | null> {
    return this.domains.get(domain) || null;
  }

  async listDomains(tenantId: string): Promise<TenantDomain[]> {
    return Array.from(this.domains.values()).filter(d => d.tenantId === tenantId);
  }

  // Generate CSS from branding config
  generateCustomCss(config: WhiteLabelConfig): string {
    return `
:root {
  --primary: ${config.branding.primaryColor};
  --secondary: ${config.branding.secondaryColor};
  --accent: ${config.branding.accentColor};
  ${config.branding.fontFamily ? `--font-family: ${config.branding.fontFamily};` : ''}
}

.logo {
  background-image: url(${config.branding.logo});
}

${config.theme.customCss || ''}
    `.trim();
  }
}

// Export singleton
export const whiteLabelService = new WhiteLabelService();

// Convenience exports
export async function getWhiteLabelConfig(domain: string) {
  return whiteLabelService.getConfigByDomain(domain);
}

export async function createWhiteLabelConfig(params: Parameters<WhiteLabelService['createConfig']>[0]) {
  return whiteLabelService.createConfig(params);
}










