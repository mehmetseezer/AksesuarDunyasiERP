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
  Zap,
  Building,
  Gem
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
      { href: '/super-admin/companies', label: 'Şirket Yönetimi', icon: Building },
      { href: '/super-admin/packages', label: 'Üyelik Paketleri', icon: Gem },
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
      collapsed ? '80px' : '280px',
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
        "flex flex-col h-full bg-white border-r border-slate-100 transition-all duration-300 relative",
        isMobileView ? "w-full" : (collapsed ? "w-20" : "w-[280px]")
      )}>
        {/* Logo Section */}
        <div className={cn(
          "flex h-24 items-center px-8 border-b border-slate-50",
          collapsed ? "justify-center px-0" : ""
        )}>
          {collapsed ? (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50/50">
              <Image src="/logo-icon.png" alt="N" width={32} height={32} className="object-contain" />
            </div>
          ) : (
            <Link href="/super-admin/dashboard" className="relative h-14 w-full">
              <Image src="/logo-full.png" alt="Nexus" fill sizes="200px" className="object-contain object-left" priority />
            </Link>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-8 space-y-8">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1.5">
              {!collapsed && (
                <p className="px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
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
                      "flex items-center gap-3 rounded-xl transition-all duration-200 group relative",
                      collapsed ? "h-12 w-12 justify-center mx-auto" : "px-4 py-3",
                      isActive
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                        : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                    )}
                  >
                    <Icon className={cn("h-5 w-5 shrink-0 transition-transform", !isActive && "group-hover:scale-110")} />
                    {!collapsed && <span className="font-bold text-sm truncate">{item.label}</span>}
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
        <div className="p-4 border-t border-slate-50 space-y-4">
          {!collapsed && (
            <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-2xl border border-slate-100">
              <div className="h-9 w-9 rounded-xl bg-white flex items-center justify-center text-indigo-600 border border-slate-100 shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">Süper Admin</p>
                <p className="text-[9px] text-slate-500 truncate uppercase font-black tracking-tighter">Sistem Sahibi</p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 rounded-xl transition-all hover:bg-rose-50 hover:text-rose-600 font-bold",
                collapsed ? "px-0 justify-center h-12" : "px-4 h-12"
              )}
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5" />
              {!collapsed && "Çıkış Yap"}
            </Button>

            {!collapsed && (
              <div className="flex items-center justify-between px-4 opacity-40 hover:opacity-100 transition-opacity">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Powered By</span>
                <Link href="https://sezkon.com" target="_blank" className="relative h-4 w-12">
                  <Image src="/sezkon-logo.png" alt="Sezkon" fill sizes="48px" className="object-contain" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Collapse Toggle */}
        {!isMobileView && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-24 z-50 h-6 w-6 rounded-full border border-slate-100 bg-white shadow-sm flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all"
          >
            {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </button>
        )}
      </div>
    </TooltipProvider>
  );
}
