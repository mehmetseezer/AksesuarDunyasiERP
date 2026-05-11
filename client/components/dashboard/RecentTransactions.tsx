import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ArrowDownRight, ShoppingCart, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Money } from '@/components/ui/money';
import { cn } from '@/lib/utils';

function dateStr(d: string) {
  return new Date(d).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function RecentTransactions({ sales, isLoading }: { sales: any[], isLoading: boolean }) {
  return (
    <Card className="border-border/50 bg-white shadow-sm overflow-hidden animate-fade-in-up stagger-3">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 px-6 py-5">
        <div>
          <CardTitle className="text-base font-bold">Son İşlemler</CardTitle>
          <CardDescription className="text-xs font-medium">Günün en yeni hareketleri</CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm" className="h-8 text-xs font-bold text-primary hover:bg-primary/5">
          <Link href="/transactions" className="flex items-center gap-1.5">
            Tümünü Gör <ArrowRight className="h-3 w-3" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
          </div>
        ) : sales.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted/30">
              <ShoppingCart className="h-6 w-6 text-muted-foreground/40" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">Bugün henüz işlem kaydedilmedi</p>
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {sales.map((sale, i) => {
              const isPositive = Number(sale.profit) >= 0;
              return (
                <div key={sale.id} className={cn(
                  "group flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/[0.15] animate-fade-in-up",
                  `stagger-${(i % 5) + 1}`
                )}>
                  <div className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all',
                    isPositive 
                      ? 'border-success/20 bg-success/[0.03] text-success group-hover:bg-success group-hover:text-white group-hover:border-success' 
                      : 'border-destructive/20 bg-destructive/[0.03] text-destructive group-hover:bg-destructive group-hover:text-white group-hover:border-destructive',
                  )}>
                    {isPositive
                      ? <ArrowUpRight className="h-5 w-5" />
                      : <ArrowDownRight className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-foreground">
                        {sale.customer?.name ?? 'Anonim Müşteri'}
                      </p>
                      {sale.status === 'RETURNED' && (
                        <Badge variant="destructive" className="h-4 px-1.5 text-[8px] font-black uppercase">İade</Badge>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {sale.items?.length ?? 0} Ürün • {sale.employee?.name ?? '—'} • {dateStr(sale.created_at)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={cn('text-sm font-black tabular-nums', sale.status === 'RETURNED' && 'line-through text-muted-foreground/40')}>
                      <Money amount={sale.total_amount} hideUsd />
                    </p>
                    <p className={cn('text-[11px] font-bold tabular-nums', isPositive ? 'text-success' : 'text-destructive')}>
                      {isPositive ? '+' : ''}<Money amount={sale.profit} hideUsd />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
