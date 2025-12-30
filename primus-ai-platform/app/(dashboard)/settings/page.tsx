'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  Bell,
  Shield,
  Key,
  Globe,
  Moon,
  Sun,
  Monitor,
  Trash2,
  Download,
  Lock,
  Eye,
  EyeOff,
  Check,
  Mail,
  Smartphone,
  AlertTriangle,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store/auth-store';

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('general');
  const [showPassword, setShowPassword] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [language, setLanguage] = useState('en');
  
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    marketing: false,
    updates: true,
    security: true,
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    sessionTimeout: '30',
    loginAlerts: true,
  });

  const tabs = [
    { id: 'general', name: 'General', icon: Settings },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'api', name: 'API Keys', icon: Key },
    { id: 'danger', name: 'Danger Zone', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-slate-400">Manage your account settings and preferences</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <Card variant="glass" className="lg:col-span-1 h-fit">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${activeTab === tab.id
                    ? 'bg-teal-600/20 text-teal-400 border border-teal-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }
                `}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </nav>
        </Card>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* General Settings */}
          {activeTab === 'general' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card variant="glass">
                <h2 className="text-xl font-semibold text-white mb-6">General Settings</h2>
                
                {/* Theme */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-300 mb-3">Theme</label>
                  <div className="flex gap-3">
                    {[
                      { id: 'light', name: 'Light', icon: Sun },
                      { id: 'dark', name: 'Dark', icon: Moon },
                      { id: 'system', name: 'System', icon: Monitor },
                    ].map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setTheme(option.id)}
                        className={`
                          flex items-center gap-2 px-4 py-2 rounded-xl border transition-all
                          ${theme === option.id
                            ? 'bg-teal-600/20 border-teal-500 text-teal-400'
                            : 'border-slate-700 text-slate-400 hover:border-slate-600'
                          }
                        `}
                      >
                        <option.icon className="w-4 h-4" />
                        {option.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full max-w-xs px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                    <option value="ja">日本語</option>
                    <option value="zh">中文</option>
                  </select>
                </div>

                {/* Timezone */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Timezone</label>
                  <select
                    className="w-full max-w-xs px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
                  >
                    <option value="utc">UTC (Coordinated Universal Time)</option>
                    <option value="pst">PST (Pacific Standard Time)</option>
                    <option value="est">EST (Eastern Standard Time)</option>
                    <option value="gmt">GMT (Greenwich Mean Time)</option>
                  </select>
                </div>

                <Button variant="primary">Save Changes</Button>
              </Card>
            </motion.div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card variant="glass">
                <h2 className="text-xl font-semibold text-white mb-6">Notification Preferences</h2>
                
                <div className="space-y-4">
                  {[
                    { key: 'email', label: 'Email Notifications', description: 'Receive updates via email', icon: Mail },
                    { key: 'push', label: 'Push Notifications', description: 'Browser push notifications', icon: Bell },
                    { key: 'marketing', label: 'Marketing Emails', description: 'News, tips, and promotions', icon: Mail },
                    { key: 'updates', label: 'Product Updates', description: 'New features and improvements', icon: Settings },
                    { key: 'security', label: 'Security Alerts', description: 'Account security notifications', icon: Shield },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-700">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                          <item.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-white font-medium">{item.label}</p>
                          <p className="text-sm text-slate-400">{item.description}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifications({
                          ...notifications,
                          [item.key]: !notifications[item.key as keyof typeof notifications],
                        })}
                        className={`
                          relative w-12 h-6 rounded-full transition-colors
                          ${notifications[item.key as keyof typeof notifications] ? 'bg-teal-600' : 'bg-slate-600'}
                        `}
                      >
                        <motion.div
                          animate={{ x: notifications[item.key as keyof typeof notifications] ? 24 : 2 }}
                          className="absolute top-1 w-4 h-4 bg-white rounded-full"
                        />
                      </button>
                    </div>
                  ))}
                </div>

                <Button variant="primary" className="mt-6">Save Preferences</Button>
              </Card>
            </motion.div>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <Card variant="glass">
                <h2 className="text-xl font-semibold text-white mb-6">Password</h2>
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <Input
                    label="Current Password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    leftIcon={<Lock className="w-5 h-5" />}
                    rightIcon={
                      <button onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    }
                  />
                  <Input
                    label="New Password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    leftIcon={<Lock className="w-5 h-5" />}
                  />
                </div>
                <Button variant="secondary">Update Password</Button>
              </Card>

              <Card variant="glass">
                <h2 className="text-xl font-semibold text-white mb-6">Two-Factor Authentication</h2>
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-700">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Two-Factor Authentication</p>
                      <p className="text-sm text-slate-400">Add an extra layer of security</p>
                    </div>
                  </div>
                  <Button variant={security.twoFactor ? 'secondary' : 'primary'} size="sm">
                    {security.twoFactor ? 'Disable' : 'Enable'}
                  </Button>
                </div>
              </Card>

              <Card variant="glass">
                <h2 className="text-xl font-semibold text-white mb-6">Active Sessions</h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-teal-600/30">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                        <Monitor className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-white font-medium">Current Session</p>
                        <p className="text-sm text-slate-400">Chrome on Windows • San Francisco</p>
                      </div>
                    </div>
                    <Badge variant="success">Active</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-700">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-slate-700 text-slate-400">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-white font-medium">Mobile App</p>
                        <p className="text-sm text-slate-400">iPhone • 2 days ago</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">Revoke</Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* API Keys */}
          {activeTab === 'api' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card variant="glass">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white">API Keys</h2>
                  <Button variant="primary" size="sm">
                    <Key className="w-4 h-4 mr-2" />
                    Create New Key
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-700">
                    <div>
                      <p className="text-white font-medium">Production Key</p>
                      <p className="text-sm text-slate-400 font-mono">pk_live_••••••••xxxx</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="success">Active</Badge>
                      <Button variant="ghost" size="sm">Revoke</Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-700">
                    <div>
                      <p className="text-white font-medium">Test Key</p>
                      <p className="text-sm text-slate-400 font-mono">pk_test_••••••••xxxx</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="warning">Test</Badge>
                      <Button variant="ghost" size="sm">Revoke</Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Danger Zone */}
          {activeTab === 'danger' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card variant="bordered" className="border-red-900/50">
                <h2 className="text-xl font-semibold text-red-400 mb-6">Danger Zone</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-red-900/10 border border-red-900/30">
                    <div>
                      <p className="text-white font-medium">Export Your Data</p>
                      <p className="text-sm text-slate-400">Download a copy of all your data</p>
                    </div>
                    <Button variant="secondary" size="sm" leftIcon={<Download className="w-4 h-4" />}>
                      Export
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 rounded-xl bg-red-900/10 border border-red-900/30">
                    <div>
                      <p className="text-white font-medium">Delete Account</p>
                      <p className="text-sm text-slate-400">Permanently delete your account and all data</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-red-400 hover:bg-red-900/30"
                      leftIcon={<Trash2 className="w-4 h-4" />}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

