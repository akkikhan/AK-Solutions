'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Zap, Star, Building2 } from 'lucide-react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const plans = [
  {
    name: 'Free',
    description: 'Perfect for trying out Primus',
    price: { monthly: 0, yearly: 0 },
    credits: 100,
    features: [
      '100 credits per month',
      'Access to basic AI apps',
      'Community support',
      'Standard generation speed',
      'Basic export options',
    ],
    cta: 'Start Free',
    variant: 'outline' as const,
  },
  {
    name: 'Starter',
    description: 'Great for individuals',
    price: { monthly: 9.99, yearly: 99 },
    credits: 1000,
    features: [
      '1,000 credits per month',
      'Access to all AI apps',
      'Email support',
      'Faster generation speed',
      'HD export options',
      'Priority queue',
    ],
    cta: 'Get Started',
    variant: 'secondary' as const,
  },
  {
    name: 'Professional',
    description: 'Best for professionals',
    price: { monthly: 29.99, yearly: 299 },
    credits: 5000,
    isPopular: true,
    features: [
      '5,000 credits per month',
      'Access to all AI apps',
      'Priority support',
      'Fastest generation speed',
      '4K export options',
      'API access',
      'Custom workflows',
      'Advanced analytics',
    ],
    cta: 'Go Professional',
    variant: 'primary' as const,
  },
  {
    name: 'Enterprise',
    description: 'For teams & businesses',
    price: { monthly: 99.99, yearly: 999 },
    credits: 25000,
    features: [
      '25,000 credits per month',
      'Unlimited team members',
      'Dedicated support',
      'Custom model training',
      'SLA guarantee',
      'White-label options',
      'Custom integrations',
      'On-premise deployment',
    ],
    cta: 'Contact Sales',
    variant: 'accent' as const,
    isEnterprise: true,
  },
];

export const PricingSection: React.FC = () => {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section className="py-24 bg-slate-900 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="primary" size="md" className="mb-4">Pricing</Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
            Choose the plan that fits your needs. Upgrade or downgrade anytime.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm ${!isYearly ? 'text-white' : 'text-slate-400'}`}>Monthly</span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className={`relative w-14 h-7 rounded-full transition-colors ${isYearly ? 'bg-teal-600' : 'bg-slate-700'}`}
            >
              <motion.div
                animate={{ x: isYearly ? 28 : 4 }}
                className="absolute top-1 w-5 h-5 bg-white rounded-full"
              />
            </button>
            <span className={`text-sm ${isYearly ? 'text-white' : 'text-slate-400'}`}>
              Yearly
              <Badge variant="success" size="sm" className="ml-2">Save 20%</Badge>
            </span>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`
                relative rounded-2xl p-6 border transition-all duration-300
                ${plan.isPopular 
                  ? 'bg-gradient-to-b from-teal-900/50 to-slate-900 border-teal-500 scale-105 lg:scale-110' 
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }
              `}
            >
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge variant="primary" size="md">
                    <Star className="w-3 h-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}

              {plan.isEnterprise && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge variant="accent" size="md">
                    <Building2 className="w-3 h-3 mr-1" />
                    Business
                  </Badge>
                </div>
              )}

              <div className="text-center mb-6 pt-4">
                <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                <p className="text-sm text-slate-400 mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-white">
                    ${isYearly ? Math.floor(plan.price.yearly / 12) : plan.price.monthly}
                  </span>
                  <span className="text-slate-400">/mo</span>
                </div>
                <p className="text-sm text-teal-400 mt-2">
                  <Zap className="w-4 h-4 inline mr-1" />
                  {plan.credits.toLocaleString()} credits
                </p>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm">
                    <Check className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                    <span className="text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button variant={plan.variant} fullWidth>
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Credit Packs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <p className="text-slate-400 mb-4">
            Need more credits? Purchase credit packs anytime.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { credits: 100, price: 4.99 },
              { credits: 500, price: 19.99 },
              { credits: 1000, price: 34.99, popular: true },
              { credits: 5000, price: 149.99 },
            ].map((pack) => (
              <div
                key={pack.credits}
                className={`
                  px-6 py-3 rounded-xl border cursor-pointer transition-all
                  ${pack.popular 
                    ? 'bg-teal-900/30 border-teal-500 text-teal-400' 
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
                  }
                `}
              >
                <span className="font-bold">{pack.credits.toLocaleString()}</span>
                <span className="text-sm ml-1">credits</span>
                <span className="mx-2 text-slate-600">|</span>
                <span>${pack.price}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PricingSection;


