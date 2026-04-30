'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/lib/axios';
import Image from 'next/image';
import Link from 'next/link';

export default function SuperAdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data } = await api.post('/super-admin/auth/login', { email, password });
      localStorage.setItem('superAdminToken', data.token);
      toast.success('Giriş başarılı');
      router.push('/super-admin/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Giriş başarısız');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <Card className="w-full border-border/40 bg-background/95 shadow-xl backdrop-blur-sm transition-all sm:max-w-md">
        <CardHeader className="space-y-1 pb-6 text-center">
          <div className="flex justify-center pb-6">
            <div className="relative h-12 w-48 transition-transform hover:scale-105">
              <Image
                src="/logo-full.png"
                alt="Nexus Logo"
                fill
                sizes="192px"
                className="object-contain dark:invert"
                priority
              />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Yönetim Girişi
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Süper Admin Paneli - Platform genel yönetimi.
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-4">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">E-posta Adresi</label>
              <Input
                type="email"
                required
                className="transition-shadow focus:shadow-md h-10"
                placeholder="admin@nexus.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Güvenlik Şifresi</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  type="password"
                  required
                  className="pl-10 transition-shadow focus:shadow-md h-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-10 mt-2 transition-all hover:shadow-md"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  Sisteme Güvenli Giriş <ShieldCheck className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-4 pt-2">
          <div className="mt-2 flex w-full flex-col items-center gap-3 border-t border-border/40 pt-4">
            <Link
              href="https://www.sezkon.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 transition-opacity hover:opacity-80"
            >
              <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground/50 transition-colors group-hover:text-muted-foreground">
                Powered by
              </span>
              <div className="relative h-4 w-14 opacity-40 grayscale transition-all group-hover:opacity-100 group-hover:grayscale-0">
                <Image
                  src="/sezkon-logo.png"
                  alt="Sezkon"
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </div>
            </Link>
          </div>
        </CardFooter>
      </Card>
      
      <p className="mt-8 text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.2em]">
        Nexus Platform v2.0
      </p>
    </div>
  );
}
