'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  DollarSign,
  Activity,
  TrendingUp,
  BarChart3,
  PieChart,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Search,
  MoreVertical,
  Zap,
  Shield,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';

const mockUsers = [
  { id: '1', name: 'John Doe', email: 'john@example.com', plan: 'professional', credits: 4500, status: 'active', joined: '2024-01-15' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', plan: 'enterprise', credits: 24000, status: 'active', joined: '2024-02-01' },
  { id: '3', name: 'Bob Wilson', email: 'bob@example.com', plan: 'starter', credits: 850, status: 'active', joined: '2024-03-10' },
  { id: '4', name: 'Alice Brown', email: 'alice@example.com', plan: 'free', credits: 45, status: 'inactive', joined: '2024-04-05' },
  { id: '5', name: 'Charlie Davis', email: 'charlie@example.com', plan: 'professional', credits: 3200, status: 'active', joined: '2024-04-20' },
];

const mockAppUsage = [
  { name: 'Primus Chat', usage: 125000, percentage: 35 },
  { name: 'Primus Imagine', usage: 89000, percentage: 25 },
  { name: 'Primus Code', usage: 78000, percentage: 22 },
  { name: 'Primus Voice', usage: 67000, percentage: 18 },
];

const recentTransactions = [
  { id: '1', user: 'John Doe', amount: 29.99, type: 'subscription', status: 'completed', date: '2024-12-14' },
  { id: '2', user: 'Jane Smith', amount: 149.99, type: 'credits', status: 'completed', date: '2024-12-14' },
  { id: '3', user: 'Bob Wilson', amount: 9.99, type: 'subscription', status: 'completed', date: '2024-12-13' },
  { id: '4', user: 'Alice Brown', amount: 34.99, type: 'credits', status: 'pending', date: '2024-12-13' },
];

export default function AdminPage() {
  const [dateRange, setDateRange] = useState('7d');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    { label: 'Total Users', value: '12,458', change: '+12%', icon: Users, color: 'text-blue-400', bgColor: 'bg-blue-600/20' },
    { label: 'Revenue (MTD)', value: '$45,230', change: '+28%', icon: DollarSign, color: 'text-green-400', bgColor: 'bg-green-600/20' },
    { label: 'Generations Today', value: '156,789', change: '+15%', icon: Activity, color: 'text-purple-400', bgColor: 'bg-purple-600/20' },
    { label: 'API Calls', value: '2.4M', change: '+32%', icon: Zap, color: 'text-orange-400', bgColor: 'bg-orange-600/20' },
  ];

  const systemHealth = [
    { name: 'API Gateway', status: 'operational', latency: '45ms' },
    { name: 'AI Models', status: 'operational', latency: '120ms' },
    { name: 'Database', status: 'operational', latency: '12ms' },
    { name: 'CDN', status: 'degraded', latency: '85ms' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-slate-400">Monitor platform metrics and manage users</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button variant="secondary" size="sm" leftIcon={<Download className="w-4 h-4" />}>
            Export
          </Button>
          <Button variant="ghost" size="sm" leftIcon={<RefreshCw className="w-4 h-4" />}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card variant="glass">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <p className={`text-sm ${stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'} mt-1`}>
                    {stat.change.startsWith('+') ? (
                      <ArrowUpRight className="w-3 h-3 inline mr-1" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3 inline mr-1" />
                    )}
                    {stat.change} vs last period
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* App Usage Chart */}
        <Card variant="glass" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">App Usage Distribution</h2>
            <Button variant="ghost" size="sm">
              <BarChart3 className="w-4 h-4 mr-2" />
              Details
            </Button>
          </div>
          <div className="space-y-4">
            {mockAppUsage.map((app, index) => (
              <div key={app.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white">{app.name}</span>
                  <span className="text-slate-400">{app.usage.toLocaleString()} uses</span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${app.percentage}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className="h-full bg-gradient-to-r from-teal-600 to-teal-400 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* System Health */}
        <Card variant="glass">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">System Health</h2>
            <Badge variant="success">All Systems</Badge>
          </div>
          <div className="space-y-3">
            {systemHealth.map((system) => (
              <div key={system.name} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30">
                <div className="flex items-center gap-3">
                  {system.status === 'operational' ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  )}
                  <span className="text-white">{system.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-400">{system.latency}</p>
                  <Badge 
                    variant={system.status === 'operational' ? 'success' : 'warning'} 
                    size="sm"
                    className="capitalize"
                  >
                    {system.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Users Table */}
      <Card variant="glass" padding="none">
        <div className="p-6 border-b border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-white">Recent Users</h2>
            <div className="flex items-center gap-3">
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
                className="w-64"
              />
              <Button variant="ghost" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left p-4 text-sm font-medium text-slate-400">User</th>
                <th className="text-left p-4 text-sm font-medium text-slate-400">Plan</th>
                <th className="text-left p-4 text-sm font-medium text-slate-400">Credits</th>
                <th className="text-left p-4 text-sm font-medium text-slate-400">Status</th>
                <th className="text-left p-4 text-sm font-medium text-slate-400">Joined</th>
                <th className="text-right p-4 text-sm font-medium text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockUsers.map((user) => (
                <tr key={user.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-orange-500 flex items-center justify-center text-white font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white font-medium">{user.name}</p>
                        <p className="text-sm text-slate-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant="primary" className="capitalize">{user.plan}</Badge>
                  </td>
                  <td className="p-4">
                    <span className="text-white">{user.credits.toLocaleString()}</span>
                  </td>
                  <td className="p-4">
                    <Badge variant={user.status === 'active' ? 'success' : 'warning'} className="capitalize">
                      {user.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-slate-400">{user.joined}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-800 flex items-center justify-between">
          <p className="text-sm text-slate-400">Showing 5 of 12,458 users</p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" disabled>Previous</Button>
            <Button variant="ghost" size="sm">Next</Button>
          </div>
        </div>
      </Card>

      {/* Recent Transactions */}
      <Card variant="glass">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Recent Transactions</h2>
          <Button variant="ghost" size="sm">View All</Button>
        </div>
        <div className="space-y-3">
          {recentTransactions.map((txn) => (
            <div key={txn.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-green-600/20 text-green-400">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-white font-medium">{txn.user}</p>
                  <p className="text-sm text-slate-400 capitalize">{txn.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">${txn.amount}</p>
                <Badge variant={txn.status === 'completed' ? 'success' : 'warning'} size="sm" className="capitalize">
                  {txn.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

