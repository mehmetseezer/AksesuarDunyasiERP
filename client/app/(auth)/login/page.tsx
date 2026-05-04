"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Building, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import Cookies from "js-cookie";

const loginSchema = z.object({
  subdomain: z
    .string()
    .min(1, "Şirket kodu zorunludur")
    .trim()
    .toLowerCase(),
  email: z
    .string()
    .min(1, "E-posta zorunludur")
    .email("Geçerli bir e-posta adresi girin")
    .trim(),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [hasStoredSubdomain, setHasStoredSubdomain] = React.useState(false);
  const searchParams = useSearchParams();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      subdomain: "",
      email: "",
      password: "",
    },
  });

  // Çerez kontrolü
  React.useEffect(() => {
    const stored = Cookies.get("last_subdomain");
    if (stored) {
      form.setValue("subdomain", stored);
      setHasStoredSubdomain(true);
    }
  }, [form]);

  // URL'den gelen hata parametresini kontrol et
  React.useEffect(() => {
    const error = searchParams.get("error");
    if (error === "connection_failed") {
      toast.error("İnternet bağlantınızı kontrol edin veya daha sonra tekrar deneyin.");
    }
  }, [searchParams]);

  async function onSubmit(data: LoginFormValues) {
    setIsLoading(true);
    try {
      await login(data.email, data.password, data.subdomain);
      // Başarılı girişte subdomaini çereze kaydet (30 gün)
      Cookies.set("last_subdomain", data.subdomain, { expires: 30 });
      toast.success("Giriş başarılı. Panel hazırlanıyor.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Giriş yapılırken bir sorun oluştu.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full border-border/40 bg-background/95 shadow-xl backdrop-blur-sm transition-all sm:max-w-md">
      <CardHeader className="space-y-1 pb-6 text-center">
        <div className="flex justify-center pb-6">
          <div className="relative h-12 w-48 transition-transform hover:scale-105">
            <Image
              src="/logo-full.png"
              alt="Nexus Logo"
              fill
              className="object-contain dark:invert"
              priority
            />
          </div>
        </div>
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Panele giriş yap
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          {hasStoredSubdomain 
            ? "Kayıtlı şirketinizle oturumu başlatın." 
            : "Şirket kodunuz ve kullanıcı bilgilerinizle oturumu başlatın."}
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-4">
        <form id="login-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup className="space-y-5">
            {/* Şirket Kodu (Sadece çerezde yoksa gösterilir) */}
            {!hasStoredSubdomain && (
              <Controller
                name="subdomain"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="login-subdomain" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Şirket Kodu
                    </FieldLabel>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                      <Input
                        {...field}
                        id="login-subdomain"
                        placeholder="ornekmagaza"
                        autoComplete="organization"
                        aria-invalid={fieldState.invalid}
                        className="pl-10 transition-shadow focus:shadow-md"
                      />
                    </div>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            {hasStoredSubdomain && (
              <div className="flex items-center justify-between px-3 py-2 bg-primary/5 rounded-xl border border-primary/10">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-primary" />
                  <span className="text-sm font-bold text-slate-700">{form.watch("subdomain")}</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => setHasStoredSubdomain(false)}
                  className="text-[10px] font-bold text-primary hover:underline"
                >
                  Şirketi Değiştir
                </button>
              </div>
            )}

            {/* E-posta */}
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="login-email" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    E-posta
                  </FieldLabel>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                    <Input
                      {...field}
                      id="login-email"
                      type="email"
                      placeholder="isim@nexus.com"
                      autoComplete="email"
                      aria-invalid={fieldState.invalid}
                      className="pl-10 transition-shadow focus:shadow-md"
                    />
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {/* Şifre */}
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="login-password" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Şifre
                  </FieldLabel>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                    <Input
                      {...field}
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      aria-invalid={fieldState.invalid}
                      className="pl-10 pr-10 transition-shadow focus:shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/70 hover:text-foreground focus:outline-none"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          {/* Şifremi Unuttum */}
          <div className="flex justify-end pt-2">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Şifremi unuttum
            </Link>
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex-col gap-4 pt-2">
        <Button
          type="submit"
          form="login-form"
          disabled={isLoading}
          className="w-full transition-all hover:shadow-md"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Giriş yapılıyor...
            </>
          ) : (
            "Giriş Yap"
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Hesabınız yok mu?{" "}
          <Link
            href="/contact"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Yöneticinizle iletişime geçin
          </Link>
        </p>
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
                className="object-contain"
              />
            </div>
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={
      <Card className="w-full border-border/40 bg-background/95 shadow-xl sm:max-w-md p-8 flex justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </Card>
    }>
      <LoginForm />
    </React.Suspense>
  );
}