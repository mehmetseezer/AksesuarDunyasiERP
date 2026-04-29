'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Building, 
  Gem, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  User2,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import api from '@/lib/axios';
import Image from 'next/image';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const navGroups = [
  {
    label: 'Genel',
    items: [
      { href: '/super-admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ]
  },
  {
    label: 'Yönetim',
    items: [
      { href: '/super-admin/companies', label: 'Şirketler', icon: Building },
      { href: '/super-admin/packages', label: 'Paketler', icon: Gem },
    ]
  },
  {
    label: 'Küresel Görünüm',
    items: [
      { href: '/super-admin/all-transactions', label: 'Tüm İşlemler', icon: User2 },
      { href: '/super-admin/all-products', label: 'Tüm Ürünler', icon: Building },
      { href: '/super-admin/all-logs', label: 'Tüm Loglar', icon: ShieldCheck },
      { href: '/super-admin/announcements', label: 'Duyurular', icon: Bell },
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
      collapsed ? '72px' : '240px',
    );
  }, [collapsed, isMobileView]);

  const handleLogout = async () => {
    try {
      await api.post('/super-admin/auth/logout');
      localStorage.removeItem('superAdminToken');
      router.push('/super-admin/login');
      toast.success('Güvenli çıkış yapıldı');
    } catch (e) {
      console.error(e);
      router.push('/super-admin/login');
    }
  };

  return (
    <aside
      className={cn(
        'relative flex h-full flex-col border-r border-border/60 bg-card transition-all duration-300 ease-in-out shrink-0',
        isMobileView ? 'w-full border-r-0' : (collapsed ? 'w-[72px]' : 'w-[240px]'),
      )}
    >
      {/* ── Logo ── */}
      <div className={cn(
        'flex flex-col shrink-0 border-b border-border/50 px-4 py-4 transition-all duration-300',
        collapsed && !isMobileView ? 'items-center px-0' : 'items-start gap-2',
      )}>
        <div className={cn(
          'flex items-center w-full',
          collapsed && !isMobileView ? 'justify-center' : 'gap-3'
        )}>
          {collapsed && !isMobileView ? (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center transition-transform hover:scale-105">
              <Image
                src="/logo-icon.png"
                alt="N"
                width={24}
                height={24}
                className="object-contain dark:invert"
              />
            </div>
          ) : (
            <div className="relative h-8 w-32 transition-transform hover:scale-105">
              <Image
                src="/logo-full.png"
                alt="Nexus"
                fill
                sizes="128px"
                className="object-contain object-left dark:invert"
              />
            </div>
          )}
        </div>
        
        {(!collapsed || isMobileView) && (
          <div className="px-0.5 mt-1 overflow-hidden w-full">
            <p className="text-[10px] font-bold text-muted-foreground/60 truncate uppercase tracking-[0.1em] leading-none">
              Nexus Admin
            </p>
          </div>
        )}
      </div>

      {/* ── Nav ── */}
      <nav className="flex flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-3 py-4 scrollbar-hide">
        {navGroups.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            {!collapsed && (
              <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/60">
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
                    'flex h-9 items-center rounded-xl text-sm font-medium transition-all duration-150',
                    collapsed ? 'w-9 justify-center mx-auto' : 'gap-3 px-3 w-full',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <Icon
                    className={cn(
                      'shrink-0 transition-colors',
                      (collapsed && !isMobileView) ? 'h-[18px] w-[18px]' : 'h-4 w-4',
                      isActive ? 'text-primary' : '',
                    )}
                  />
                  {(!collapsed || isMobileView) && <span className="truncate">{item.label}</span>}
                </Link>
              );

              if (collapsed && !isMobileView) {
                return (
                  <Tooltip key={item.href} delayDuration={0}>
                    <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                    <TooltipContent side="right" className="text-xs font-medium">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return <div key={item.href}>{linkEl}</div>;
            })}
          </div>
        ))}
      </nav>

      {/* ── User & Footer ── */}
      <div className={cn(
        'flex shrink-0 items-center border-t border-border/50 p-3',
        (collapsed && !isMobileView) ? 'flex-col gap-2 justify-center' : 'gap-3',
      )}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <ShieldCheck className="h-4 w-4" />
        </div>
        {(!collapsed || isMobileView) && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <span className="truncate text-[12px] font-semibold text-foreground leading-tight">
              Süper Admin
            </span>
            <span className="truncate text-[10px] text-muted-foreground leading-tight uppercase tracking-wide">
              Sistem Sahibi
            </span>
          </div>
        )}
        {(!collapsed || isMobileView) && (
          <button
            onClick={handleLogout}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            title="Çıkış yap"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        )}
        {(collapsed && !isMobileView) && (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <button
                onClick={handleLogout}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="text-xs">Çıkış</TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* ── Powered By ── */}
      <div className={cn(
        'flex shrink-0 items-center justify-center border-t border-border/40 py-2.5 transition-colors hover:bg-muted/30',
        collapsed && !isMobileView ? 'px-0' : 'px-4'
      )}>
        <Link 
          href="https://www.sezkon.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="group flex items-center gap-2"
        >
          {(!collapsed || isMobileView) && (
            <span className="text-[10px] font-medium text-muted-foreground/60 transition-colors group-hover:text-muted-foreground">
              Powered by
            </span>
          )}
          <div className="relative h-4 w-12 opacity-40 grayscale transition-all group-hover:opacity-100 group-hover:grayscale-0">
            <Image
              src="/sezkon-logo.png"
              alt="Sezkon"
              fill
              sizes="48px"
              className="object-contain"
            />
          </div>
        </Link>
      </div>

      {/* ── Collapse toggle ── */}
      {!isMobileView && (
        <button
          onClick={() => setCollapsed((v) => !v)}
          className={cn(
            'absolute -right-3 top-[4.25rem] z-10 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-all hover:bg-muted hover:text-foreground',
          )}
          aria-label={collapsed ? 'Genişlet' : 'Daralt'}
        >
          {collapsed
            ? <ChevronRight className="h-3 w-3" />
            : <ChevronLeft className="h-3 w-3" />}
        </button>
      )}
    </aside>
  );
}
