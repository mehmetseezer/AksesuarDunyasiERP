import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Money } from '@/components/ui/money';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: number;
  sub: string | null;
  icon: LucideIcon;
  color: string;
  bg: string;
  index: number;
}

export function KpiCard({ label, value, sub, icon: Icon, color, bg, index }: KpiCardProps) {
  return (
    <Card className={cn(
      "group relative overflow-hidden border-border/50 bg-white shadow-sm transition-all hover:border-primary/30 hover:shadow-md animate-fade-in-up",
      `stagger-${(index % 5) + 1}`
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl transition-colors', bg, "group-hover:bg-primary group-hover:text-white")}>
            <Icon className={cn('h-5 w-5 transition-colors', color, "group-hover:text-white")} />
          </div>
          {sub && (
             <span className="text-[10px] font-black bg-primary/5 px-2 py-1 rounded-md text-primary/70 uppercase tracking-tight border border-primary/10">
               {sub}
             </span>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.1em]">{label}</p>
          <div className="flex flex-col">
            <Money 
              amount={value} 
              layout="vertical"
              valueClassName="text-xl sm:text-2xl font-black tracking-tight text-foreground leading-tight" 
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiGrid({ kpis, isLoading }: { kpis: any[], isLoading: boolean }) {
  if (isLoading) {
    return (
      <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-muted/20 animate-pulse" />
        ))}
      </section>
    );
  }

  return (
    <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {kpis.map((kpi, i) => (
        <KpiCard key={kpi.label} {...kpi} index={i} />
      ))}
    </section>
  );
}
