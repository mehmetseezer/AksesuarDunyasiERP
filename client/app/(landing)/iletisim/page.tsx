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

import { toast } from 'sonner';

export default function ContactPage() {
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Lütfen gerekli alanları doldurun.');
      return;
    }

    const mailtoUrl = `mailto:info@aksesuardunyasitr.com?subject=${encodeURIComponent(formData.subject || 'Yeni Mesaj')}&body=${encodeURIComponent(`Gönderen: ${formData.name}\nE-posta: ${formData.email}\n\nMesaj:\n${formData.message}`)}`;
    
    window.location.href = mailtoUrl;
    toast.success('Mesajınız hazırlandı, e-posta istemciniz açılıyor.');
  };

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
                        Osmanağa Mah. Söğütlüçeşme Cad. <br /> Şeyda Apt. No:160/A Kadıköy-İST
                     </p>
                 </div>
                 
                 <div className="rounded-3xl border border-slate-100 bg-white p-8 space-y-4 shadow-sm">
                    <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                       <Phone className="h-6 w-6" />
                    </div>
                    <h4 className="font-bold text-slate-900">Telefon</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                       0537 443 12 33 <br /> 0537 443 73 37
                    </p>
                 </div>

                 <div className="rounded-3xl border border-slate-100 bg-white p-8 space-y-4 shadow-sm">
                    <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                       <Clock className="h-6 w-6" />
                    </div>
                    <h4 className="font-bold text-slate-900">Çalışma Saatleri</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                       Her Gün: 09:00 - 22:00
                    </p>
                 </div>

                 <div className="rounded-3xl border border-slate-100 bg-white p-8 space-y-4 shadow-sm">
                    <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                       <Mail className="h-6 w-6" />
                    </div>
                    <h4 className="font-bold text-slate-900">E-posta</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                       info@aksesuardunyasitr.com <br /> support@aksesuardunyasitr.com
                    </p>
                 </div>
              </div>
              
              <div className="flex gap-4 pt-4">
                  <a href="https://www.instagram.com/aksesuardunyasikadikoy/" target="_blank">
                    <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100">
                       <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                    </Button>
                  </a>
                 <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100">
                    <MessageSquare className="h-6 w-6" />
                 </Button>
              </div>
            </div>

            {/* Form */}
            <div className="relative rounded-[3rem] bg-white p-8 shadow-2xl shadow-slate-200/50 border border-slate-100 lg:p-12">
               <h3 className="mb-8 text-2xl font-black text-slate-900">Mesaj Gönderin</h3>
               <form className="space-y-6" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Adınız Soyadınız</label>
                     <Input 
                        placeholder="Mehmet Yılmaz" 
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">E-posta Adresiniz</label>
                     <Input 
                        type="email" 
                        placeholder="mehmet@example.com" 
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Konu</label>
                     <Input 
                        placeholder="Ekran Değişimi Hakkında" 
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" 
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Mesajınız</label>
                     <Textarea 
                        placeholder="Size nasıl yardımcı olabiliriz?" 
                        className="min-h-[150px] rounded-2xl border-slate-100 bg-slate-50 focus:bg-white" 
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        required
                     />
                  </div>
                  <Button type="submit" className="h-16 w-full rounded-2xl bg-indigo-600 text-sm font-bold uppercase tracking-widest shadow-xl shadow-indigo-100 transition-all hover:bg-indigo-700">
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
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.538076873935!2d29.029592276528266!3d40.991594620451366!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab86e51d81f97%3A0x26dc2e55a04cd385!2sAksesuar%20D%C3%BCnyasi!5e0!3m2!1str!2str!4v1778495998521!5m2!1str!2str" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
      </section>
    </div>
  );
}
