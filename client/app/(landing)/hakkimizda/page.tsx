'use client';

import React from 'react';
import Image from 'next/image';
import { History, Target, Heart, Award, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="pb-24">
      {/* ── Header ── */}
      <section className="bg-slate-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="mb-6 text-4xl font-black tracking-tight text-slate-900 sm:text-6xl">
            Hikayemiz ve <br /> <span className="text-indigo-600">Değerlerimiz</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg font-medium text-slate-500">
            2021 yılından beri Kadıköy'de teknoloji tutkunlarına ve cihaz sahiplerine en kaliteli hizmeti sunmak için çalışıyoruz.
          </p>
        </div>
      </section>

      {/* ── Content ── */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
            <div className="space-y-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                <History className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900">
                Kadıköy'ün Kalbinde <br /> Başlayan Bir Yolculuk
              </h2>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>
                  Aksesuar Dünyası Kadıköy, 2021 yılında teknolojiye olan tutkumuzla kuruldu. Amacımız, sadece telefon tamiri yapmak değil, müşterilerimizin dijital hayatlarını kesintisiz sürdürmelerini sağlamaktı.
                </p>
                <p>
                  Yıllar içinde gelişen teknolojiyle birlikte biz de geliştik. En yeni tamir ekipmanları, genişleyen aksesuar koleksiyonumuz ve büyüyen uzman ekibimizle bugün Kadıköy'ün en çok tercih edilen teknik servis noktalarından biri haline geldik.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-[16/10] rounded-[3rem] bg-slate-100 overflow-hidden shadow-2xl ring-1 ring-slate-200">
                <Image 
                  src="/magaza.jpg" 
                  alt="Aksesuar Dünyası Kadıköy Mağaza" 
                  fill 
                  className="object-cover transition-transform hover:scale-105 duration-700"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 rounded-3xl bg-indigo-600 p-8 text-white shadow-xl hidden sm:block">
                <div className="text-3xl font-black">2021'den</div>
                <div className="text-sm font-bold uppercase tracking-widest opacity-80 text-indigo-100">Beri Kadıköy'de</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="bg-slate-950 py-24 text-white">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-black">Bizi Biz Yapan İlkeler</h2>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { title: 'Dürüstlük', desc: 'Müşterilerimize her zaman şeffaf olduk. Sorunu net bir şekilde açıklar, sadece gerekli olan işlemi yaparız.', icon: ShieldCheck },
              { title: 'Kalite', desc: 'İşçiliğimizde ve kullandığımız parçalarda asla ödün vermeyiz. Her cihazı kendi cihazımız gibi görürüz.', icon: Award },
              { title: 'Müşteri Memnuniyeti', desc: 'Süreç tamamlandıktan sonra bile müşterilerimizin yanındayız. Sorun çözülene kadar işimiz bitmiş sayılmaz.', icon: Heart },
            ].map((value, i) => (
              <div key={i} className="rounded-3xl bg-white/5 border border-white/10 p-10 space-y-6">
                <div className="h-14 w-14 flex items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400">
                  <value.icon className="h-7 w-7" />
                </div>
                <h4 className="text-xl font-bold">{value.title}</h4>
                <p className="text-sm leading-relaxed opacity-60 font-medium">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mission/Vision ── */}
      <section className="py-24">
        <div className="container mx-auto px-4">
           <div className="mx-auto max-w-4xl text-center space-y-8">
              <Target className="h-12 w-12 text-indigo-600 mx-auto" />
              <h2 className="text-4xl font-black tracking-tight text-slate-900">Vizyonumuz</h2>
              <p className="text-2xl font-medium text-slate-500 leading-relaxed italic">
                "Teknoloji ne kadar hızlı değişirse değişsin, güven ve kalitenin değişmez adresi olmaya devam etmek."
              </p>
           </div>
        </div>
      </section>
    </div>
  );
}
