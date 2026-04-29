'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import Cookies from 'js-cookie';

export function ImpersonationBanner() {
  const { user } = useAuth();

  if (!user?.is_impersonated) return null;

  const handleReturn = () => {
    // Clear tenant tokens
    localStorage.removeItem('accessToken');
    Cookies.remove('accessToken');
    
    // Redirect to super admin panel
    // The superAdminToken cookie is still there and will be used by the super-admin dashboard
    window.location.href = '/super-admin/companies';
  };

  return (
    <div className="bg-destructive text-destructive-foreground px-4 py-2 flex items-center justify-between shadow-lg sticky top-0 z-[100] animate-in slide-in-from-top duration-300">
      <div className="flex items-center gap-3">
        <div className="bg-white/20 p-1.5 rounded-lg">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <p className="font-bold text-sm tracking-tight">Süper Admin Modu Aktif</p>
          <p className="text-[11px] opacity-90 font-medium">Şu an <span className="underline decoration-2 underline-offset-2">{user.company_name}</span> firması adına işlem yapıyorsunuz.</p>
        </div>
      </div>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleReturn}
        className="bg-white/10 hover:bg-white/20 border-white/30 text-white font-bold h-8 rounded-lg transition-all hover:scale-105 active:scale-95"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Süper Admin Paneline Dön
      </Button>
    </div>
  );
}
