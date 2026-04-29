'use client';

import { useState, useEffect } from 'react';
import { Megaphone, X, ExternalLink } from 'lucide-react';
import api from '@/lib/axios';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function SystemAnnouncementBanner() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [closedIds, setClosedIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const { data } = await api.get('/public/announcements');
        setAnnouncements(data);
      } catch (error) {
        console.error('Failed to fetch announcements');
      }
    };
    fetchAnnouncements();
  }, []);

  const activeAnnouncements = announcements.filter(a => !closedIds.includes(a.id));

  if (activeAnnouncements.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 mb-4 animate-in slide-in-from-top duration-500">
      {activeAnnouncements.map((announcement) => (
        <div 
          key={announcement.id}
          className="relative overflow-hidden bg-primary/5 border border-primary/20 rounded-2xl p-4 flex items-start gap-4 group"
        >
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary">
            <Megaphone className="h-5 w-5 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0 pr-8">
            <h3 className="font-bold text-slate-900 text-sm">{announcement.title}</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {announcement.content}
            </p>
          </div>
          <button 
            onClick={() => setClosedIds([...closedIds, announcement.id])}
            className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-200/50 text-slate-400 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
