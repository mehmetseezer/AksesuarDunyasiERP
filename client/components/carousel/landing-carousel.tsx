'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';

interface CarouselSlide {
  id: number;
  title: string | null;
  description: string | null;
  image_url: string;
  link_url: string | null;
}

export default function LandingCarousel() {
  const [slides, setSlides] = useState<CarouselSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchSlides = async () => {
    try {
      const { data } = await api.get('/carousel/public');
      setSlides(data);
    } catch (error) {
      console.error('Carousel data fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [nextSlide, slides.length]);

  if (loading) {
    return (
      <div className="h-[500px] w-full bg-slate-100 animate-pulse rounded-[40px]" />
    );
  }

  if (slides.length === 0) return null;

  return (
    <div className="relative group w-full h-[400px] md:h-[600px] overflow-hidden rounded-[40px] bg-slate-900 shadow-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <Image
            src={slides[currentIndex].image_url.startsWith('http') 
              ? slides[currentIndex].image_url 
              : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${slides[currentIndex].image_url}`}
            alt={slides[currentIndex].title || 'Kampanya'}
            fill
            className="object-cover opacity-70"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
          
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 md:p-12">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="max-w-3xl space-y-6"
            >
              {slides[currentIndex].title && (
                <h2 className="text-4xl md:text-7xl font-black text-white tracking-tight uppercase italic drop-shadow-lg">
                  {slides[currentIndex].title}
                </h2>
              )}
              {slides[currentIndex].description && (
                <p className="text-lg md:text-2xl font-medium text-slate-200 drop-shadow-md">
                  {slides[currentIndex].description}
                </p>
              )}
              {slides[currentIndex].link_url && (
                <div className="pt-6">
                  <Link href={slides[currentIndex].link_url}>
                    <Button size="lg" className="h-14 px-10 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl">
                      DETAYLARI GÖR
                    </Button>
                  </Link>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-6 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white/20"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-6 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white/20"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-1.5 transition-all duration-300 rounded-full ${
                  i === currentIndex ? 'w-8 bg-white' : 'w-2 bg-white/30'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
