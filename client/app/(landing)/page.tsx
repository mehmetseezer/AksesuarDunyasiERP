'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  Smartphone, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  Star,
  Cpu,
  RotateCcw
} from 'lucide-react';
import LandingCarousel from '@/components/carousel/landing-carousel';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="overflow-hidden font-sans bg-white">
      {/* ── Carousel Section ── */}
      <section className="pt-24 md:pt-32 px-6">
        <div className="container mx-auto">
          <LandingCarousel />
        </div>
      </section>

      {/* ── Corporate Hero Section ── */}
      <section className="relative bg-slate-50 pt-32 pb-24 lg:pt-48 lg:pb-40 border-b border-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-[length:24px_24px] md:bg-[length:32px_32px] [mask-image:radial-gradient(circle_at_center,black_40%,transparent_100%)] md:[mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black_70%,transparent_100%)]" />
        
        <div className="container relative mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center space-y-10">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm">
               <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
               <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Kurumsal Teknoloji Ortağınız</span>
            </div>
            
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tight text-slate-900 leading-[0.85] font-heading">
              GÜVENLİ. <br />
              ŞEFFAF. <br />
              <span className="text-indigo-600">PROFESYONEL.</span>
            </h1>
            
            <p className="text-lg sm:text-xl md:text-2xl font-medium text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Kadıköy'ün kalbinde, uzman kadromuzla teknoloji ihtiyaçlarınıza kurumsal standartlarda çözümler üretiyoruz.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <Link href="/showcase">
                <Button size="lg" className="h-16 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-indigo-100 transition-all active:scale-95">
                  VİTRİNİ KEŞFEDİN
                </Button>
              </Link>
              <Link href="/iletisim">
                <Button size="lg" variant="outline" className="h-16 px-10 rounded-2xl border-slate-200 bg-white text-slate-900 font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-50 transition-all active:scale-95">
                  BİZE ULAŞIN
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-12 pt-12 border-t border-slate-200/50">
               <div className="text-center">
                  <div className="text-3xl font-black text-slate-900 font-heading">2021</div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Kuruluş Yılı</div>
               </div>
               <div className="text-center">
                  <div className="text-3xl font-black text-slate-900 font-heading">25K+</div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Başarılı Onarım</div>
               </div>
               <div className="text-center">
                  <div className="text-3xl font-black text-slate-900 font-heading">4.9/5</div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Müşteri Memnuniyeti</div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Services Strategy ── */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-16">
            <div className="lg:col-span-1 space-y-6">
              <div className="h-1 w-12 bg-indigo-600" />
              <h2 className="text-4xl font-black text-slate-900 leading-tight font-heading uppercase italic">SİZİN İÇİN <br />BURADAYIZ.</h2>
              <p className="text-slate-500 font-medium leading-relaxed">
                Teknoloji sadece cihazlardan ibaret değildir. Biz, o cihazların arkasındaki hikayeleri ve iş akışlarını koruyoruz.
              </p>
            </div>
            
            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-10">
              {[
                { title: 'Teknik Servis', desc: 'Anakart tamirinden ekran değişimine, tüm onarımlar kurumsal garanti kapsamındadır.', icon: Cpu },
                { title: 'Premium Satış', desc: 'Sertifikalı ve 12 ay garantili ikinci el cihazlarla riskleri ortadan kaldırıyoruz.', icon: Smartphone },
                { title: 'Aksesuar', desc: 'Dünya markalarından seçilmiş, cihazınızla tam uyumlu premium koruma çözümleri.', icon: ShieldCheck },
                { title: 'Kurumsal Takas', desc: 'Eski cihazınızı değerinde alıyor, yeni teknolojilere geçişinizi kolaylaştırıyoruz.', icon: RotateCcw },
              ].map((service, i) => (
                <div key={i} className="group p-8 rounded-3xl border border-slate-50 bg-slate-50/50 transition-all hover:bg-white hover:shadow-2xl hover:shadow-slate-100 hover:border-slate-100">
                  <div className="h-14 w-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-indigo-600 mb-6 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <service.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-3 uppercase font-heading">{service.title}</h3>
                  <p className="text-slate-500 text-sm font-medium leading-relaxed">{service.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Quality Section ── */}
      <section className="py-32 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-indigo-600/10 skew-x-12 translate-x-24" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <div className="space-y-4">
                <h2 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em]">Kalite Standartlarımız</h2>
                <h3 className="text-5xl font-black tracking-tight leading-none font-heading uppercase italic">MÜKEMMELLİK <br /> BİR SEÇİMDİR.</h3>
              </div>
              
              <div className="space-y-8">
                {[
                  { t: 'Orijinal Yedek Parça', d: 'Tüm onarımlarda üretici standartlarında parçalar kullanılır.' },
                  { t: 'Sertifikalı Teknisyenler', d: 'Ekibimiz en karmaşık anakart onarımlarında uzmandır.' },
                  { t: 'Şeffaf Süreç', d: 'Cihazınızın her adımı size anlık olarak raporlanır.' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black uppercase font-heading tracking-wide mb-1">{item.t}</h4>
                      <p className="text-slate-400 text-sm font-medium">{item.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative aspect-square rounded-[40px] bg-slate-800 border border-slate-700 p-2 overflow-hidden shadow-2xl rotate-3">
               <div className="w-full h-full rounded-[36px] bg-slate-900 flex items-center justify-center group overflow-hidden">
                  <Image 
                    src="/phones.png" 
                    alt="Phones Showcase" 
                    fill 
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Professional CTA ── */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="bg-slate-50 rounded-[60px] p-16 md:p-24 text-center border border-slate-100 shadow-inner relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-600 to-transparent" />
            
            <div className="max-w-3xl mx-auto space-y-10 relative z-10">
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight font-heading uppercase italic">YENİ BİR BAŞLANGIÇ İÇİN.</h2>
              <p className="text-lg md:text-xl font-medium text-slate-500 leading-relaxed">
                İster cihazınızı tamir ettirin, ister hayalinizdeki telefona sahip olun. Profesyonel ekibimiz Kadıköy mağazamızda sizi bekliyor.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <Link href="/iletisim" className="w-full sm:w-auto">
                  <Button className="h-16 w-full px-12 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest hover:bg-black shadow-2xl shadow-slate-200">
                    RANDEVU ALIN
                  </Button>
                </Link>
                <Link href="https://wa.me/905374431233" target="_blank" className="w-full sm:w-auto">
                  <Button variant="outline" className="h-16 w-full px-12 rounded-2xl border-slate-200 bg-white text-slate-900 font-black text-xs uppercase tracking-widest hover:bg-slate-50">
                    WHATSAPP HATTI
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
