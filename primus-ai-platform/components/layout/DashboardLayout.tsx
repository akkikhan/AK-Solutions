'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  LayoutDashboard,
  MessageSquare,
  Image,
  Mic,
  Video,
  FileText,
  User,
  Code,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Bell,
  Search,
  Sparkles,
  Grid,
  ShoppingBag,
  Key,
  Bot,
  Plug,
  Brain,
  Package,
  Smartphone,
  Apple,
  Globe,
  Shield,
  Server,
  Lightbulb,
} from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const mainNavItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'AI Apps', href: '/apps', icon: Grid },
  { name: 'API Marketplace', href: '/api-marketplace', icon: ShoppingBag },
  { name: 'API Keys', href: '/api-keys', icon: Key },
  { name: 'Clients', href: '/clients', icon: Code },
];

const aiToolItems = [
  { name: 'Text Generator', href: '/tools/text-generator', icon: MessageSquare },
  { name: 'Image Generator', href: '/tools/image-generator', icon: Image },
  { name: 'Voice Generator', href: '/tools/voice-generator', icon: Mic },
  { name: 'Video Generator', href: '/tools/video-generator', icon: Video },
  { name: 'Document Editor', href: '/tools/document-editor', icon: FileText },
  { name: 'Avatar Creator', href: '/tools/avatar-creator', icon: User },
  { name: 'Code Assistant', href: '/tools/code-assistant', icon: Code },
  { name: 'Idea Generator', href: '/tools/idea-generator', icon: Lightbulb },
];

const advancedToolItems = [
  { name: 'Model Hub', href: '/tools/model-hub', icon: Brain },
  { name: 'Agent Builder', href: '/tools/agent-builder', icon: Bot },
  { name: 'MCP Builder', href: '/tools/mcp-builder', icon: Plug },
];

const builderToolItems = [
  { name: 'Component Builder', href: '/tools/component-builder', icon: Package },
  { name: 'Website Builder', href: '/tools/website-builder', icon: Globe },
  { name: 'APK Builder', href: '/tools/apk-builder', icon: Smartphone },
  { name: 'iOS Builder', href: '/tools/ios-builder', icon: Apple },
];

const enterpriseItems = [
  { name: 'Security & Governance', href: '/settings/security', icon: Shield },
  { name: 'Infrastructure', href: '/settings/infrastructure', icon: Server },
];

const accountItems = [
  { name: 'Credits & Billing', href: '/credits', icon: CreditCard },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;

  const handleLogout = () => {
    signOut({ callbackUrl: '/login' });
  };
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>('tools');

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const NavLink = ({ item }: { item: { name: string; href: string; icon: React.ComponentType<{ className?: string }> } }) => {
    const isActive = pathname === item.href;
    return (
      <Link
        href={item.href}
        className={`
          flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
          ${isActive
            ? 'bg-teal-600/20 text-teal-400 border border-teal-600/30'
            : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }
        `}
      >
        <item.icon className="w-5 h-5" />
        {isSidebarOpen && <span className="text-sm font-medium">{item.name}</span>}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-40 h-screen
          bg-slate-900/95 backdrop-blur-xl border-r border-slate-800
          transition-all duration-300 flex flex-col
          ${isSidebarOpen ? 'w-64' : 'w-20'}
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="p-4 border-b border-slate-800">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6 text-white" />
            </div>
            {isSidebarOpen && (
              <span className="text-lg font-bold text-white">
                Primus<span className="text-teal-400">AI</span>
              </span>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Main Navigation */}
          <div className="space-y-1">
            {mainNavItems.map((item) => (
              <NavLink key={item.name} item={item} />
            ))}
          </div>

          {/* AI Tools */}
          <div>
            <button
              onClick={() => toggleSection('tools')}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider"
            >
              {isSidebarOpen && <span>AI Tools</span>}
              {isSidebarOpen && (
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSection === 'tools' ? 'rotate-180' : ''}`} />
              )}
            </button>
            <AnimatePresence>
              {(expandedSection === 'tools' || !isSidebarOpen) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {aiToolItems.map((item) => (
                    <NavLink key={item.name} item={item} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Advanced Tools */}
          <div>
            <button
              onClick={() => toggleSection('advanced')}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider"
            >
              {isSidebarOpen && <span>Advanced</span>}
              {isSidebarOpen && (
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSection === 'advanced' ? 'rotate-180' : ''}`} />
              )}
            </button>
            <AnimatePresence>
              {(expandedSection === 'advanced' || !isSidebarOpen) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {advancedToolItems.map((item) => (
                    <NavLink key={item.name} item={item} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Builders */}
          <div>
            <button
              onClick={() => toggleSection('builders')}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider"
            >
              {isSidebarOpen && <span>Builders</span>}
              {isSidebarOpen && (
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSection === 'builders' ? 'rotate-180' : ''}`} />
              )}
            </button>
            <AnimatePresence>
              {(expandedSection === 'builders' || !isSidebarOpen) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {builderToolItems.map((item) => (
                    <NavLink key={item.name} item={item} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Enterprise - Goal 3 */}
          <div>
            <button
              onClick={() => toggleSection('enterprise')}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider"
            >
              {isSidebarOpen && <span>Enterprise</span>}
              {isSidebarOpen && (
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSection === 'enterprise' ? 'rotate-180' : ''}`} />
              )}
            </button>
            <AnimatePresence>
              {(expandedSection === 'enterprise' || !isSidebarOpen) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {enterpriseItems.map((item) => (
                    <NavLink key={item.name} item={item} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Account */}
          <div>
            <button
              onClick={() => toggleSection('account')}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider"
            >
              {isSidebarOpen && <span>Account</span>}
              {isSidebarOpen && (
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSection === 'account' ? 'rotate-180' : ''}`} />
              )}
            </button>
            <AnimatePresence>
              {(expandedSection === 'account' || !isSidebarOpen) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {accountItems.map((item) => (
                    <NavLink key={item.name} item={item} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Credits Display */}
        {isSidebarOpen && user && (
          <div className="p-4 border-t border-slate-800">
            <div className="p-3 rounded-xl bg-gradient-to-r from-teal-900/50 to-slate-900 border border-teal-800/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400">Available Credits</span>
                <Sparkles className="w-4 h-4 text-teal-400" />
              </div>
              <p className="text-2xl font-bold text-white">{user.credits.toLocaleString()}</p>
              <Link href="/credits" className="text-xs text-teal-400 hover:text-teal-300 mt-1 block">
                Buy more credits →
              </Link>
            </div>
          </div>
        )}

        {/* User Profile */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-orange-500 flex items-center justify-center shrink-0">
              <span className="text-white font-semibold">
                {user?.name?.charAt(0) || 'U'}
              </span>
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              </div>
            )}
            {isSidebarOpen && (
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
          <div className="flex items-center justify-between px-4 lg:px-8 h-16">
            <div className="flex items-center gap-4">
              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-slate-400 hover:text-white"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              {/* Sidebar Toggle (Desktop) */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden lg:block p-2 text-slate-400 hover:text-white"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Search */}
              <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-xl border border-slate-700 w-80">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search AI tools..."
                  className="bg-transparent border-none outline-none text-white placeholder-slate-500 text-sm w-full"
                />
                <kbd className="hidden lg:block px-2 py-0.5 text-xs text-slate-500 bg-slate-700 rounded">⌘K</kbd>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button className="relative p-2 text-slate-400 hover:text-white transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-teal-500 rounded-full" />
              </button>

              {/* Quick Action */}
              <Link
                href="/tools/text-generator"
                className="hidden sm:flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium rounded-xl transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                New Chat
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

