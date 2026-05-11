import Link from 'next/link';
import { LucideIcon } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface QuickAction {
  href: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <Card className="border-border/50 bg-white shadow-sm overflow-hidden animate-fade-in-up stagger-4">
      <CardHeader className="border-b border-border/40 px-6 py-5">
        <CardTitle className="text-base font-bold">Hızlı İşlemler</CardTitle>
        <CardDescription className="text-xs font-medium">Sık kullanılan kısayollar</CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {actions.map((action, i) => (
            <Link
              key={action.label}
              href={action.href}
              className={cn(
                "group flex flex-col items-center gap-3 rounded-2xl border border-border/40 bg-white p-4 text-center transition-all hover:border-primary/40 hover:shadow-md hover:bg-primary/[0.02] animate-fade-in-up",
                `stagger-${(i % 5) + 1}`
              )}
            >
              <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl border border-border/30 bg-muted/20 transition-all group-hover:scale-110 group-hover:border-primary/20 group-hover:bg-white')}>
                <action.icon className={cn('h-6 w-6 transition-colors', action.color)} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-tight text-foreground leading-tight">{action.label}</span>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
