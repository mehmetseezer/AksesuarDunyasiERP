'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Building2, 
  PackageSearch, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import api from '@/lib/axios';
import Image from 'next/image';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider
} from '@/components/ui/tooltip';

const navGroups = [
  {
    label: 'Genel',
    items: [
      { href: '/super-admin/dashboard', label: 'Genel Bakış', icon: LayoutDashboard },
    ]
  },
  {
    label: 'Yönetim',
    items: [
      { href: '/super-admin/companies', label: 'Şirket Yönetimi', icon: Building2 },
      { href: '/super-admin/packages', label: 'Üyelik Paketleri', icon: PackageSearch },
    ]
  }
];

export function SuperAdminSidebar({ isMobileView, onNavigate }: { isMobileView?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);

  React.useEffect(() => {
    if (isMobileView) return;
    document.documentElement.style.setProperty(
      '--sidebar-width-current',
      collapsed ? '72px' : '280px',
    );
  }, [collapsed, isMobileView]);

  const handleLogout = async () => {
    try {
      await api.post('/super-admin/auth/logout');
      router.push('/super-admin/login');
      toast.success('Güvenli çıkış yapıldı');
    } catch (e) {
      console.error(e);
      router.push('/super-admin/login');
    }
  };

  return (
    <TooltipProvider>
      <div className={cn(
        "flex flex-col h-full bg-card border-r border-border/50 transition-all duration-300 relative",
        isMobileView ? "w-full" : (collapsed ? "w-[72px]" : "w-[280px]")
      )}>
        {/* Logo Section */}
        <div className={cn(
          "flex h-20 items-center border-b border-border/40 px-6",
          collapsed ? "justify-center px-0" : "gap-4"
        )}>
          {collapsed ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/5 transition-transform hover:scale-110">
              <Image src="/logo-icon.png" alt="N" width={32} height={32} className="object-contain" />
            </div>
          ) : (
            <Link href="/super-admin/dashboard" className="relative h-12 w-48 transition-transform hover:scale-105">
              <Image src="/logo-full.png" alt="Nexus" fill className="object-contain object-left" />
            </Link>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-8 scrollbar-hide">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <p className="px-4 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground/40 mb-3">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => {
                const isActive = pathname.startsWith(item.href);
                const Icon = item.icon;

                const linkEl = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl transition-all duration-200 group relative",
                      collapsed ? "h-11 w-11 justify-center mx-auto" : "px-4 py-3",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("h-5 w-5 shrink-0 transition-transform duration-300", !isActive && "group-hover:scale-110")} />
                    {!collapsed && <span className="font-semibold text-sm truncate">{item.label}</span>}
                    {isActive && !collapsed && (
                      <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary-foreground/50 animate-pulse" />
                    )}
                  </Link>
                );

                if (collapsed && !isMobileView) {
                  return (
                    <Tooltip key={item.href} delayDuration={0}>
                      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                      <TooltipContent side="right" className="font-bold">{item.label}</TooltipContent>
                    </Tooltip>
                  );
                }

                return <div key={item.href}>{linkEl}</div>;
              })}
            </div>
          ))}
        </nav>

        {/* Footer Section */}
        <div className="p-3 space-y-3">
          {/* User Placeholder */}
          <div className={cn(
            "flex items-center bg-slate-50 border border-slate-100 rounded-2xl transition-all",
            collapsed ? "p-2 justify-center" : "p-3 gap-3"
          )}>
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate">Süper Admin</p>
                <p className="text-[10px] text-muted-foreground truncate uppercase font-bold tracking-tighter">Sistem Sahibi</p>
              </div>
            )}
          </div>

          {/* Powered By */}
          <div className={cn(
            "flex flex-col gap-2 rounded-2xl border border-border/50 bg-slate-100/30",
            collapsed ? "p-2 items-center" : "p-4"
          )}>
            {!collapsed && (
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-3 w-3 text-amber-500 fill-amber-500" />
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Powered By</span>
              </div>
            )}
            <Link href="https://sezkon.com" target="_blank" className="relative h-5 w-16 opacity-60 hover:opacity-100 transition-opacity">
              <Image src="/sezkon-logo.png" alt="Sezkon" fill className="object-contain" />
            </Link>
          </div>

          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 rounded-2xl transition-colors hover:bg-rose-50 hover:text-rose-600 font-bold",
              collapsed ? "px-0 justify-center h-11" : "px-4 py-6"
            )}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            {!collapsed && "Oturumu Kapat"}
          </Button>
        </div>

        {/* Collapse Toggle */}
        {!isMobileView && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-24 z-50 h-6 w-6 rounded-full border border-border bg-background shadow-sm flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
          >
            {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </button>
        )}
      </div>
    </TooltipProvider>
  );
}
