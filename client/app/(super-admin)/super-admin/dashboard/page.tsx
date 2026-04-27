'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';
import { Building, Gem, Activity, DollarSign, TrendingUp, Users, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { cn } from '@/lib/utils';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b'];

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get('/super-admin/companies/dashboard-stats').then(res => {
      setStats(res.data);
      setIsLoading(false);
    });
  }, []);

  const statCards = [
    { title: 'Şirketler', value: stats?.totalCompanies, icon: Building, color: 'text-indigo-600', trend: '+12%' },
    { title: 'Aktiflik', value: stats?.activeCompanies, icon: Activity, color: 'text-emerald-600', trend: '98%' },
    { title: 'Paketler', value: stats?.totalPackages, icon: Gem, color: 'text-indigo-600', trend: '6 Aktif' },
    { title: 'Aylık Gelir', value: `₺${stats?.mrr?.toLocaleString('tr-TR')}`, icon: DollarSign, color: 'text-slate-900', trend: '+18%' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sistem Özeti</h1>
          <p className="text-slate-500 text-sm mt-1">Platformun genel büyüme ve finansal performans verileri.</p>
        </div>
        <Button variant="outline" size="sm" className="rounded-xl border-slate-200 h-10 px-4 font-bold text-xs text-slate-600 bg-white">
          <TrendingUp className="h-4 w-4 mr-2 text-indigo-600" /> Detaylı Rapor
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                <card.icon className={cn("h-5 w-5", card.color)} />
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{card.trend}</span>
            </div>
            <div className="mt-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{card.title}</p>
              <div className="text-2xl font-black text-slate-900 mt-0.5">
                {isLoading ? <div className="h-8 w-20 bg-slate-50 animate-pulse rounded-lg" /> : card.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/60 shadow-sm p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Şirket Büyüme Trendi</h3>
              <p className="text-xs text-slate-400 mt-0.5">Aylık yeni katılan firma sayısı</p>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.growthData || []}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.08}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                  itemStyle={{fontWeight: 800, fontSize: '12px', color: '#4f46e5'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#4f46e5" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorCount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm p-8">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Paket Dağılımı</h3>
          <p className="text-xs text-slate-400 mb-8">Aktif tercih edilen abonelik tipleri</p>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.packageDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(stats?.packageDistribution || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {(stats?.packageDistribution || []).slice(0, 3).map((pkg: any, i: number) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="font-bold text-slate-600">{pkg.name}</span>
                </div>
                <span className="font-black text-slate-400">{pkg.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
