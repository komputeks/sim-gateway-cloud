'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Smartphone, MessageSquare, BarChart3, Activity, Plus, Wifi, WifiOff, Battery, Signal, ChevronRight, Send, Users, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface Device {
  id: string;
  name: string;
  status: 'online' | 'offline';
  battery: number;
  signal: number;
  sim_count: number;
  messages_sent: number;
  last_seen: string;
}

interface Campaign {
  id: string;
  name: string;
  status: string;
  total: number;
  sent: number;
  delivered: number;
}

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);
      fetchData();
    };
    getUser();
  }, []);

  const fetchData = async () => {
    // Fetch devices
    const { data: devicesData } = await supabase
      .from('sim_gateway_cloud_devices')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    
    // Fetch campaigns
    const { data: campaignsData } = await supabase
      .from('sim_gateway_cloud_campaigns')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    setDevices(devicesData || []);
    setCampaigns(campaignsData || []);
    setLoading(false);
  };

  useEffect(() => {
    // Realtime subscription
    const channel = supabase
      .channel('dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sim_gateway_cloud_devices' }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sim_gateway_cloud_campaigns' }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sim_gateway_cloud_sms_logs' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats = [
    { label: 'Active Devices', value: devices.filter(d => d.status === 'online').length.toString(), total: devices.length, icon: Smartphone, color: 'text-violet-400' },
    { label: 'Messages Today', value: '47,293', change: '+12.4%', icon: MessageSquare, color: 'text-blue-400' },
    { label: 'Delivery Rate', value: '99.7%', change: '+0.3%', icon: Activity, color: 'text-green-400' },
    { label: 'Active Campaigns', value: campaigns.filter(c => c.status === 'running').length.toString(), total: campaigns.length, icon: BarChart3, color: 'text-amber-400' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      {/* Header */}
      <header className="border-b border-white/5 sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a0b]/80">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <span className="font-semibold">SIM Gateway</span>
            </div>
            <nav className="hidden md:flex items-center gap-6 text-sm">
              <a href="/dashboard" className="text-white">Dashboard</a>
              <a href="/devices" className="text-zinc-500 hover:text-white transition">Devices</a>
              <a href="/campaigns" className="text-zinc-500 hover:text-white transition">Campaigns</a>
              <a href="/contacts" className="text-zinc-500 hover:text-white transition">Contacts</a>
              <a href="/api-keys" className="text-zinc-500 hover:text-white transition">API</a>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium flex items-center gap-1.5 transition">
              <Plus className="w-3.5 h-3.5" />
              New Campaign
            </button>
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-medium">
              {user?.email?.[0].toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-5 rounded-2xl bg-[#111113] border border-white/5 hover:border-white/10 transition"
            >
              <div className="flex items-start justify-between mb-3">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                {stat.change && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                    {stat.change}
                  </span>
                )}
              </div>
              <div className="text-2xl font-semibold mb-1">{stat.value}</div>
              <div className="text-xs text-zinc-500 flex items-center gap-1.5">
                {stat.label}
                {stat.total !== undefined && <span className="text-zinc-600">/ {stat.total}</span>}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Devices */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-[#111113] border border-white/5">
              <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                <h2 className="font-medium flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-zinc-500" />
                  Devices
                </h2>
                <button className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
                  View all <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              <div className="divide-y divide-white/5">
                {devices.length === 0 ? (
                  <div className="px-5 py-12 text-center">
                    <Smartphone className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
                    <p className="text-sm text-zinc-500 mb-3">No devices connected</p>
                    <button className="text-xs px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 transition">
                      Pair device
                    </button>
                  </div>
                ) : (
                  devices.map((device) => (
                    <div key={device.id} className="px-5 py-4 hover:bg-white/[0.02] transition group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-10 h-10 rounded-xl bg-[#1a1a1f] border border-white/10 flex items-center justify-center group-hover:border-white/20 transition">
                              <Smartphone className="w-4 h-4 text-zinc-400" />
                            </div>
                            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[#111113] ${device.status === 'online' ? 'bg-green-500' : 'bg-zinc-600'}`} />
                          </div>
                          <div>
                            <div className="text-sm font-medium flex items-center gap-2">
                              {device.name}
                              {device.status === 'online' ? (
                                <Wifi className="w-3 h-3 text-green-400" />
                              ) : (
                                <WifiOff className="w-3 h-3 text-zinc-600" />
                              )}
                            </div>
                            <div className="text-xs text-zinc-500 mt-0.5">
                              {device.sim_count} SIM • {device.messages_sent.toLocaleString()} sent
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-3 text-zinc-500">
                            <div className="flex items-center gap-1" title="Battery">
                              <Battery className="w-3.5 h-3.5" />
                              <span className="text-xs">{device.battery}%</span>
                            </div>
                            <div className="flex items-center gap-1" title="Signal">
                              <Signal className="w-3.5 h-3.5" />
                              <span className="text-xs">{device.signal}%</span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Campaigns & Activity */}
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#111113] border border-white/5">
              <div className="px-5 py-4 border-b border-white/5">
                <h2 className="font-medium flex items-center gap-2">
                  <Send className="w-4 h-4 text-zinc-500" />
                  Active Campaigns
                </h2>
              </div>
              <div className="p-5 space-y-4">
                {campaigns.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-xs text-zinc-500">No active campaigns</p>
                  </div>
                ) : (
                  campaigns.slice(0, 3).map((campaign) => (
                    <div key={campaign.id}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">{campaign.name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${campaign.status === 'running' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-zinc-800 text-zinc-400'}`}>
                          {campaign.status}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-violet-500 rounded-full transition-all"
                          style={{ width: `${(campaign.sent / campaign.total) * 100}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1.5">
                        <span className="text-[11px] text-zinc-500">{campaign.sent.toLocaleString()} / {campaign.total.toLocaleString()}</span>
                        <span className="text-[11px] text-zinc-500">{Math.round((campaign.delivered / campaign.sent) * 100) || 0}% delivered</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-[#111113] border border-white/5 p-5">
              <h3 className="font-medium mb-4 flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-zinc-500" />
                Recent Activity
              </h3>
              <div className="space-y-3">
                {[
                  { action: 'Device connected', device: 'Pixel 7 Pro', time: '2m ago', color: 'bg-green-500' },
                  { action: 'Campaign completed', device: 'Black Friday', time: '15m ago', color: 'bg-violet-500' },
                  { action: 'SMS delivered', device: '2,341 messages', time: '23m ago', color: 'bg-blue-500' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${item.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs">{item.action}</div>
                      <div className="text-[11px] text-zinc-500 truncate">{item.device}</div>
                    </div>
                    <div className="text-[10px] text-zinc-600">{item.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}