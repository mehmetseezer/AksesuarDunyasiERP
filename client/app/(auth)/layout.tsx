import React from 'react';
import Image from 'next/image';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.15fr_0.85fr]">
      <div className="relative hidden overflow-hidden border-r border-border bg-[radial-gradient(circle_at_top,_color-mix(in_oklab,var(--primary)_16%,transparent),transparent_38%),linear-gradient(160deg,color-mix(in_oklab,var(--foreground)_96%,transparent),color-mix(in_oklab,var(--foreground)_82%,var(--primary)_18%))] lg:block">
        <Image
          src="/auth-bg.png"
          alt="Nexus telefon yönetim sistemi arka planı"
          fill
          priority
          className="object-cover opacity-35 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,color-mix(in_oklab,var(--foreground)_84%,transparent)_100%)]" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-primary-foreground">
          <div className="flex flex-col gap-6">
            <div className="relative h-12 w-48">
              <Image
                src="/logo-full.png"
                alt="Nexus Logo"
                fill
                className="object-contain object-left brightness-0 invert"
                priority
              />
            </div>
            <p className="text-xl font-medium tracking-tight text-primary-foreground/90">
              Telefon mağazaları için operasyon merkezi
            </p>
          </div>

          <div className="max-w-xl space-y-8">
            <div className="space-y-4">
              <p className="text-sm font-medium uppercase tracking-[0.26em] text-primary-foreground/55">
                Stok, satış, ekip ve servis tek ekranda
              </p>
              <h1 className="text-5xl font-semibold leading-tight tracking-[-0.04em]">
                Günlük iş akışını tek temada, tek panelde yönetin.
              </h1>
              <p className="max-w-lg text-base leading-7 text-primary-foreground/72">
                Nexus; IMEI takibi, hızlı alım-satım, personel komisyonu ve cari yönetimini
                aynı düzende birleştirir.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {['IMEI Takibi', 'POS Akışı', 'Cari Yönetim', 'Servis Süreci', 'Şube Operasyonu'].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-primary-foreground/14 bg-primary-foreground/8 px-4 py-2 text-xs font-medium tracking-wide text-primary-foreground/80 backdrop-blur"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-primary-foreground/58">
                <div className="h-px w-16 bg-primary-foreground/24" />
                <span>Merkez ofis ve mağaza ekipleri için ortak çalışma yüzeyi</span>
              </div>
              <a 
                href="https://www.sezkon.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group flex items-center gap-2 opacity-50 transition-all hover:opacity-100"
              >
                <span className="text-[10px] font-medium uppercase tracking-widest text-primary-foreground/60">
                  Powered by
                </span>
                <div className="relative h-6 w-18 grayscale invert transition-all group-hover:grayscale-0 group-hover:brightness-110">
                  <Image
                    src="/sezkon-logo.png"
                    alt="Sezkon"
                    fill
                    className="object-contain"
                  />
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex items-center justify-center overflow-hidden px-6 py-12 sm:px-8 lg:px-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_color-mix(in_oklab,var(--primary)_12%,transparent),transparent_36%),linear-gradient(180deg,color-mix(in_oklab,var(--primary)_4%,var(--background)_96%)_0%,var(--background)_100%)]" />
        <div className="relative z-10 w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
