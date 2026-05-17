'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Smartphone, QrCode, Battery, Signal, Wifi, WifiOff, Plus, RefreshCw } from 'lucide-react';

interface Device {
  id: string;
  name: string;
  device_id: string;
  status: string;
  battery: number;
  signal: number;
  sim_count: number;
  messages_sent: number;
  last_seen: string;
  pairing_code?: string;
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [showPair, setShowPair] = useState(false);
  const [pairingCode, setPairingCode] = useState('');
  const supabase = createClient();

  useEffect(() => {
    fetchDevices();
    const channel = supabase
      .channel('devices')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sim_gateway_cloud_devices' }, fetchDevices)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchDevices = async () => {
    const { data } = await supabase.from('sim_gateway_cloud_devices').select('*').order('created_at', { ascending: false });
    setDevices(data || []);
  };

  const generatePairingCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setPairingCode(code);
    setShowPair(true);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <header className="border-b border-white/5 sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a0b]/80">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <span className="font-semibold">Devices</span>
          </div>
          <button onClick={generatePairingCode} className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Pair Device
          </button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {showPair && (
          <div className="mb-8 p-6 rounded-2xl bg-[#111113] border border-violet-500/30">
            <div className="flex items-start justify-between">
              <div className="flex gap-6">
                <div className="w-32 h-32 bg-white rounded-xl flex items-center justify-center">
                  <QrCode className="w-24 h-24 text-black" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Pair New Android Device</h3>
                  <ol className="text-sm text-zinc-400 space-y-1.5 list-decimal list-inside">
                    <li>Download APK from GitHub releases</li>
                    <li>Install and open SIM Gateway app</li>
                    <li>Tap "Pair with Cloud" and scan QR</li>
                    <li>Or enter code manually: <span className="font-mono text-violet-400">{pairingCode}</span></li>
                  </ol>
                  <div className="mt-4 flex gap-2">
                    <a href="https://github.com/komputeks/sim-gateway-cloud/releases" target="_blank" className="text-xs px-3 py-1.5 rounded-lg bg-white text-black font-medium">Download APK</a>
                    <button onClick={() => setShowPair(false)} className="text-xs px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5">Close</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {devices.map((device) => (
            <div key={device.id} className="p-5 rounded-2xl bg-[#111113] border border-white/5 hover:border-white/10 transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#1a1a1f] border border-white/10 flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-zinc-400" />
                  </div>
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      {device.name}
                      {device.status === 'online' ? <Wifi className="w-3.5 h-3.5 text-green-400" /> : <WifiOff className="w-3.5 h-3.5 text-zinc-600" />}
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">{device.device_id}</div>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-1 rounded-full border ${device.status === 'online' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-zinc-800 text-zinc-500 border-zinc-700'}`}>{device.status}</span>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5">
                  <div className="flex items-center gap-1.5 text-zinc-500 mb-1"><Battery className="w-3 h-3" /><span className="text-[10px]">Battery</span></div>
                  <div className="text-sm font-medium">{device.battery}%</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5">
                  <div className="flex items-center gap-1.5 text-zinc-500 mb-1"><Signal className="w-3 h-3" /><span className="text-[10px]">Signal</span></div>
                  <div className="text-sm font-medium">{device.signal}%</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/50 border border-white/5">
                  <div className="flex items-center gap-1.5 text-zinc-500 mb-1"><Smartphone className="w-3 h-3" /><span className="text-[10px]">SIMs</span></div>
                  <div className="text-sm font-medium">{device.sim_count}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">{device.messages_sent.toLocaleString()} messages sent</span>
                <span className="text-zinc-600">Last seen {new Date(device.last_seen).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}