'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRightLeft,
  BarChart3,
  Briefcase,
  Building2,
  LayoutDashboard,
  LogOut,
  MonitorPlay,
  Settings,
  ShieldCheck,
  Smartphone,
  Users,
  ChevronLeft,
  ChevronRight,
  User2,
  TrendingUp,
  TrendingDown,
  Truck,
  UserCog,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRole, Role } from '@/hooks/useRole';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import Image from 'next/image';

type NavItem = {
  title: string;
  url: string;
  icon: React.ElementType;
  allowedRoles: Role[];
};
type NavGroup = { label: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  {
    label: 'Genel',
    items: [
      { title: 'Panel', url: '/dashboard', icon: LayoutDashboard, allowedRoles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { title: 'POS Ekranı', url: '/pos', icon: MonitorPlay, allowedRoles: ['ADMIN', 'MANAGER', 'STAFF'] },
    ],
  },
  {
    label: 'Satış',
    items: [
      { title: 'İşlemler', url: '/transactions', icon: ArrowRightLeft, allowedRoles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { title: 'Müşteriler', url: '/customers', icon: Users, allowedRoles: ['ADMIN', 'MANAGER', 'STAFF'] },
    ],
  },
  {
    label: 'Stok',
    items: [
      { title: 'Cihazlar & Stok', url: '/devices', icon: Smartphone, allowedRoles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { title: 'Vitrin Yönetimi', url: '/dashboard/showcase', icon: Building2, allowedRoles: ['ADMIN', 'MANAGER'] },
      { title: 'Duyuru & Slider', url: '/dashboard/carousel', icon: Briefcase, allowedRoles: ['ADMIN', 'MANAGER'] },
    ],
  },
  {
    label: 'Finans',
    items: [
      { title: 'Tedarikçiler', url: '/suppliers', icon: Truck, allowedRoles: ['ADMIN', 'MANAGER'] },
      { title: 'Gelirler', url: '/incomes', icon: TrendingUp, allowedRoles: ['ADMIN', 'MANAGER'] },
      { title: 'Giderler', url: '/expenses', icon: TrendingDown, allowedRoles: ['ADMIN', 'MANAGER'] },
    ],
  },
  {
    label: 'Yönetim',
    items: [
      { title: 'Raporlar', url: '/reports', icon: BarChart3, allowedRoles: ['ADMIN', 'MANAGER'] },
      { title: 'Çalışanlar', url: '/employees', icon: UserCog, allowedRoles: ['ADMIN', 'MANAGER'] },
      { title: 'Denetim Günlüğü', url: '/audit', icon: ShieldCheck, allowedRoles: ['ADMIN'] },
      { title: 'Ayarlar', url: '/settings', icon: Settings, allowedRoles: ['ADMIN', 'MANAGER', 'STAFF'] },
    ],
  },
];

export function AppSidebar({ isMobileView, onNavigate }: { isMobileView?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { hasAnyRole } = useRole();
  const [collapsed, setCollapsed] = React.useState(false);

  const companyName = user?.company_name || user?.subdomain || 'Nexus';

  // Sync with CSS custom property so SidebarInset can adjust
  React.useEffect(() => {
    if (isMobileView) return;
    document.documentElement.style.setProperty(
      '--sidebar-width-current',
      collapsed ? '72px' : '240px',
    );
  }, [collapsed, isMobileView]);

  return (
    <aside
      className={cn(
        'relative flex h-full flex-col border-r border-border/60 bg-card transition-all duration-300 ease-in-out shrink-0',
        isMobileView ? 'w-full border-r-0' : (collapsed ? 'w-[72px]' : 'w-[240px]'),
      )}
    >
      {/* ── Logo & Company ── */}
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
              {companyName}
            </p>
          </div>
        )}
      </div>

      {/* ── Nav ── */}
      <nav className="flex flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-3 py-4 scrollbar-hide">
        {navGroups.map((group) => {
          const filtered = group.items.filter((item) => hasAnyRole(item.allowedRoles));
          if (filtered.length === 0) return null;
          return (
            <div key={group.label} className="flex flex-col gap-0.5">
              {!collapsed && (
                <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/60">
                  {group.label}
                </p>
              )}
              {filtered.map((item) => {
                const isActive =
                  item.url === '/' || item.url === '/dashboard'
                    ? pathname === item.url
                    : pathname === item.url || pathname?.startsWith(`${item.url}/`);
                const Icon = item.icon;

                const linkEl = (
                  <Link
                    href={item.url}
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
                    {(!collapsed || isMobileView) && <span className="truncate">{item.title}</span>}
                  </Link>
                );

                const wrappedLink = isMobileView ? (
                  <div onClick={onNavigate}>{linkEl}</div>
                ) : (
                  linkEl
                );

                if (collapsed && !isMobileView) {
                  return (
                    <Tooltip key={item.url} delayDuration={0}>
                      <TooltipTrigger asChild>{wrappedLink}</TooltipTrigger>
                      <TooltipContent side="right" className="text-xs font-medium">
                        {item.title}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return <div key={item.url}>{wrappedLink}</div>;
              })}
            </div>
          );
        })}
      </nav>

      {/* ── User ── */}
      <div className={cn(
        'flex shrink-0 items-center border-t border-border/50 p-3',
        (collapsed && !isMobileView) ? 'flex-col gap-2 justify-center' : 'gap-3',
      )}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <User2 className="h-4 w-4" />
        </div>
        {(!collapsed || isMobileView) && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <span className="truncate text-[12px] font-semibold text-foreground leading-tight">
              {user?.name ?? '—'}
            </span>
            <span className="truncate text-[10px] text-muted-foreground leading-tight uppercase tracking-wide">
              {user?.role ?? 'personel'}
            </span>
          </div>
        )}
        {(!collapsed || isMobileView) && (
          <button
            onClick={logout}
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
                onClick={logout}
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