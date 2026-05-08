'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Menu, X, Phone, MapPin, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Ana Sayfa', href: '/' },
    { name: 'Vitrin', href: '/showcase' },
    { name: 'Hizmetlerimiz', href: '/hizmetlerimiz' },
    { name: 'Hakkımızda', href: '/hakkimizda' },
    { name: 'İletişim', href: '/iletisim' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
      {/* ── Top Info Bar ── */}
      <div className="hidden border-b border-slate-200 bg-white py-2 sm:block">
        <div className="container mx-auto flex items-center justify-between px-4 text-[11px] font-bold uppercase tracking-widest text-slate-500">
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <MapPin className="h-3 w-3 text-indigo-500" />
              Kadıköy, İstanbul
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3 text-indigo-500" />
              Pzt - Cmt: 09:00 - 20:00
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a href="tel:+902160000000" className="transition-colors hover:text-indigo-600">0216 000 00 00</a>
            <div className="h-3 w-px bg-slate-200" />
            <div className="flex items-center gap-3">
              <svg className="h-3.5 w-3.5 cursor-pointer transition-colors hover:text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              <svg className="h-3.5 w-3.5 cursor-pointer transition-colors hover:text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </div>
          </div>
        </div>
      </div>

      {/* ── Navbar ── */}
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-300',
          scrolled ? 'border-b border-slate-200 bg-white/80 py-3 backdrop-blur-lg shadow-sm' : 'bg-transparent py-5'
        )}
      >
        <div className="container mx-auto flex items-center justify-between px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-200">
              <Image src="/logo-icon.png" alt="AD" width={24} height={24} className="invert" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black uppercase leading-none tracking-tighter text-slate-900">Aksesuar Dünyası</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-600">Kadıköy</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-bold uppercase tracking-wider text-slate-600 transition-colors hover:text-indigo-600"
              >
                {link.name}
              </Link>
            ))}
            <div className="ml-4 h-6 w-px bg-slate-200" />
            <Link href="/login">
              <Button variant="ghost" className="rounded-full text-xs font-bold uppercase tracking-widest text-slate-700 hover:bg-slate-100">
                Giriş Yap
              </Button>
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav */}
        <div
          className={cn(
            'fixed inset-x-0 top-[73px] bottom-0 z-40 bg-white transition-transform duration-300 lg:hidden',
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          )}
        >
          <nav className="flex flex-col gap-1 p-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="rounded-xl px-4 py-4 text-lg font-bold text-slate-900 transition-colors hover:bg-slate-50 hover:text-indigo-600"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="my-4 h-px bg-slate-100" />
            <Link href="/login" onClick={() => setIsMenuOpen(false)}>
              <Button className="w-full rounded-xl py-6 text-sm font-bold uppercase tracking-widest">
                Personel Girişi
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1">{children}</main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-4">
            <div className="space-y-6">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
                  <Image src="/logo-icon.png" alt="AD" width={24} height={24} className="invert" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-black uppercase leading-none tracking-tighter">Aksesuar Dünyası</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-600">Kadıköy</span>
                </div>
              </Link>
              <p className="text-sm leading-relaxed text-slate-500">
                Kadıköy'ün kalbinde, akıllı telefon aksesuarları ve teknik servis konusunda uzman kadromuzla yanınızdayız.
              </p>
              <div className="flex gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-6 text-xs font-black uppercase tracking-widest text-slate-900">Hızlı Linkler</h4>
              <ul className="space-y-4">
                {navLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-6 text-xs font-black uppercase tracking-widest text-slate-900">Hizmetlerimiz</h4>
              <ul className="space-y-4">
                <li><Link href="/hizmetlerimiz" className="text-sm font-medium text-slate-500 hover:text-indigo-600">Ekran Değişimi</Link></li>
                <li><Link href="/hizmetlerimiz" className="text-sm font-medium text-slate-500 hover:text-indigo-600">Batarya Değişimi</Link></li>
                <li><Link href="/hizmetlerimiz" className="text-sm font-medium text-slate-500 hover:text-indigo-600">Aksesuar Satışı</Link></li>
                <li><Link href="/hizmetlerimiz" className="text-sm font-medium text-slate-500 hover:text-indigo-600">2. El Alım-Satım</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-6 text-xs font-black uppercase tracking-widest text-slate-900">Bize Ulaşın</h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-indigo-600" />
                  <span className="text-sm font-medium text-slate-500">Osmanağa Mah. Söğütlüçeşme Cad. No:123 Kadıköy / İstanbul</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-indigo-600" />
                  <span className="text-sm font-medium text-slate-500">0216 000 00 00</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-16 border-t border-slate-100 pt-8 text-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              © {new Date().getFullYear()} Aksesuar Dünyası Kadıköy. Tüm Hakları Saklıdır.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
