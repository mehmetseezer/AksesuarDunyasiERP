'use client';

import { AppSidebar } from '@/components/layout/AppSidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Loader2, AlertCircle, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import Image from 'next/image';
import { SystemAnnouncementBanner } from '@/components/layout/SystemAnnouncementBanner';
import { ImpersonationBanner } from '@/components/layout/ImpersonationBanner';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, authError, retryLoadUser } = useAuth();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Süper admin rotalarındaysak bu layout'un yönlendirme yapmasına izin verme
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/super-admin')) {
      return;
    }

    if (!isLoading && !user && !authError) {
      router.replace('/login');
    }
  }, [isLoading, user, authError, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (authError) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background px-4">
        <div className="max-w-md text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">Bağlantı Sorunu</h2>
          <p className="text-muted-foreground text-sm">{authError}</p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-4">
            <Button onClick={() => retryLoadUser()} className="rounded-xl">
              Tekrar Dene
            </Button>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                localStorage.removeItem('accessToken');
                document.cookie = 'accessToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.href = '/login';
              }}
            >
              Giriş Sayfasına Dön
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;
  const companyName = user?.company_name || user?.subdomain || 'Nexus';

  return (
    <TooltipProvider>
      <div className={cn(
        "flex h-screen overflow-hidden bg-background transition-all duration-500",
        user?.is_impersonated && "ring-4 ring-destructive/30 ring-inset shadow-[0_0_50px_-12px_rgba(239,68,68,0.5)]"
      )}>
        {!isMobile && <AppSidebar />}
        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
          <ImpersonationBanner />
          {/* Mobile Header */}
          {isMobile && (
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center transition-transform hover:scale-105">
                  <Image
                    src="/logo-icon.png"
                    alt="Nexus"
                    width={32}
                    height={32}
                    className="object-contain dark:invert"
                  />
                </div>
                <span className="text-[10px] font-bold tracking-[0.1em] text-muted-foreground/70 uppercase truncate max-w-[150px]">
                  {companyName}
                </span>
              </div>
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Menu className="h-5 w-5 text-foreground/80" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 border-r-0 w-[260px]">
                  <SheetTitle className="sr-only">Menü</SheetTitle>
                  <AppSidebar isMobileView onNavigate={() => setMobileMenuOpen(false)} />
                </SheetContent>
              </Sheet>
            </header>
          )}

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 animate-in fade-in duration-500">
            <SystemAnnouncementBanner />
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}