"use client";

import Link from 'next/link';
import { ArrowLeft, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordPage() {

  return (
    <Card className="border-border/70 bg-card/96 shadow-2xl shadow-primary/8 backdrop-blur">
      <CardHeader className="space-y-2 border-b border-border/60 pb-8">
        <CardTitle className="text-3xl font-semibold tracking-[-0.03em]">
          Şifre sıfırlama
        </CardTitle>
        <CardDescription className="text-sm leading-6">
          Kayıtlı e-posta adresinizi girin. Sıfırlama akışı backend hazır olduğunda bu ekran
          doğrudan o servise bağlanacak.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-8">
        <div className="space-y-2">
          <Label htmlFor="recovery-email" className="px-1 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            E-posta
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <Input
              id="recovery-email"
              type="email"
              placeholder="isim@nexus.com"
              className="h-12 rounded-xl border-border bg-background pl-11"
            />
          </div>
        </div>

        <Button type="button" className="h-12 w-full rounded-xl text-sm font-semibold shadow-lg shadow-primary/20">
          Sıfırlama bağlantısı gönder
        </Button>

        <Link href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80">
          <ArrowLeft className="size-4" />
          Giriş ekranına dön
        </Link>
      </CardContent>
    </Card>
  );
}
