'use client';

import { useState } from 'react';
import { SuperAdminSidebar } from '@/components/layout/SuperAdminSidebar';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import Image from 'next/image';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        {!isMobile && <SuperAdminSidebar />}
        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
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
                  Nexus Admin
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
                  <SuperAdminSidebar isMobileView onNavigate={() => setMobileMenuOpen(false)} />
                </SheetContent>
              </Sheet>
            </header>
          )}

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 animate-in fade-in duration-500">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
