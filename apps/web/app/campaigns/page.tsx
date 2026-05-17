'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Send, Plus, Upload, Play, Pause, BarChart3 } from 'lucide-react';
import Papa from 'papaparse';

interface Campaign {
  id: string;
  name: string;
  message: string;
  status: string;
  total: number;
  sent: number;
  delivered: number;
  failed: number;
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [contacts, setContacts] = useState<string[]>([]);
  const supabase = createClient();

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    const { data } = await supabase.from('sim_gateway_cloud_campaigns').select('*').order('created_at', { ascending: false });
    setCampaigns(data || []);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const phones = results.data.map((row: any) => row.phone || row.Phone || row.number).filter(Boolean);
        setContacts(phones);
      }
    });
  };

  const createCampaign = async () => {
    if (!name || !message || contacts.length === 0) return;
    
    const { data, error } = await supabase
      .from('sim_gateway_cloud_campaigns')
      .insert({
        id: crypto.randomUUID(),
        organization_id: '00000000-0000-0000-0000-000000000001',
        name,
        message,
        status: 'running',
        total: contacts.length,
        sent: 0,
        delivered: 0,
        failed: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (data && !error) {
      // Create SMS jobs
      const jobs = contacts.slice(0, 100).map(phone => ({
        id: crypto.randomUUID(),
        organization_id: '00000000-0000-0000-0000-000000000001',
        campaign_id: data.id,
        phone_number: phone,
        message,
        status: 'queued',
        attempts: 0,
        created_at: new Date().toISOString()
      }));
      
      await supabase.from('sim_gateway_cloud_sms_jobs').insert(jobs);
      setShowNew(false);
      setName('');
      setMessage('');
      setContacts([]);
      fetchCampaigns();
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <header className="border-b border-white/5 sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a0b]/80">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
            <span className="font-semibold">Campaigns</span>
          </div>
          <button onClick={() => setShowNew(true)} className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> New Campaign
          </button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {showNew && (
          <div className="mb-8 p-6 rounded-2xl bg-[#111113] border border-white/10">
            <h3 className="text-lg font-semibold mb-4">Create Campaign</h3>
            <div className="space-y-4 max-w-2xl">
              <input type="text" placeholder="Campaign name" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-black border border-white/10 focus:border-violet-500/50 outline-none text-sm" />
              <textarea placeholder="Message (160 chars for SMS)" value={message} onChange={e => setMessage(e.target.value)} maxLength={160} rows={3} className="w-full px-4 py-2.5 rounded-xl bg-black border border-white/10 focus:border-violet-500/50 outline-none text-sm resize-none" />
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">{message.length}/160</span>
                <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 cursor-pointer text-sm">
                  <Upload className="w-3.5 h-3.5" />
                  Upload CSV ({contacts.length} contacts)
                  <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              <div className="flex gap-2">
                <button onClick={createCampaign} disabled={!name || !message || contacts.length === 0} className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-sm font-medium">Launch Campaign</button>
                <button onClick={() => setShowNew(false)} className="px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-sm">Cancel</button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="p-5 rounded-2xl bg-[#111113] border border-white/5 hover:border-white/10 transition">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-medium">{campaign.name}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${campaign.status === 'running' ? 'bg-green-500/10 text-green-400 border-green-500/20' : campaign.status === 'completed' ? 'bg-zinc-800 text-zinc-400 border-zinc-700' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>{campaign.status}</span>
                  </div>
                  <p className="text-sm text-zinc-400 mb-3 line-clamp-1">{campaign.message}</p>
                  <div className="flex items-center gap-6 text-xs">
                    <div><span className="text-zinc-500">Total:</span> <span className="text-white ml-1">{campaign.total.toLocaleString()}</span></div>
                    <div><span className="text-zinc-500">Sent:</span> <span className="text-white ml-1">{campaign.sent.toLocaleString()}</span></div>
                    <div><span className="text-zinc-500">Delivered:</span> <span className="text-green-400 ml-1">{campaign.delivered.toLocaleString()}</span></div>
                    <div><span className="text-zinc-500">Failed:</span> <span className="text-red-400 ml-1">{campaign.failed}</span></div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg hover:bg-white/5 transition"><BarChart3 className="w-4 h-4 text-zinc-500" /></button>
                  {campaign.status === 'running' ? <button className="p-2 rounded-lg hover:bg-white/5 transition"><Pause className="w-4 h-4 text-zinc-500" /></button> : <button className="p-2 rounded-lg hover:bg-white/5 transition"><Play className="w-4 h-4 text-zinc-500" /></button>}
                </div>
              </div>
              <div className="mt-3 w-full h-1 bg-black/50 rounded-full overflow-hidden">
                <div className="h-full bg-violet-500 transition-all" style={{ width: `${(campaign.sent / campaign.total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}