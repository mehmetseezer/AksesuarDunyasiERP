'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';
import { Building, Gem, Activity, DollarSign, TrendingUp } from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { cn } from '@/lib/utils';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--primary) / 0.8)', 'hsl(var(--primary) / 0.6)', 'hsl(var(--primary) / 0.4)', 'hsl(var(--primary) / 0.2)'];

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
    { title: 'Şirketler', value: stats?.totalCompanies, icon: Building, color: 'text-primary', trend: '+12%' },
    { title: 'Aktiflik', value: stats?.activeCompanies, icon: Activity, color: 'text-emerald-500', trend: '98%' },
    { title: 'Paketler', value: stats?.totalPackages, icon: Gem, color: 'text-primary', trend: '6 Aktif' },
    { title: 'Aylık Gelir', value: `₺${stats?.mrr?.toLocaleString('tr-TR')}`, icon: DollarSign, color: 'text-foreground', trend: '+18%' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sistem Özeti</h1>
          <p className="text-muted-foreground text-sm">Platformun genel büyüme ve finansal performans verileri.</p>
        </div>
        <Button variant="outline" size="sm" className="rounded-xl">
          <TrendingUp className="h-4 w-4 mr-2 text-primary" /> Detaylı Rapor
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <Card key={i} className="rounded-2xl border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                <card.icon className={cn("h-5 w-5", card.color)} />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{card.trend}</span>
            </CardHeader>
            <CardContent>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{card.title}</p>
              <div className="text-2xl font-bold mt-1">
                {isLoading ? <div className="h-8 w-20 bg-muted animate-pulse rounded-lg" /> : card.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 rounded-2xl border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Şirket Büyüme Trendi</CardTitle>
            <CardDescription className="text-xs">Aylık yeni katılan firma sayısı</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.growthData || []}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 10, fontWeight: 500, fill: 'hsl(var(--muted-foreground))'}}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 10, fontWeight: 500, fill: 'hsl(var(--muted-foreground))'}}
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))'}}
                    itemStyle={{fontWeight: 600, fontSize: '12px', color: 'hsl(var(--primary))'}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorCount)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Paket Dağılımı</CardTitle>
            <CardDescription className="text-xs">Aktif tercih edilen abonelik tipleri</CardDescription>
          </CardHeader>
          <CardContent>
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
                    <span className="font-medium text-muted-foreground">{pkg.name}</span>
                  </div>
                  <span className="font-bold">{pkg.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
