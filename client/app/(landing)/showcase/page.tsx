'use client';

import { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Search, 
  Filter, 
  Loader2, 
  ShoppingBag, 
  ChevronRight, 
  Battery, 
  ShieldCheck, 
  Box,
  Palette
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Money } from '@/components/ui/money';
import api from '@/lib/axios';
import { SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import Image from 'next/image';

import { usePagination } from '@/hooks/usePagination';
import { PaginationBar } from '@/components/ui/pagination';

export default function PublicShowcasePage() {
  // Draft states (for inputs)
  const [searchDraft, setSearchDraft] = useState('');
  const [minPriceDraft, setMinPriceDraft] = useState('');
  const [maxPriceDraft, setMaxPriceDraft] = useState('');
  const [colorDraft, setColorDraft] = useState('');
  const [capacityDraft, setCapacityDraft] = useState('');
  const [hasBoxDraft, setHasBoxDraft] = useState<string | undefined>(undefined);
  const [minBatteryDraft, setMinBatteryDraft] = useState('');

  // Active states (applied to API)
  const [activeFilters, setActiveFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    color: '',
    capacity: '',
    hasBox: undefined as string | undefined,
    minBattery: '',
  });
  
  const [subdomain, setSubdomain] = useState('kadikoy'); // Default

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const host = window.location.hostname;
        const parts = host.split('.');
        if (parts.length > 2) setSubdomain(parts[0]);
    }
  }, []);

  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');

  const { data: devices, meta, page, isLoading, goToPage, limit, changeLimit, reset } = 
    usePagination<SingleDevice>(`/public/showcase/${subdomain}`, { 
      search: activeFilters.search || undefined,
      minPrice: activeFilters.minPrice || undefined,
      maxPrice: activeFilters.maxPrice || undefined,
      color: activeFilters.color || undefined,
      capacity: activeFilters.capacity || undefined,
      hasBox: activeFilters.hasBox || undefined,
      minBattery: activeFilters.minBattery || undefined,
    }, { initialLimit: 12 });

  const applyFilters = () => {
    setActiveFilters({
      search: searchDraft,
      minPrice: minPriceDraft,
      maxPrice: maxPriceDraft,
      color: colorDraft,
      capacity: capacityDraft,
      hasBox: hasBoxDraft,
      minBattery: minBatteryDraft,
    });
  };

  const clearFilters = () => {
    setSearchDraft('');
    setMinPriceDraft('');
    setMaxPriceDraft('');
    setColorDraft('');
    setCapacityDraft('');
    setHasBoxDraft(undefined);
    setMinBatteryDraft('');
    
    setActiveFilters({
      search: '',
      minPrice: '',
      maxPrice: '',
      color: '',
      capacity: '',
      hasBox: undefined,
      minBattery: '',
    });
    reset();
  };

  const filteredDevices = devices; // Artık server-side filtreleniyor

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Corporate Header */}
      <header className="bg-slate-50 border-b border-slate-100 pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
            <div className="flex-1">
              <div className="inline-flex items-center gap-3 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 mb-6">
                 <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-pulse" />
                 <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Nexus Premium Showcase</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 mb-6 leading-[0.9]">
                TEKNOLOJİDE <br />
                <span className="text-indigo-600">YENİ STANDART.</span>
              </h1>
              <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
                Aksesuar Dünyası güvencesiyle, her biri uzman ekiplerimizce test edilmiş en seçkin cihazlar.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Refined Sidebar */}
          <aside className="w-full lg:w-80 flex-shrink-0">
            <div className="sticky top-24 space-y-10">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Seçenekleri Daralt</h2>
                <button onClick={clearFilters} className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">TÜMÜNÜ SİL</button>
              </div>

              <div className="space-y-12">
                {/* Search */}
                <div className="space-y-5">
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Cihaz Arama</h3>
                   <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <input 
                        placeholder="Model veya IMEI..." 
                        className="w-full h-12 pl-12 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all"
                        value={searchDraft}
                        onChange={(e) => setSearchDraft(e.target.value)}
                      />
                   </div>
                </div>

                {/* Price Section */}
                <div className="space-y-5">
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Fiyat Aralığı (TL)</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      type="number" 
                      placeholder="Min" 
                      className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all"
                      value={minPriceDraft}
                      onChange={(e) => setMinPriceDraft(e.target.value)}
                    />
                    <input 
                      type="number" 
                      placeholder="Max" 
                      className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all"
                      value={maxPriceDraft}
                      onChange={(e) => setMaxPriceDraft(e.target.value)}
                    />
                  </div>
                </div>

                {/* Technical Specs */}
                <div className="space-y-5">
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Teknik Özellikler</h3>
                  <div className="space-y-3">
                    <div className="relative">
                      <Battery className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <input 
                        type="number" 
                        placeholder="Min Pil Sağlığı %" 
                        className="w-full h-12 pl-12 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all"
                        value={minBatteryDraft}
                        onChange={(e) => setMinBatteryDraft(e.target.value)}
                      />
                    </div>
                    <div className="relative">
                      <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <input 
                        type="text" 
                        placeholder="Hafıza (64GB, 128GB...)" 
                        className="w-full h-12 pl-12 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all"
                        value={capacityDraft}
                        onChange={(e) => setCapacityDraft(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Condition */}
                <div className="space-y-5">
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Kutu & Aksesuar</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setHasBoxDraft(hasBoxDraft === 'true' ? undefined : 'true')}
                      className={cn(
                        "flex-1 h-12 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                        hasBoxDraft === 'true' ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-400 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      Kutulu
                    </button>
                    <button 
                      onClick={() => setHasBoxDraft(hasBoxDraft === 'false' ? undefined : 'false')}
                      className={cn(
                        "flex-1 h-12 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                        hasBoxDraft === 'false' ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-400 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      Yok
                    </button>
                  </div>
                </div>

                {/* Apply Button */}
                <Button 
                  onClick={applyFilters}
                  className="w-full h-16 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]"
                >
                  FİLTRELERİ UYGULA
                </Button>
              </div>
            </div>
          </aside>

          {/* Grid Area */}
          <div className="flex-1">
            <div className="mb-10 flex items-center justify-between pb-6 border-b border-slate-100">
               <div className="flex items-center gap-3">
                  <span className="text-2xl font-black tracking-tight text-slate-900">ÜRÜN LİSTESİ</span>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-black rounded-md">{meta.total}</span>
               </div>
               
               <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                  <button 
                    onClick={() => setLayoutMode('grid')}
                    className={cn(
                      "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                      layoutMode === 'grid' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    Izgara
                  </button>
                  <button 
                    onClick={() => setLayoutMode('list')}
                    className={cn(
                      "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                      layoutMode === 'list' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    Liste
                  </button>
               </div>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-40 gap-6">
                <Loader2 className="h-12 w-12 animate-spin text-indigo-600/20" />
                <span className="text-slate-300 font-black text-[10px] uppercase tracking-[0.4em]">Stoklar Listeleniyor</span>
              </div>
            ) : devices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-40 px-12 text-center bg-slate-50 rounded-[40px] border border-dashed border-slate-200">
                <div className="h-20 w-20 bg-white rounded-3xl flex items-center justify-center shadow-sm mb-8 text-slate-200">
                   <Smartphone className="h-10 w-10" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">SONUÇ BULUNAMADI</h3>
                <p className="text-slate-500 font-medium max-w-md mb-10 leading-relaxed">Seçtiğiniz kriterlere uygun ürün şu an stoklarımızda bulunmuyor. Farklı seçenekleri deneyebilir veya filtreleri sıfırlayabilirsiniz.</p>
                <Button onClick={clearFilters} variant="outline" className="h-14 px-8 rounded-2xl border-slate-200 font-black text-[10px] tracking-widest hover:bg-white">TÜM ÜRÜNLERE DÖN</Button>
              </div>
            ) : layoutMode === 'grid' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-10">
                  {devices.map((device) => (
                    <Link key={device.id} href={`/showcase/${device.id}`} className="group">
                      <div className="relative bg-white rounded-[32px] overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200 hover:-translate-y-2 border border-slate-50">
                        {/* Premium Image Container */}
                        <div className="relative aspect-[1/1.2] bg-slate-100 flex items-center justify-center overflow-hidden">
                          {device.image_urls && (device.image_urls as string[]).length > 0 && (device.image_urls as string[])[0] ? (
                            <Image 
                              src={(device.image_urls as string[])[0].startsWith('http') ? (device.image_urls as string[])[0] : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${(device.image_urls as string[])[0]}`}
                              alt={device.name}
                              fill
                              className="object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                          ) : (
                            <Smartphone className="h-40 w-40 text-slate-200 transition-transform duration-700 group-hover:scale-110" />
                          )}
                          
                          <div className="absolute top-6 left-6">
                            {device.device_condition === 'NEW' ? (
                              <span className="bg-white/90 backdrop-blur-sm text-slate-900 text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm">SIFIR CİHAZ</span>
                            ) : (
                              <span className="bg-indigo-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-indigo-200">KUSURSUZ 2. EL</span>
                            )}
                          </div>
                        </div>

                        {/* Professional Info */}
                        <div className="p-8">
                          <div className="flex items-center gap-2 mb-3">
                             <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">AKSESUAR DÜNYASI</span>
                          </div>
                          <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight group-hover:text-indigo-600 transition-colors">
                              {device.name}
                          </h3>
                          <div className="flex flex-wrap gap-2 mb-8">
                              {device.capacity && <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">{device.capacity}</span>}
                              {device.color && <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">• {device.color}</span>}
                          </div>

                          <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                              <div className="flex flex-col">
                                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Peşin Fiyat</span>
                                  <span className="text-2xl font-black text-slate-900 tracking-tighter">
                                      <Money amount={device.selling_price || 0} hideUsd />
                                  </span>
                              </div>
                              <div className="h-12 w-12 bg-slate-50 text-slate-900 rounded-2xl flex items-center justify-center transition-all group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-12">
                                  <ChevronRight className="h-6 w-6" />
                              </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {meta.totalPages > 1 && (
                  <div className="mt-24 flex justify-center border-t border-slate-100 pt-12">
                    <PaginationBar 
                      page={page} 
                      totalPages={meta.totalPages} 
                      onPageChange={goToPage} 
                      limit={limit} 
                      onLimitChange={changeLimit} 
                    />
                  </div>
                )}
              </>
            ) : (
              /* List Layout */
              <div className="space-y-6">
                {devices.map((device) => (
                  <Link key={device.id} href={`/showcase/${device.id}`} className="group block">
                    <div className="bg-white rounded-[24px] p-4 flex items-center gap-6 border border-slate-100 transition-all hover:shadow-xl hover:shadow-slate-100 hover:border-indigo-100">
                      <div className="h-24 w-24 bg-slate-50 rounded-2xl overflow-hidden relative flex-shrink-0">
                         {device.image_urls && (device.image_urls as string[]).length > 0 && (device.image_urls as string[])[0] ? (
                            <Image 
                              src={(device.image_urls as string[])[0].startsWith('http') ? (device.image_urls as string[])[0] : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${(device.image_urls as string[])[0]}`}
                              alt={device.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <Smartphone className="h-10 w-10 text-slate-200 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                          )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                           <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">AKSESUAR DÜNYASI</span>
                           <span className="h-1 w-1 bg-slate-200 rounded-full" />
                           <span className="text-[9px] font-bold text-slate-400 uppercase">{device.device_condition === 'NEW' ? 'SIFIR' : '2. EL'}</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{device.name}</h3>
                        <div className="flex gap-3 mt-1">
                            {device.capacity && <span className="text-[10px] font-bold text-slate-400 uppercase">{device.capacity}</span>}
                            {device.color && <span className="text-[10px] font-bold text-slate-400 uppercase">{device.color}</span>}
                        </div>
                      </div>

                      <div className="text-right pr-6">
                         <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Peşin Fiyat</div>
                         <div className="text-xl font-black text-slate-900 tracking-tighter">
                            <Money amount={device.selling_price || 0} hideUsd />
                         </div>
                      </div>

                      <div className="h-12 w-12 bg-slate-50 text-slate-900 rounded-2xl flex items-center justify-center transition-all group-hover:bg-indigo-600 group-hover:text-white">
                          <ChevronRight className="h-5 w-5" />
                      </div>
                    </div>
                  </Link>
                ))}

                {/* Pagination */}
                {meta.totalPages > 1 && (
                  <div className="mt-12 flex justify-center pt-8">
                    <PaginationBar 
                      page={page} 
                      totalPages={meta.totalPages} 
                      onPageChange={goToPage} 
                      limit={limit} 
                      onLimitChange={changeLimit} 
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Corporate Call to Action */}
      <section className="bg-slate-900 py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
          <div className="max-w-2xl text-center md:text-left">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight uppercase leading-tight">CİHAZINIZI <span className="text-indigo-400">DEĞERİNDE</span> ALALIM.</h2>
            <p className="text-slate-400 text-lg font-medium leading-relaxed mb-0">Eski cihazınızı en iyi fiyat garantisiyle takas edelim veya nakit olarak satın alalım. Nexus uzmanlığıyla güvenli ticaret.</p>
          </div>
          <Link href="/iletisim">
            <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 rounded-2xl font-black h-16 px-10 text-xs tracking-widest shadow-2xl transition-transform active:scale-95">
              İLETİŞİME GEÇİN
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
