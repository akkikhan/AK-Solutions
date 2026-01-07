import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Primus AI Platform',
  tagline: 'Enterprise-Grade AI Tools for Everyone',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://docs.primussolutions.ai',
  baseUrl: '/',

  organizationName: 'primus-solutions',
  projectName: 'primus-ai-platform',

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  markdown: {
    format: 'mdx',
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/primus-solutions/primus-ai-platform/tree/main/documentation/',
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          editUrl: 'https://github.com/primus-solutions/primus-ai-platform/tree/main/documentation/',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/primus-social-card.jpg',
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Primus AI Platform',
      logo: {
        alt: 'Primus AI Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          type: 'docSidebar',
          sidebarId: 'apiSidebar',
          position: 'left',
          label: 'API Reference',
        },
        {to: '/blog', label: 'Changelog', position: 'left'},
        {
          href: 'https://github.com/primus-solutions/primus-ai-platform',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            {label: 'Getting Started', to: '/docs/getting-started'},
            {label: 'Architecture', to: '/docs/architecture/overview'},
            {label: 'API Reference', to: '/docs/api/overview'},
          ],
        },
        {
          title: 'Guides',
          items: [
            {label: 'User Guide', to: '/docs/guides/user-guide'},
            {label: 'Developer Guide', to: '/docs/guides/developer-guide'},
            {label: 'Deployment', to: '/docs/deployment/overview'},
          ],
        },
        {
          title: 'Community',
          items: [
            {label: 'GitHub', href: 'https://github.com/primus-solutions'},
            {label: 'Discord', href: 'https://discord.gg/primus'},
            {label: 'Twitter', href: 'https://twitter.com/primussolutions'},
          ],
        },
        {
          title: 'More',
          items: [
            {label: 'Changelog', to: '/blog'},
            {label: 'Contributing', to: '/docs/contributing'},
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Primus Solutions. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'typescript', 'python'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
