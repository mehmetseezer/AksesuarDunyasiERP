import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { UndoProvider } from '@/contexts/UndoContext';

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
    <html lang="tr" className="h-full" suppressHydrationWarning>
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
