'use client';

import React from 'react';
import { 
  Phone, 
  MapPin, 
  Mail, 
  Clock,
  Send,
  MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function ContactPage() {
  return (
    <div className="pb-24">
      {/* ── Header ── */}
      <section className="bg-slate-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="mb-6 text-4xl font-black tracking-tight text-slate-900 sm:text-6xl">
            Bizimle <span className="text-indigo-600">İletişime Geçin</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg font-medium text-slate-500">
            Sorularınız, teknik destek talepleriniz veya cihaz satış teklifleriniz için her zaman buradayız.
          </p>
        </div>
      </section>

      {/* ── Contact Info & Form ── */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid gap-16 lg:grid-cols-[1fr_500px]">
            {/* Info Cards */}
            <div className="space-y-12">
              <div className="space-y-6">
                <h2 className="text-3xl font-black tracking-tight text-slate-900">Mağaza Bilgileri</h2>
                <p className="text-lg font-medium text-slate-500 leading-relaxed">
                  Kadıköy'ün merkezindeki mağazamıza dilediğiniz zaman uğrayabilir, uzman ekibimizle yüz yüze görüşebilirsiniz.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                 <div className="rounded-3xl border border-slate-100 bg-white p-8 space-y-4 shadow-sm">
                    <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                       <MapPin className="h-6 w-6" />
                    </div>
                    <h4 className="font-bold text-slate-900">Adres</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                       Osmanağa Mah. Söğütlüçeşme Cad. <br /> No:123 Kadıköy / İstanbul
                    </p>
                 </div>
                 
                 <div className="rounded-3xl border border-slate-100 bg-white p-8 space-y-4 shadow-sm">
                    <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                       <Phone className="h-6 w-6" />
                    </div>
                    <h4 className="font-bold text-slate-900">Telefon</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                       0216 000 00 00 <br /> 0532 000 00 00 (WhatsApp)
                    </p>
                 </div>

                 <div className="rounded-3xl border border-slate-100 bg-white p-8 space-y-4 shadow-sm">
                    <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                       <Clock className="h-6 w-6" />
                    </div>
                    <h4 className="font-bold text-slate-900">Çalışma Saatleri</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                       Pazartesi - Cumartesi: 09:00 - 20:00 <br /> Pazar: Kapalı
                    </p>
                 </div>

                 <div className="rounded-3xl border border-slate-100 bg-white p-8 space-y-4 shadow-sm">
                    <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                       <Mail className="h-6 w-6" />
                    </div>
                    <h4 className="font-bold text-slate-900">E-posta</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                       iletisim@aksesuardunyasi.com <br /> destek@aksesuardunyasi.com
                    </p>
                 </div>
              </div>
              
              <div className="flex gap-4 pt-4">
                 <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100">
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                 </Button>
                 <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100">
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                 </Button>
                 <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100">
                    <MessageSquare className="h-6 w-6" />
                 </Button>
              </div>
            </div>

            {/* Form */}
            <div className="relative rounded-[3rem] bg-white p-8 shadow-2xl shadow-slate-200/50 border border-slate-100 lg:p-12">
               <h3 className="mb-8 text-2xl font-black text-slate-900">Mesaj Gönderin</h3>
               <form className="space-y-6">
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Adınız Soyadınız</label>
                     <Input placeholder="Mehmet Yılmaz" className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">E-posta Adresiniz</label>
                     <Input type="email" placeholder="mehmet@example.com" className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Konu</label>
                     <Input placeholder="Ekran Değişimi Hakkında" className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Mesajınız</label>
                     <Textarea placeholder="Size nasıl yardımcı olabiliriz?" className="min-h-[150px] rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" />
                  </div>
                  <Button className="h-16 w-full rounded-2xl bg-indigo-600 text-sm font-bold uppercase tracking-widest shadow-xl shadow-indigo-100 transition-all hover:bg-indigo-700">
                     Mesajı Gönder <Send className="ml-2 h-4 w-4" />
                  </Button>
               </form>
            </div>
          </div>
        </div>
      </section>

      {/* ── Map ── */}
      <section className="container mx-auto px-4 mt-12">
         <div className="h-[500px] w-full rounded-[3rem] bg-slate-100 border-4 border-white shadow-xl overflow-hidden relative">
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
               <MapPin className="h-12 w-12 text-indigo-600 animate-bounce" />
               <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Google Haritalar Yükleniyor...</p>
               <Button variant="outline" className="rounded-xl">Google Haritalarda Aç</Button>
            </div>
            {/* Real iframe can be added here */}
         </div>
      </section>
    </div>
  );
}
