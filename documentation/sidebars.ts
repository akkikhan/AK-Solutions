import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    {
      type: 'doc',
      id: 'introduction',
      label: '📖 Introduction',
    },
    {
      type: 'doc',
      id: 'getting-started',
      label: '🚀 Getting Started',
    },
    {
      type: 'category',
      label: '🏗️ Architecture',
      collapsed: false,
      items: [
        'architecture/overview',
        'architecture/tech-stack',
        'architecture/project-structure',
        'architecture/data-flow',
        'architecture/ai-providers',
      ],
    },
    {
      type: 'category',
      label: '🛠️ AI Tools',
      collapsed: true,
      items: [
        'tools/overview',
        'tools/text-generator',
        'tools/image-generator',
        'tools/video-generator',
        'tools/voice-generator',
        'tools/code-assistant',
        'tools/document-editor',
        'tools/avatar-creator',
        'tools/website-builder',
        'tools/presentation-maker',
        'tools/other-tools',
      ],
    },
    {
      type: 'category',
      label: '📚 Tutorials',
      collapsed: true,
      items: [
        'tutorials/overview',
        'tutorials/first-chat',
        'tutorials/generate-images',
        'tutorials/api-integration',
        'tutorials/build-chatbot',
        'tutorials/custom-tools',
      ],
    },
    {
      type: 'category',
      label: '🔗 Integrations',
      collapsed: true,
      items: [
        'integrations/overview',
        'integrations/react',
        'integrations/nodejs',
        'integrations/python',
      ],
    },
    {
      type: 'category',
      label: '📖 Guides',
      collapsed: true,
      items: [
        'guides/user-guide',
        'guides/developer-guide',
        'guides/dashboard-features',
        'guides/authentication',
        'guides/credits-system',
        'guides/customization',
      ],
    },
    {
      type: 'category',
      label: '🔌 API Reference',
      collapsed: false,
      items: [
        'api/overview',
        'api/authentication',
        {
          type: 'category',
          label: 'Generation APIs',
          collapsed: true,
          items: [
            'api/text-generation',
            'api/image-generation',
            'api/voice-generation',
            'api/video-generation',
          ],
        },
        {
          type: 'category',
          label: 'Platform APIs',
          collapsed: true,
          items: [
            'api/conversations',
            'api/models',
            'api/files',
            'api/agents',
            'api/workflows',
          ],
        },
        {
          type: 'category',
          label: 'Local AI',
          collapsed: true,
          items: [
            'api/local-ai',
          ],
        },
        {
          type: 'category',
          label: 'App Builders',
          collapsed: true,
          items: [
            'api/builders',
          ],
        },
        {
          type: 'category',
          label: 'Enterprise APIs',
          collapsed: true,
          items: [
            'api/teams',
            'api/api-keys',
            'api/payments',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: '🚀 Deployment',
      collapsed: true,
      items: [
        'deployment/overview',
        'deployment/docker',
        'deployment/vercel',
        'deployment/environment-variables',
      ],
    },
    {
      type: 'category',
      label: '🔧 Configuration',
      collapsed: true,
      items: [
        'configuration/ai-providers',
        'configuration/database',
        'configuration/authentication',
        'configuration/storage',
      ],
    },
    {
      type: 'doc',
      id: 'faq',
      label: '❓ FAQ',
    },
    {
      type: 'doc',
      id: 'troubleshooting',
      label: '🔧 Troubleshooting',
    },
    {
      type: 'doc',
      id: 'contributing',
      label: '🤝 Contributing',
    },
  ],
  apiSidebar: [
    {
      type: 'doc',
      id: 'api/overview',
      label: 'API Overview',
    },
    {
      type: 'category',
      label: 'Generation APIs',
      items: [
        'api/text-generation',
        'api/image-generation',
        'api/voice-generation',
        'api/video-generation',
      ],
    },
    {
      type: 'category',
      label: 'Platform APIs',
      items: [
        'api/authentication',
        'api/conversations',
        'api/models',
        'api/files',
        'api/agents',
        'api/workflows',
      ],
    },
    {
      type: 'category',
      label: 'Local AI',
      items: [
        'api/local-ai',
      ],
    },
    {
      type: 'category',
      label: 'App Builders',
      items: [
        'api/builders',
      ],
    },
    {
      type: 'category',
      label: 'Enterprise APIs',
      items: [
        'api/teams',
        'api/api-keys',
        'api/payments',
      ],
    },
  ],
};

export default sidebars;
