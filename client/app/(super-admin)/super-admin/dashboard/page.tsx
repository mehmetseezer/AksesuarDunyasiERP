'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';
import { Building2, PackageSearch, Activity, DollarSign, TrendingUp, Users, ArrowUpRight, ArrowDownRight } from 'lucide-react';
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
    { title: 'Toplam Şirket', value: stats?.totalCompanies, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+12%', isUp: true },
    { title: 'Aktif Kullanım', value: stats?.activeCompanies, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+5%', isUp: true },
    { title: 'Hizmet Paketi', value: stats?.totalPackages, icon: PackageSearch, color: 'text-indigo-600', bg: 'bg-indigo-50', trend: 'Sabit', isUp: true },
    { title: 'Tahmini Gelir (MRR)', value: `₺${stats?.mrr?.toLocaleString('tr-TR')}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50', trend: '+18%', isUp: true },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Sistem Özeti</h1>
          <p className="text-muted-foreground mt-2 text-sm max-w-lg">Platform genelindeki büyümeyi, aktifliği ve finansal durumu anlık olarak takip edin.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex -space-x-2 overflow-hidden px-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-slate-200" />
            ))}
          </div>
          <span className="text-xs font-bold text-slate-600 pr-3 border-r border-slate-100">+2 Yeni Kayıt</span>
          <Button size="sm" variant="ghost" className="text-primary font-bold text-xs">Rapor Al</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <Card key={i} className="border-none shadow-lg shadow-slate-200/50 rounded-3xl overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("p-3 rounded-2xl transition-colors", card.bg)}>
                  <card.icon className={cn("h-6 w-6", card.color)} />
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full",
                  card.isUp ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                )}>
                  {card.isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {card.trend}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{card.title}</p>
                <div className="text-3xl font-black tracking-tight text-slate-900">
                  {isLoading ? <div className="h-9 w-20 bg-slate-100 animate-pulse rounded-lg" /> : card.value}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-none shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white">
          <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between px-8 py-6">
            <div>
              <CardTitle className="text-xl font-bold tracking-tight">Şirket Büyüme Trendi</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Aylık yeni katılan firma sayısı</p>
            </div>
            <div className="bg-slate-50 p-1 rounded-xl flex gap-1">
              <Button size="sm" variant="ghost" className="h-8 rounded-lg text-xs font-bold px-4 bg-white shadow-sm">Aylık</Button>
              <Button size="sm" variant="ghost" className="h-8 rounded-lg text-xs font-bold px-4 text-muted-foreground">Yıllık</Button>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.growthData || []}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 12, fontWeight: 600, fill: '#94a3b8'}}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 12, fontWeight: 600, fill: '#94a3b8'}}
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    itemStyle={{fontWeight: 700, fontSize: '12px'}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#6366f1" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorCount)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white">
          <CardHeader className="border-b border-slate-50 px-8 py-6">
            <CardTitle className="text-xl font-bold tracking-tight">Paket Dağılımı</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Aktif firmaların paket tercihleri</p>
          </CardHeader>
          <CardContent className="p-8 flex flex-col items-center">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.packageDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {(stats?.packageDistribution || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full space-y-3 mt-4">
              {(stats?.packageDistribution || []).map((entry: any, index: number) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}} />
                    <span className="text-xs font-bold text-slate-600">{entry.name}</span>
                  </div>
                  <span className="text-xs font-black text-slate-900">{entry.value} Firma</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
