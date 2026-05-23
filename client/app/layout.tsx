import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { UndoProvider } from '@/contexts/UndoContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Aksesuar Dünyası | 2. El Telefon Yönetim Sistemi',
  description: 'Stok, cari, ekip ve satış operasyonları için Aksesuar Dünyası paneli.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`h-full ${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-full bg-background font-sans text-foreground antialiased" suppressHydrationWarning>
        <AuthProvider>
          <SettingsProvider>
            <UndoProvider>
              {children}
            </UndoProvider>
          </SettingsProvider>
        </AuthProvider>
        <Toaster position="top-right" richColors closeButton theme="light" />
      </body>
    </html>
  );
}
