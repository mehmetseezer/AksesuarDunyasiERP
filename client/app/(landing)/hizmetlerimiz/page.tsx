'use client';

import React from 'react';
import { 
  Smartphone, 
  Cpu, 
  Battery, 
  Layers, 
  Zap, 
  RotateCcw, 
  Headphones, 
  Search,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ServicesPage() {
  const services = [
    {
      title: 'Ekran Değişimi',
      desc: 'Orijinal veya A+ kalite ekran seçenekleriyle, dokunmatik hassasiyeti ve renk kalitesi değişmeden ekranınızı yeniliyoruz.',
      icon: Smartphone,
      price: '₺500\'den başlayan',
      features: ['Orijinal Panel', 'Aynı Gün Teslim', '6 Ay Garanti']
    },
    {
      title: 'Batarya Değişimi',
      desc: 'Cihazınızın ömrünü uzatan, yüksek kapasiteli ve güvenilir batarya değişimleri gerçekleştiriyoruz.',
      icon: Battery,
      price: '₺400\'den başlayan',
      features: ['Yüksek Kapasite', 'Isınma Koruması', 'Hızlı Şarj Desteği']
    },
    {
      title: 'Anakart Tamiri',
      desc: 'Sıvı teması, kısa devre ve entegre arızaları gibi kompleks sorunlarda profesyonel mikroskop altı onarım.',
      icon: Cpu,
      price: 'İnceleme sonrası',
      features: ['Mikro Lehimleme', 'Entegre Değişimi', 'Veri Kurtarma']
    },
    {
      title: 'Kasa ve Kapak Değişimi',
      desc: 'Cihazınızın dış görünümünü ilk günkü haline getiriyoruz. Çizik ve eziklere veda edin.',
      icon: Layers,
      price: '₺300\'den başlayan',
      features: ['Birebir Uyum', 'Renk Seçenekleri', 'Presleme İşlemi']
    },
    {
      title: '2. El Alım-Satım',
      desc: 'Eski cihazınızı en iyi değerden alıyor, garantili ve temiz 2. el cihazları sizlerle buluşturuyoruz.',
      icon: RotateCcw,
      price: 'Ekspertiz bazlı',
      features: ['Anında Ödeme', 'Garantili Cihazlar', 'Güvenli Takas']
    },
    {
      title: 'Aksesuar Dünyası',
      desc: 'En yeni kılıf modelleri, ekran koruyucular, kablo ve adaptör seçenekleriyle geniş bir yelpaze.',
      icon: Headphones,
      price: 'Mağazamızda',
      features: ['Premium Markalar', 'Trend Modeller', 'Dayanıklı Ürünler']
    }
  ];

  return (
    <div className="pb-24">
      {/* ── Header ── */}
      <section className="bg-slate-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="mb-6 text-4xl font-black tracking-tight text-slate-900 sm:text-6xl">
            Neler <span className="text-indigo-600">Yapıyoruz?</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg font-medium text-slate-500">
            Akıllı telefonunuzla ilgili her türlü sorun ve ihtiyaç için uzman kadromuz ve modern ekipmanlarımızla profesyonel çözümler sunuyoruz.
          </p>
        </div>
      </section>

      {/* ── Services Grid ── */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => (
              <div key={i} className="group relative flex flex-col rounded-[2.5rem] border border-slate-100 bg-white p-10 transition-all hover:border-indigo-100 hover:shadow-2xl">
                <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                  <service.icon className="h-8 w-8" />
                </div>
                
                <h3 className="mb-4 text-2xl font-black text-slate-900">{service.title}</h3>
                <p className="mb-8 text-sm font-medium leading-relaxed text-slate-500">
                  {service.desc}
                </p>

                <div className="mt-auto space-y-6">
                  <div className="space-y-3">
                    {service.features.map((feature, j) => (
                      <div key={j} className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        {feature}
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-slate-50 pt-6">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{service.price}</span>
                    <Button variant="ghost" className="h-8 p-0 text-xs font-black uppercase tracking-widest text-indigo-600 hover:bg-transparent hover:text-indigo-700">
                      Detaylar <ArrowRight className="ml-2 h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Process Section ── */}
      <section className="bg-slate-950 py-24 text-white">
        <div className="container mx-auto px-4">
           <div className="mb-16 text-center">
              <h2 className="text-3xl font-black">Servis Sürecimiz</h2>
           </div>
           
           <div className="grid gap-12 lg:grid-cols-4">
              {[
                { step: '01', title: 'Ücretsiz Arıza Tespiti', desc: 'Cihazınızı inceliyor, sorunu ve çözüm maliyetini netleştiriyoruz.' },
                { step: '02', title: 'Onay ve İşlem', desc: 'Sizden onay aldıktan sonra tamir sürecine hemen başlıyoruz.' },
                { step: '03', title: 'Kalite Kontrol', desc: 'İşlem bitince cihazınızı kapsamlı testlerden geçiriyoruz.' },
                { step: '04', title: 'Hızlı Teslimat', desc: 'Cihazınızı tertemiz ve sorunsuz bir şekilde teslim ediyoruz.' },
              ].map((item, i) => (
                <div key={i} className="relative space-y-4">
                   <div className="text-6xl font-black text-white/5">{item.step}</div>
                   <h4 className="text-xl font-bold">{item.title}</h4>
                   <p className="text-sm leading-relaxed opacity-60 font-medium">{item.desc}</p>
                   {i < 3 && <ArrowRight className="absolute -right-6 top-10 hidden h-8 w-8 text-white/10 lg:block" />}
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24">
        <div className="container mx-auto px-4 text-center">
           <div className="mx-auto max-w-2xl space-y-8">
              <Zap className="h-12 w-12 text-indigo-600 mx-auto" />
              <h2 className="text-4xl font-black text-slate-900">Özel Bir Sorununuz Mu Var?</h2>
              <p className="text-lg font-medium text-slate-500">
                Listede olmayan veya özel uzmanlık gerektiren tamirler için ekibimizle iletişime geçebilirsiniz.
              </p>
              <Button size="lg" className="h-16 rounded-2xl bg-indigo-600 px-10 text-sm font-bold uppercase tracking-widest">
                 Ücretsiz Danışmanlık Alın
              </Button>
           </div>
        </div>
      </section>
    </div>
  );
}
