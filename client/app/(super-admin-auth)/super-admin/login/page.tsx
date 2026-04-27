'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default function SuperAdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await api.post('/super-admin/auth/login', { email, password });
      toast.success('Giriş başarılı');
      router.push('/super-admin/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Giriş başarısız');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] p-4 relative overflow-hidden ${inter.className}`}>
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-indigo-50/50 blur-[120px]" />
        <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-50/50 blur-[120px]" />
      </div>

      <div className="w-full max-w-md animate-in fade-in zoom-in duration-700">
        <Card className="border-none bg-white/70 backdrop-blur-xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 w-full" />
          
          <CardHeader className="space-y-4 pb-8 pt-10 text-center">
            <div className="space-y-2">
              <img src="/logo-full.png" alt="Nexus Logo" className="h-10 mx-auto drop-shadow-sm" />
              <div className="text-[10px] font-black tracking-[0.3em] uppercase text-indigo-600/50">Süper Admin Paneli</div>
            </div>
            <div className="space-y-1">
              <CardTitle className="text-3xl font-black tracking-tight text-slate-900">
                Yönetim Girişi
              </CardTitle>
              <CardDescription className="text-slate-500 font-medium">
                Platform genel parametreleri ve firma yönetimi.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="px-10 pb-12">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">E-posta Adresi</label>
                <Input
                  type="email"
                  required
                  className="bg-slate-50/50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 h-12 rounded-2xl transition-all"
                  placeholder="admin@nexus.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Güvenlik Şifresi</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="password"
                    required
                    className="pl-11 bg-slate-50/50 border-slate-200 text-slate-900 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500 h-12 rounded-2xl transition-all"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-14 mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-200 transition-all hover:-translate-y-0.5 active:translate-y-0"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <span className="flex items-center gap-2">
                    Sisteme Güvenli Giriş <ShieldCheck className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-12 text-center space-y-4">
          <div className="flex items-center justify-center gap-6 opacity-40 hover:opacity-80 transition-opacity">
            <img src="/logo-full.png" alt="Nexus" className="h-5 grayscale" />
            <div className="h-4 w-px bg-slate-300" />
            <img src="/sezkon-logo.png" alt="Sezkon" className="h-5 grayscale" />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
            Nexus Platform v2.0 <span className="mx-2 text-slate-300">•</span> Powered by Sezkon
          </p>
        </div>
      </div>
    </div>
  );
}
