'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit2,
  Camera,
  Save,
  Shield,
  Award,
  Zap,
  TrendingUp,
  Activity,
  Clock,
  Download,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store/auth-store';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '+1 234 567 8900',
    location: 'San Francisco, CA',
    bio: 'AI enthusiast and content creator. Using Primus Solutions to supercharge my creative workflow.',
  });

  const stats = [
    { label: 'Total Generations', value: '1,234', icon: Activity, trend: '+28%' },
    { label: 'Credits Used', value: '5,600', icon: Zap, trend: '+15%' },
    { label: 'Days Active', value: '45', icon: Calendar, trend: '' },
    { label: 'Avg. Daily Usage', value: '42', icon: TrendingUp, trend: '+5%' },
  ];

  const achievements = [
    { name: 'Early Adopter', description: 'Joined during beta', icon: '🚀', earned: true },
    { name: 'Power User', description: '1000+ generations', icon: '⚡', earned: true },
    { name: 'Creative Master', description: 'Used all AI tools', icon: '🎨', earned: true },
    { name: 'API Explorer', description: 'Made first API call', icon: '🔧', earned: false },
    { name: 'Community Star', description: 'Shared 10 creations', icon: '⭐', earned: false },
    { name: 'Enterprise User', description: 'Upgraded to Enterprise', icon: '🏢', earned: false },
  ];

  const recentActivity = [
    { action: 'Generated 5 images', tool: 'Primus Imagine', time: '2 hours ago' },
    { action: 'Created voice clip', tool: 'Primus Voice', time: '5 hours ago' },
    { action: 'Edited document', tool: 'Primus Docs', time: '1 day ago' },
    { action: 'Chat conversation', tool: 'Primus Chat', time: '1 day ago' },
  ];

  const handleSave = () => {
    setIsEditing(false);
    // Mock save - would call API in production
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
        <p className="text-slate-400">Manage your profile information and view your activity</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card variant="gradient" className="lg:col-span-1">
          <div className="text-center">
            {/* Avatar */}
            <div className="relative inline-block mb-4">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-teal-500 to-orange-500 flex items-center justify-center text-4xl font-bold text-white">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <button className="absolute bottom-0 right-0 p-2 rounded-full bg-teal-600 text-white hover:bg-teal-500 transition-colors">
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-xl font-bold text-white mb-1">{user?.name}</h2>
            <p className="text-slate-400 mb-4">{user?.email}</p>

            <div className="flex items-center justify-center gap-2 mb-6">
              <Badge variant="primary" className="capitalize">{user?.plan} Plan</Badge>
              <Badge variant="success">
                <Shield className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-800/50 rounded-xl mb-4">
              <div>
                <p className="text-2xl font-bold text-white">{user?.credits.toLocaleString()}</p>
                <p className="text-xs text-slate-400">Credits</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">3</p>
                <p className="text-xs text-slate-400">Achievements</p>
              </div>
            </div>

            <p className="text-sm text-slate-400 mb-4">{formData.bio}</p>

            <Button 
              variant={isEditing ? 'primary' : 'secondary'} 
              fullWidth
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              leftIcon={isEditing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
            >
              {isEditing ? 'Save Changes' : 'Edit Profile'}
            </Button>
          </div>
        </Card>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <Card key={stat.label} variant="glass">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white">{stat.value}</p>
                    <p className="text-xs text-slate-400">{stat.label}</p>
                  </div>
                </div>
                {stat.trend && (
                  <p className="text-xs text-teal-400 mt-2">
                    <TrendingUp className="w-3 h-3 inline mr-1" />
                    {stat.trend} this month
                  </p>
                )}
              </Card>
            ))}
          </div>

          {/* Profile Details */}
          <Card variant="glass">
            <h3 className="text-lg font-semibold text-white mb-4">Profile Details</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                leftIcon={<User className="w-5 h-5" />}
                disabled={!isEditing}
              />
              <Input
                label="Email Address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                leftIcon={<Mail className="w-5 h-5" />}
                disabled={!isEditing}
              />
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                leftIcon={<Phone className="w-5 h-5" />}
                disabled={!isEditing}
              />
              <Input
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                leftIcon={<MapPin className="w-5 h-5" />}
                disabled={!isEditing}
              />
            </div>
            {isEditing && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>
            )}
          </Card>

          {/* Achievements */}
          <Card variant="glass">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Achievements</h3>
              <span className="text-sm text-slate-400">
                {achievements.filter(a => a.earned).length}/{achievements.length} earned
              </span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.name}
                  className={`p-3 rounded-xl border transition-all ${
                    achievement.earned
                      ? 'bg-teal-600/10 border-teal-600/30'
                      : 'bg-slate-800/30 border-slate-700 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{achievement.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-white">{achievement.name}</p>
                      <p className="text-xs text-slate-400">{achievement.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Activity */}
          <Card variant="glass">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
              <Button variant="ghost" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-800/30 transition-colors">
                  <div className="p-2 rounded-lg bg-teal-600/10 text-teal-400">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white">{activity.action}</p>
                    <p className="text-xs text-slate-400">{activity.tool}</p>
                  </div>
                  <span className="text-xs text-slate-500">
                    <Clock className="w-3 h-3 inline mr-1" />
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

