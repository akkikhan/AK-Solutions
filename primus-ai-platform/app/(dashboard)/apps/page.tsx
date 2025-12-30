'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Search,
  MessageSquare,
  Image,
  Mic,
  Video,
  FileText,
  User,
  Code,
  BarChart,
  Languages,
  Music,
  Box,
  Presentation,
  Grid,
  Star,
  TrendingUp,
  Zap,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Camera,
  Shield,
  HelpCircle,
  Globe,
  GraduationCap,
  FileSearch,
  Briefcase,
  PenTool,
  Radio,
  Terminal,
  Scale,
  Settings,
  Gift,
  Shirt,
  Shapes,
  Palette,
  CreditCard,
  Phone,
  Subtitles,
  Film,
  Book,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { mockAIApps, appCategories } from '@/lib/mock-data/apps';

const iconMap: { [key: string]: React.ComponentType<{ className?: string }> } = {
  MessageSquare,
  Image,
  Mic,
  Video,
  FileText,
  User,
  Code,
  BarChart,
  Languages,
  Music,
  Box,
  Presentation,
  Grid,
  Sparkles,
  ShoppingBag,
  Camera,
  Shield,
  HelpCircle,
  Globe,
  GraduationCap,
  FileSearch,
  Briefcase,
  TrendingUp,
  PenTool,
  Radio,
  Terminal,
  Scale,
  Settings,
  Gift,
  Shirt,
  Shapes,
  Palette,
  CreditCard,
  Phone,
  Subtitles,
  Film,
  Book,
  UserCircle: User,
};

export default function AppsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'popular' | 'new' | 'rating'>('popular');

  const filteredApps = mockAIApps.filter((app) => {
    const matchesSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          app.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || app.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedApps = [...filteredApps].sort((a, b) => {
    if (sortBy === 'popular') return b.usage - a.usage;
    if (sortBy === 'new') return (b.isNewApp ? 1 : 0) - (a.isNewApp ? 1 : 0);
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  const featuredApps = mockAIApps.filter(app => app.isFeatured);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-white mb-2"
        >
          AI Apps Gallery
        </motion.h1>
        <p className="text-slate-400">
          Discover and use our powerful AI applications to boost your productivity
        </p>
      </div>

      {/* Featured Apps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            Featured Apps
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {featuredApps.slice(0, 3).map((app, index) => {
            const IconComponent = iconMap[app.icon] || Grid;
            return (
              <Link key={app.id} href={`/tools/${app.slug}`}>
                <Card 
                  variant="gradient" 
                  className="h-full group cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute top-4 right-4">
                    <Badge variant="accent">Featured</Badge>
                  </div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-3 rounded-xl bg-teal-600/20 text-teal-400 group-hover:scale-110 transition-transform">
                      <IconComponent className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{app.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm text-slate-400">{app.rating}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-sm text-slate-400">{app.reviews.toLocaleString()} reviews</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-slate-400 text-sm mb-4">{app.shortDescription}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-teal-400">
                      <Zap className="w-4 h-4" />
                      {app.creditCost} credits/use
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col md:flex-row gap-4"
      >
        <div className="flex-1">
          <Input
            placeholder="Search apps..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-5 h-5" />}
          />
        </div>
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
          >
            <option value="popular">Most Popular</option>
            <option value="new">Newest</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </motion.div>

      {/* Categories */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap gap-2"
      >
        {appCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`
              px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${selectedCategory === category.id
                ? 'bg-teal-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }
            `}
          >
            {category.name}
          </button>
        ))}
      </motion.div>

      {/* Apps Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        {sortedApps.map((app, index) => {
          const IconComponent = iconMap[app.icon] || Grid;
          return (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/tools/${app.slug}`}>
                <Card variant="glass" className="h-full group cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-3 rounded-xl bg-teal-600/10 text-teal-400 group-hover:scale-110 transition-transform">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div className="flex gap-1">
                      {app.isNewApp && <Badge variant="accent" size="sm">New</Badge>}
                      {app.isPopular && <Badge variant="primary" size="sm">Popular</Badge>}
                      {app.status === 'beta' && <Badge variant="warning" size="sm">Beta</Badge>}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1">{app.name}</h3>
                  <p className="text-sm text-slate-400 mb-3 line-clamp-2">{app.shortDescription}</p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-800">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-white">{app.rating}</span>
                      <span className="text-xs text-slate-500">({app.reviews.toLocaleString()})</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-teal-400">
                      <Zap className="w-3 h-3" />
                      {app.creditCost}
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Empty State */}
      {sortedApps.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-slate-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No apps found</h3>
          <p className="text-slate-400 mb-4">Try adjusting your search or filter criteria</p>
          <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}

