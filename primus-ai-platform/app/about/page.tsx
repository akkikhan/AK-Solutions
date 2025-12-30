'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Zap,
  Users,
  Globe,
  Award,
  Heart,
  Rocket,
  Shield,
  Target,
  ArrowRight,
  Github,
  Twitter,
  Linkedin,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

const stats = [
  { value: '10M+', label: 'Generations', icon: Zap },
  { value: '50K+', label: 'Active Users', icon: Users },
  { value: '150+', label: 'Countries', icon: Globe },
  { value: '99.9%', label: 'Uptime', icon: Shield },
];

const values = [
  {
    icon: Rocket,
    title: 'Innovation First',
    description: 'We constantly push the boundaries of what AI can do, bringing cutting-edge technology to everyone.',
  },
  {
    icon: Users,
    title: 'User-Centric',
    description: 'Every feature we build starts with our users needs. Your success is our priority.',
  },
  {
    icon: Shield,
    title: 'Trust & Security',
    description: 'We take data security seriously with enterprise-grade protection and privacy measures.',
  },
  {
    icon: Heart,
    title: 'Accessibility',
    description: 'AI should be accessible to everyone, regardless of technical expertise or budget.',
  },
];

const team = [
  { name: 'Alex Chen', role: 'CEO & Co-founder', image: '🧑‍💼' },
  { name: 'Sarah Johnson', role: 'CTO & Co-founder', image: '👩‍💻' },
  { name: 'Michael Park', role: 'Head of AI Research', image: '👨‍🔬' },
  { name: 'Emily Davis', role: 'Head of Design', image: '👩‍🎨' },
  { name: 'David Wilson', role: 'Head of Engineering', image: '👨‍💻' },
  { name: 'Lisa Wang', role: 'Head of Product', image: '👩‍💼' },
];

const milestones = [
  { year: '2023', title: 'Founded', description: 'Primus Solutions was founded with a vision to democratize AI' },
  { year: '2023', title: 'Seed Funding', description: 'Raised $5M to build our AI platform' },
  { year: '2024', title: 'Platform Launch', description: 'Launched with 10 AI tools and 1000 beta users' },
  { year: '2024', title: '10M Generations', description: 'Reached 10 million AI generations milestone' },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-primus-mesh" />
        <div className="absolute inset-0 pattern-grid opacity-20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Badge variant="primary" size="md" className="mb-4">About Us</Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Democratizing AI for
              <br />
              <span className="text-gradient-primus">Everyone</span>
            </h1>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-8">
              We believe that AI should be accessible to everyone. Our mission is to build 
              powerful, easy-to-use AI tools that help people create, learn, and grow.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-teal-600/20 flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8 text-teal-400" />
                </div>
                <p className="text-4xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-slate-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Badge variant="accent" size="md" className="mb-4">Our Story</Badge>
              <h2 className="text-4xl font-bold text-white mb-6">
                Building the Future of AI
              </h2>
              <div className="space-y-4 text-slate-400">
                <p>
                  Primus Solutions was born from a simple observation: powerful AI tools were 
                  locked behind complex interfaces, expensive subscriptions, and technical barriers.
                </p>
                <p>
                  We set out to change that. Our team of AI researchers, engineers, and designers 
                  came together with a shared vision: to create an AI platform that anyone can use, 
                  regardless of their technical background.
                </p>
                <p>
                  Today, we serve creators, businesses, and individuals worldwide, helping them 
                  harness the power of AI to achieve their goals.
                </p>
              </div>
              <div className="flex gap-4 mt-8">
                <Link href="/register">
                  <Button variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Join Us
                  </Button>
                </Link>
                <Link href="/careers">
                  <Button variant="outline">
                    We&apos;re Hiring
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-teal-900/50 to-slate-900 border border-slate-800 flex items-center justify-center">
                <Zap className="w-32 h-32 text-teal-400 opacity-50" />
              </div>
              <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-orange-500/20 rounded-full blur-3xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="primary" size="md" className="mb-4">Our Values</Badge>
            <h2 className="text-4xl font-bold text-white mb-4">What We Stand For</h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              These principles guide every decision we make
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card variant="glass" className="h-full text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-600/20 to-orange-500/20 flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-8 h-8 text-teal-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{value.title}</h3>
                  <p className="text-slate-400">{value.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="accent" size="md" className="mb-4">Our Team</Badge>
            <h2 className="text-4xl font-bold text-white mb-4">Meet the People Behind Primus</h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              A diverse team of experts passionate about AI and technology
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card variant="glass" className="text-center group">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-teal-500 to-orange-500 flex items-center justify-center text-5xl mx-auto mb-4">
                    {member.image}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1">{member.name}</h3>
                  <p className="text-slate-400 mb-4">{member.role}</p>
                  <div className="flex justify-center gap-3">
                    <a href="#" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                      <Twitter className="w-4 h-4" />
                    </a>
                    <a href="#" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                      <Linkedin className="w-4 h-4" />
                    </a>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="py-24 bg-slate-900/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="primary" size="md" className="mb-4">Our Journey</Badge>
            <h2 className="text-4xl font-bold text-white mb-4">Key Milestones</h2>
          </motion.div>

          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-teal-500 to-orange-500" />
            <div className="space-y-8">
              {milestones.map((milestone, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="relative pl-20"
                >
                  <div className="absolute left-4 w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-white" />
                  </div>
                  <Card variant="glass">
                    <Badge variant="primary" size="sm" className="mb-2">{milestone.year}</Badge>
                    <h3 className="text-xl font-semibold text-white mb-2">{milestone.title}</h3>
                    <p className="text-slate-400">{milestone.description}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Join the AI Revolution?
            </h2>
            <p className="text-xl text-slate-400 mb-8">
              Start creating with Primus Solutions today. No credit card required.
            </p>
            <Link href="/register">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                Get Started Free
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

