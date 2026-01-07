import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/docs">
            Get Started →
          </Link>
        </div>
      </div>
    </header>
  );
}

function FeatureCard({title, description, icon}: {title: string, description: string, icon: string}) {
  return (
    <div className="col col--4">
      <div className="card margin-bottom--lg">
        <div className="card__header">
          <h3>{icon} {title}</h3>
        </div>
        <div className="card__body">
          <p>{description}</p>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    title: '20+ AI Tools',
    description: 'Text generation, image creation, voice synthesis, video production, code assistance, and more.',
    icon: '🛠️',
  },
  {
    title: 'Multi-Provider Support',
    description: 'Connect to Ollama, OpenAI, Anthropic, Google AI with automatic fallback.',
    icon: '🔌',
  },
  {
    title: 'Enterprise Ready',
    description: 'Authentication, credits system, API keys, admin dashboard, and more.',
    icon: '🏢',
  },
  {
    title: 'Modern Stack',
    description: 'Built with Next.js 16, React 19, TypeScript, Tailwind CSS, and MongoDB.',
    icon: '⚡',
  },
  {
    title: 'Easy Deployment',
    description: 'Deploy to Vercel, Docker, or any cloud platform in minutes.',
    icon: '🚀',
  },
  {
    title: 'Open & Extensible',
    description: 'Add custom tools, providers, and integrations with clean APIs.',
    icon: '🔧',
  },
];

export default function Home(): JSX.Element {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title} Documentation`}
      description="Comprehensive documentation for Primus AI Platform">
      <HomepageHeader />
      <main>
        <section className="container margin-vert--xl">
          <div className="row">
            {features.map((props, idx) => (
              <FeatureCard key={idx} {...props} />
            ))}
          </div>
        </section>
        <section className="container margin-vert--xl">
          <div className="row">
            <div className="col col--6">
              <h2>Quick Start</h2>
              <pre>
                <code>
{`# Clone the repository
git clone https://github.com/primus-solutions/primus-ai-platform.git
cd primus-solution/primus-ai-platform

# Install dependencies
npm install

# Start development server
npm run dev`}
                </code>
              </pre>
            </div>
            <div className="col col--6">
              <h2>Documentation Sections</h2>
              <ul>
                <li><Link to="/docs">📖 Introduction</Link></li>
                <li><Link to="/docs/getting-started">🚀 Getting Started</Link></li>
                <li><Link to="/docs/architecture/overview">🏗️ Architecture</Link></li>
                <li><Link to="/docs/tools/overview">🛠️ AI Tools</Link></li>
                <li><Link to="/docs/api/overview">🔌 API Reference</Link></li>
                <li><Link to="/docs/deployment/overview">📦 Deployment</Link></li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
