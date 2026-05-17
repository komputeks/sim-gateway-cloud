'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Zap, Shield, BarChart3, Globe, CheckCircle2, ArrowRight, MessageSquare, Activity, Users } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      {/* Nav */}
      <nav className="border-b border-white/5 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className="text-xl font-semibold tracking-tight">SIM Gateway Cloud</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-zinc-400 hover:text-white transition">
              Sign in
            </Link>
            <Link href="/signup" className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium hover:bg-zinc-200 transition">
              Start free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-6 pt-24 pb-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs mb-8">
              <Activity className="w-3 h-3" />
              <span>Production-grade SMS infrastructure</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold tracking-tighter mb-6 leading-[1.05]">
              Turn Android phones
              <br />
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                into SMS gateways
              </span>
            </h1>
            
            <p className="text-xl text-zinc-400 mb-10 leading-relaxed max-w-2xl">
              Enterprise SMS platform. Connect unlimited Android devices, send bulk campaigns, track delivery in real-time. No hardware, no carriers, just SIM cards.
            </p>

            <div className="flex items-center gap-4">
              <Link href="/signup" className="group px-6 py-3 rounded-xl bg-white text-black font-medium hover:bg-zinc-100 transition flex items-center gap-2">
                Deploy in 2 minutes
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
              </Link>
              <Link href="/docs" className="px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition font-medium">
                View docs
              </Link>
            </div>

            <div className="flex items-center gap-8 mt-12 text-sm text-zinc-500">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>No credit card</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Unlimited devices</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>99.9% delivery</span>
              </div>
            </div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-20 relative"
          >
            <div className="absolute -inset-4 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 blur-3xl" />
            <div className="relative rounded-2xl border border-white/10 bg-[#111113] overflow-hidden">
              <div className="border-b border-white/5 px-4 py-3 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                <span className="ml-4 text-xs text-zinc-500">dashboard.simgateway.cloud</span>
              </div>
              <div className="p-6 grid grid-cols-4 gap-4">
                {[
                  { label: 'Active Devices', value: '24', change: '+3', icon: Smartphone },
                  { label: 'Messages Today', value: '47.2K', change: '+12%', icon: MessageSquare },
                  { label: 'Delivery Rate', value: '99.7%', change: '+0.2%', icon: CheckCircle2 },
                  { label: 'Campaigns', value: '156', change: '+8', icon: BarChart3 },
                ].map((stat) => (
                  <div key={stat.label} className="p-4 rounded-xl bg-black/50 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <stat.icon className="w-4 h-4 text-zinc-500" />
                      <span className="text-xs text-green-400">{stat.change}</span>
                    </div>
                    <div className="text-2xl font-semibold">{stat.value}</div>
                    <div className="text-xs text-zinc-500 mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: 'Real-time delivery',
                desc: 'WebSocket-powered tracking. See every SMS status update in <100ms.',
              },
              {
                icon: Shield,
                title: 'Enterprise security',
                desc: 'End-to-end encryption, RBAC, audit logs, SOC2 ready.',
              },
              {
                icon: Globe,
                title: 'Global scale',
                desc: 'Dual SIM, failover, queue management. Handle millions per day.',
              },
            ].map((feature) => (
              <div key={feature.title} className="p-6 rounded-2xl border border-white/5 bg-[#111113]/50 hover:bg-[#111113] transition">
                <feature.icon className="w-8 h-8 mb-4 text-violet-400" />
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-white/5 py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold tracking-tight mb-4">Start sending in minutes</h2>
          <p className="text-zinc-400 mb-8">Connect your first Android device via QR code. No app stores, direct APK.</p>
          <Link href="/signup" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 transition font-medium">
            Create account
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}