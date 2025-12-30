'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Menu, 
  X, 
  ChevronDown,
  Sparkles,
  Zap,
  Users,
  Code,
  CreditCard,
  Bot,
  Plug,
  Brain,
  Package,
  Smartphone,
  Apple,
  Globe,
  Layers
} from 'lucide-react';
import Button from '../ui/Button';

const navLinks = [
  { 
    name: 'Products', 
    href: '#',
    hasDropdown: true,
    dropdownItems: [
      { name: 'AI Apps Gallery', href: '/apps', icon: Sparkles, description: 'Explore our AI applications' },
      { name: 'Model Hub', href: '/tools/model-hub', icon: Brain, description: 'Browse & manage AI models' },
      { name: 'Agent Builder', href: '/tools/agent-builder', icon: Bot, description: 'Create intelligent AI agents' },
      { name: 'MCP Builder', href: '/tools/mcp-builder', icon: Plug, description: 'Build MCP server integrations' },
      { name: 'Component Builder', href: '/tools/component-builder', icon: Package, description: 'AI-powered UI components' },
      { name: 'Website Builder', href: '/tools/website-builder', icon: Globe, description: 'Build websites with AI' },
      { name: 'APK Builder', href: '/tools/apk-builder', icon: Smartphone, description: 'Create Android apps' },
      { name: 'iOS Builder', href: '/tools/ios-builder', icon: Apple, description: 'Build iOS applications' },
      { name: 'API Marketplace', href: '/api-marketplace', icon: Code, description: 'Integrate AI into your apps' },
      { name: 'Enterprise Solutions', href: '/enterprise', icon: Users, description: 'Custom solutions for teams' },
    ]
  },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Documentation', href: '/docs' },
  { name: 'About', href: '/about' },
];

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`
        fixed top-0 left-0 right-0 z-50
        transition-all duration-300
        ${isScrolled 
          ? 'bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50' 
          : 'bg-transparent'
        }
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -inset-1 rounded-xl bg-teal-500/20 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-xl font-bold text-white">
              Primus<span className="text-teal-400">Solutions</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <div
                key={link.name}
                className="relative"
                onMouseEnter={() => link.hasDropdown && setActiveDropdown(link.name)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  href={link.href}
                  className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors py-2"
                >
                  {link.name}
                  {link.hasDropdown && <ChevronDown className="w-4 h-4" />}
                </Link>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {link.hasDropdown && activeDropdown === link.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-0 mt-2 w-72 py-3 bg-slate-900 border border-slate-800 rounded-xl shadow-xl shadow-black/20"
                    >
                      {link.dropdownItems?.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          className="flex items-start gap-3 px-4 py-3 hover:bg-slate-800/50 transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                            <item.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-white font-medium">{item.name}</p>
                            <p className="text-sm text-slate-400">{item.description}</p>
                          </div>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden lg:flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden"
            >
              <div className="py-4 space-y-4 border-t border-slate-800">
                {navLinks.map((link) => (
                  <div key={link.name}>
                    <Link
                      href={link.href}
                      className="block py-2 text-slate-300 hover:text-white transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link.name}
                    </Link>
                    {link.dropdownItems && (
                      <div className="pl-4 mt-2 space-y-2">
                        {link.dropdownItems.map((item) => (
                          <Link
                            key={item.name}
                            href={item.href}
                            className="block py-2 text-sm text-slate-400 hover:text-teal-400"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div className="flex gap-4 pt-4">
                  <Link href="/login" className="flex-1">
                    <Button variant="outline" size="sm" fullWidth>
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/register" className="flex-1">
                    <Button variant="primary" size="sm" fullWidth>
                      Get Started
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default Navbar;


