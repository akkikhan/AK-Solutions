/**
 * PRIMUS CODE ASSISTANT - Sample Output #2
 * Generated: 2024-12-16T11:32:00Z
 * Model: llama3.2:latest
 * Action: Generate Code
 * Language: TypeScript/React
 * Prompt: Create a responsive dashboard component with real-time data updates
 * Credits Used: 2
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Types
interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  revenue: number;
  orders: number;
  conversionRate: number;
  avgSessionDuration: string;
}

interface ChartData {
  label: string;
  value: number;
  color: string;
}

interface Activity {
  id: string;
  user: string;
  action: string;
  timestamp: Date;
  type: 'purchase' | 'signup' | 'view' | 'feedback';
}

// Custom Hook for Real-time Data
const useRealTimeData = <T,>(
  fetchFn: () => Promise<T>,
  interval: number = 5000
): { data: T | null; loading: boolean; error: Error | null; refresh: () => void } => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const result = await fetchFn();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, interval);
    return () => clearInterval(timer);
  }, [fetchData, interval]);

  return { data, loading, error, refresh: fetchData };
};

// Mock API functions
const fetchDashboardStats = async (): Promise<DashboardStats> => {
  // Simulate API call with slight variations for real-time effect
  await new Promise(resolve => setTimeout(resolve, 100));
  return {
    totalUsers: 12847 + Math.floor(Math.random() * 10),
    activeUsers: 3421 + Math.floor(Math.random() * 50),
    revenue: 284650 + Math.floor(Math.random() * 1000),
    orders: 1893 + Math.floor(Math.random() * 5),
    conversionRate: 4.2 + Math.random() * 0.3,
    avgSessionDuration: `${Math.floor(5 + Math.random())}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
  };
};

const fetchRecentActivity = async (): Promise<Activity[]> => {
  await new Promise(resolve => setTimeout(resolve, 100));
  const actions = ['purchased Premium Plan', 'signed up', 'left 5-star review', 'viewed pricing page'];
  const types: Activity['type'][] = ['purchase', 'signup', 'feedback', 'view'];
  const names = ['John D.', 'Sarah M.', 'Alex K.', 'Emma W.', 'Michael R.'];
  
  return Array.from({ length: 5 }, (_, i) => ({
    id: `activity-${Date.now()}-${i}`,
    user: names[Math.floor(Math.random() * names.length)],
    action: actions[Math.floor(Math.random() * actions.length)],
    timestamp: new Date(Date.now() - Math.random() * 3600000),
    type: types[Math.floor(Math.random() * types.length)],
  }));
};

// Components
const StatCard: React.FC<{
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, change, icon, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`bg-white rounded-2xl p-6 shadow-lg border-l-4 ${color}`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-1">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </h3>
        {change !== undefined && (
          <p className={`text-sm mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? '+' : ''}{change.toFixed(1)}% from last week
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color.replace('border-', 'bg-').replace('-500', '-100')}`}>
        {icon}
      </div>
    </div>
  </motion.div>
);

const ActivityFeed: React.FC<{ activities: Activity[] }> = ({ activities }) => (
  <div className="bg-white rounded-2xl p-6 shadow-lg">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
    <div className="space-y-4">
      <AnimatePresence mode="popLayout">
        {activities.map((activity) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              activity.type === 'purchase' ? 'bg-green-100 text-green-600' :
              activity.type === 'signup' ? 'bg-blue-100 text-blue-600' :
              activity.type === 'feedback' ? 'bg-yellow-100 text-yellow-600' :
              'bg-gray-100 text-gray-600'
            }`}>
              {activity.type === 'purchase' ? '$' :
               activity.type === 'signup' ? '+' :
               activity.type === 'feedback' ? '*' : 'o'}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                {activity.user} {activity.action}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(activity.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  </div>
);

const MiniChart: React.FC<{ data: ChartData[] }> = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Overview</h3>
      <div className="flex items-end justify-between gap-2 h-32">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-2 flex-1">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(item.value / maxValue) * 100}%` }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`w-full rounded-t-lg ${item.color}`}
            />
            <span className="text-xs text-gray-500">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Main Dashboard Component
export const Dashboard: React.FC = () => {
  const { data: stats, loading: statsLoading } = useRealTimeData(fetchDashboardStats, 5000);
  const { data: activities, loading: activitiesLoading } = useRealTimeData(fetchRecentActivity, 3000);

  const chartData: ChartData[] = [
    { label: 'Mon', value: 65, color: 'bg-blue-500' },
    { label: 'Tue', value: 78, color: 'bg-blue-500' },
    { label: 'Wed', value: 92, color: 'bg-blue-500' },
    { label: 'Thu', value: 85, color: 'bg-blue-500' },
    { label: 'Fri', value: 102, color: 'bg-green-500' },
    { label: 'Sat', value: 73, color: 'bg-blue-500' },
    { label: 'Sun', value: 58, color: 'bg-blue-500' },
  ];

  if (statsLoading || activitiesLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500">Welcome back! Here is your overview.</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Live updates
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            change={12.5}
            icon={<span className="text-2xl">U</span>}
            color="border-blue-500"
          />
          <StatCard
            title="Active Now"
            value={stats?.activeUsers || 0}
            change={8.2}
            icon={<span className="text-2xl">A</span>}
            color="border-green-500"
          />
          <StatCard
            title="Revenue"
            value={`$${(stats?.revenue || 0).toLocaleString()}`}
            change={15.3}
            icon={<span className="text-2xl">$</span>}
            color="border-purple-500"
          />
          <StatCard
            title="Conversion Rate"
            value={`${(stats?.conversionRate || 0).toFixed(1)}%`}
            change={-2.1}
            icon={<span className="text-2xl">%</span>}
            color="border-orange-500"
          />
        </div>

        {/* Charts and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MiniChart data={chartData} />
          </div>
          <div>
            <ActivityFeed activities={activities || []} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;




















