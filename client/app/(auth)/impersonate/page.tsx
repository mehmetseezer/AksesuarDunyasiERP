'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import { Loader2 } from 'lucide-react';

function ImpersonateHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      // Set the token
      localStorage.setItem('accessToken', token);
      Cookies.set('accessToken', token, { expires: 7, path: '/' });
      
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } else {
      router.push('/login');
    }
  }, [token, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
      <p className="text-slate-600 font-bold animate-pulse">Şirket Paneline Giriş Yapılıyor...</p>
      <p className="text-slate-400 text-xs mt-2 font-medium uppercase tracking-widest">Lütfen bekleyin</p>
    </div>
  );
}

export default function ImpersonatePage() {
  return (
    <Suspense fallback={<div>Yükleniyor...</div>}>
      <ImpersonateHandler />
    </Suspense>
  );
}
