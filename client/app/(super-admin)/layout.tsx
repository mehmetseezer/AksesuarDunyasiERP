'use client';

import { useState } from 'react';
import { Inter } from 'next/font/google';
import '../globals.css';
import { Toaster } from 'sonner';
import { SuperAdminSidebar } from '@/components/layout/SuperAdminSidebar';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

const inter = Inter({ subsets: ['latin', 'latin-ext'] });

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  return (
    <div className={`min-h-screen bg-background ${inter.className}`}>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="bg-primary/5 p-1 rounded-lg">
            <Image src="/logo-icon.png" alt="Nexus" width={32} height={32} className="object-contain" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Nexus Admin</span>
        </div>
        
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-xl hover:bg-primary/5">
              <Menu className="h-6 w-6 text-primary" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-[280px] border-none">
            <SuperAdminSidebar isMobileView={true} onNavigate={() => setIsMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex h-screen overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex w-[var(--sidebar-width-current,280px)] flex-col transition-all duration-300">
          <SuperAdminSidebar />
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-slate-50/50">
          <div className="p-6 md:p-10 max-w-7xl mx-auto animate-in fade-in duration-700">{children}</div>
        </main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
