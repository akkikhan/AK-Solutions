'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard,
  Zap,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Check,
  Gift,
  Clock,
  Calendar,
  Download,
  Filter,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthStore } from '@/lib/store/auth-store';
import { creditPackages, mockTransactions, pricingPlans } from '@/lib/mock-data/pricing';

export default function CreditsPage() {
  const { user, updateCredits } = useAuthStore();
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [transactionFilter, setTransactionFilter] = useState<'all' | 'purchase' | 'usage'>('all');

  const filteredTransactions = mockTransactions.filter(txn => {
    if (transactionFilter === 'all') return true;
    return txn.type === transactionFilter;
  });

  const handlePurchase = async (packageId: string, credits: number) => {
    setSelectedPackage(packageId);
    await new Promise(resolve => setTimeout(resolve, 1500));
    updateCredits(credits);
    setSelectedPackage(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Credits & Billing</h1>
        <p className="text-slate-400">Manage your credits and view transaction history</p>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="gradient" className="relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Available Credits</p>
              <p className="text-3xl font-bold text-white">{user?.credits.toLocaleString()}</p>
              <p className="text-sm text-teal-400 mt-1">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                +500 this month
              </p>
            </div>
            <div className="p-3 rounded-xl bg-teal-600/20">
              <Zap className="w-6 h-6 text-teal-400" />
            </div>
          </div>
          <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-teal-500/10 rounded-full blur-xl" />
        </Card>

        <Card variant="glass">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Used This Month</p>
              <p className="text-3xl font-bold text-white">1,250</p>
              <p className="text-sm text-orange-400 mt-1">
                <ArrowUpRight className="w-3 h-3 inline mr-1" />
                25% of quota
              </p>
            </div>
            <div className="p-3 rounded-xl bg-orange-600/20">
              <TrendingUp className="w-6 h-6 text-orange-400" />
            </div>
          </div>
        </Card>

        <Card variant="glass">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Current Plan</p>
              <p className="text-xl font-bold text-white capitalize">{user?.plan || 'Free'}</p>
              <p className="text-sm text-slate-400 mt-1">
                <Calendar className="w-3 h-3 inline mr-1" />
                Renews Jan 15
              </p>
            </div>
            <div className="p-3 rounded-xl bg-purple-600/20">
              <CreditCard className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </Card>

        <Card variant="glass">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Total Saved</p>
              <p className="text-3xl font-bold text-white">$47</p>
              <p className="text-sm text-green-400 mt-1">
                <Gift className="w-3 h-3 inline mr-1" />
                From bonuses
              </p>
            </div>
            <div className="p-3 rounded-xl bg-green-600/20">
              <Gift className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Credit Packages */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Buy Credits</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {creditPackages.map((pkg, index) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                variant={pkg.isPopular ? 'gradient' : 'glass'}
                className={`relative ${pkg.isPopular ? 'border-teal-500' : ''}`}
              >
                {pkg.isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="primary">Best Value</Badge>
                  </div>
                )}
                <div className="text-center pt-4">
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Zap className="w-5 h-5 text-teal-400" />
                    <span className="text-2xl font-bold text-white">{pkg.credits.toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-slate-400 mb-1">credits</p>
                  {pkg.bonus > 0 && (
                    <Badge variant="success" size="sm">
                      +{pkg.bonus} bonus
                    </Badge>
                  )}
                  <div className="my-4">
                    <span className="text-3xl font-bold text-white">${pkg.price}</span>
                  </div>
                  <Button
                    variant={pkg.isPopular ? 'primary' : 'secondary'}
                    size="sm"
                    fullWidth
                    isLoading={selectedPackage === pkg.id}
                    onClick={() => handlePurchase(pkg.id, pkg.credits + pkg.bonus)}
                  >
                    {selectedPackage === pkg.id ? 'Processing...' : 'Purchase'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Subscription Plans */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Subscription Plans</h2>
          <Badge variant="accent">Save 20% annually</Badge>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {pricingPlans.map((plan, index) => (
            <Card
              key={plan.id}
              variant={plan.isPopular ? 'gradient' : 'glass'}
              className={`relative ${plan.isPopular ? 'border-teal-500 scale-105' : ''}`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="primary">Most Popular</Badge>
                </div>
              )}
              <div className="pt-4">
                <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                <p className="text-sm text-slate-400 mb-4">{plan.description}</p>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-white">${plan.price}</span>
                  <span className="text-slate-400">/mo</span>
                </div>
                <p className="text-sm text-teal-400 mb-4">
                  <Zap className="w-4 h-4 inline mr-1" />
                  {plan.credits.toLocaleString()} credits/month
                </p>
                <ul className="space-y-2 mb-4">
                  {plan.features.slice(0, 4).map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.isPopular ? 'primary' : 'outline'}
                  size="sm"
                  fullWidth
                  disabled={user?.plan === plan.name.toLowerCase()}
                >
                  {user?.plan === plan.name.toLowerCase() ? 'Current Plan' : 'Upgrade'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Transaction History</h2>
          <div className="flex items-center gap-2">
            <select
              value={transactionFilter}
              onChange={(e) => setTransactionFilter(e.target.value as typeof transactionFilter)}
              className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
            >
              <option value="all">All Transactions</option>
              <option value="purchase">Purchases</option>
              <option value="usage">Usage</option>
            </select>
            <Button variant="ghost" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
        <Card variant="glass" padding="none">
          <div className="divide-y divide-slate-800">
            {filteredTransactions.map((txn, index) => (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    txn.type === 'purchase' ? 'bg-green-600/20 text-green-400' :
                    txn.type === 'bonus' ? 'bg-purple-600/20 text-purple-400' :
                    txn.type === 'refund' ? 'bg-blue-600/20 text-blue-400' :
                    'bg-orange-600/20 text-orange-400'
                  }`}>
                    {txn.type === 'purchase' || txn.type === 'bonus' ? (
                      <ArrowDownRight className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{txn.description}</p>
                    <p className="text-xs text-slate-500">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {txn.createdAt.toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${txn.amount > 0 ? 'text-green-400' : 'text-orange-400'}`}>
                    {txn.amount > 0 ? '+' : ''}{txn.amount.toLocaleString()} credits
                  </p>
                  <Badge variant="default" size="sm" className="capitalize">{txn.type}</Badge>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

