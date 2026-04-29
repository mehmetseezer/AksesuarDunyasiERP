'use client';

import { useState } from 'react';
import { Settings, Shield, DollarSign, Save, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import api from '@/lib/axios';

export default function SettingsPage() {
  const { isPrivacyMode, togglePrivacyMode, usdRate, setUsdRate } = useSettings();
  const { isAdmin, isManager, checkAuth } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [fetchingApi, setFetchingApi] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [localUsdRate, setLocalUsdRate] = useState(usdRate.toString());

  // Otomatik kur çekme fonksiyonu
  const fetchAutoRate = async () => {
    setFetchingApi(true);
    setApiError(null);
    try {
      const res = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json');
      if (!res.ok) throw new Error('API yanıt vermedi');
      const data = await res.json();
      const tryRate = data.usd?.try;
      
      if (tryRate) {
        setLocalUsdRate(tryRate.toFixed(4));
        toast.success('Güncel kur başarıyla çekildi.');
      } else {
        throw new Error('Kur verisi bulunamadı');
      }
    } catch (err) {
      console.error('Kur çekme hatası:', err);
      setApiError('Otomatik kur çekilemedi. Lütfen manuel giriş yapın.');
      toast.error('Otomatik kur çekilemedi.');
    } finally {
      setFetchingApi(false);
    }
  };

  const handleSaveUsdRate = async () => {
    if (!isAdmin && !isManager) {
      toast.error('Bu işlemi yapmak için yetkiniz yok.');
      return;
    }

    const rateNum = parseFloat(localUsdRate.replace(',', '.'));
    if (isNaN(rateNum) || rateNum < 0) {
      toast.error('Geçerli bir Dolar Kuru giriniz.');
      return;
    }

    setLoading(true);
    try {
      await api.patch('/auth/company/settings', { usd_rate: rateNum });
      setUsdRate(rateNum);
      await checkAuth();
      toast.success('Dolar Kuru başarıyla güncellendi.');
    } catch (error: unknown) {
      const errorMsg = error as { response?: { data?: { message?: string } } };
      toast.error(errorMsg.response?.data?.message || 'Dolar kuru güncellenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl flex flex-col gap-6 mt-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-primary/10 rounded-xl">
          <Settings className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sistem Ayarları</h1>
          <p className="text-sm text-muted-foreground">Uygulama tercihlerinizi ve sistem yapılandırmalarını buradan yönetin.</p>
        </div>
      </div>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Görünüm ve Gizlilik</CardTitle>
          </div>
          <CardDescription>
            Ekranınızı paylaştığınız durumlarda finansal verilerinizi gizlemek için bu ayarları kullanın.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border border-border/50 rounded-xl bg-muted/20">
            <div className="space-y-0.5">
              <Label className="text-base">Finansal Gizlilik Modu</Label>
              <p className="text-sm text-muted-foreground">
                Tüm sayfalardaki para değerlerini varsayılan olarak gizler (••••••). Değerleri görmek için ilgili ikonlara basabilirsiniz.
              </p>
            </div>
            <Switch 
              checked={isPrivacyMode} 
              onCheckedChange={togglePrivacyMode} 
            />
          </div>
        </CardContent>
      </Card>

      {(isAdmin || isManager) && (
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-success" />
              <CardTitle>Finansal Ayarlar</CardTitle>
            </div>
            <CardDescription>
              Sistem genelinde kullanılacak temel finansal parametreleri yapılandırın.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 max-w-md">
              <div className="space-y-4">
                <div className="flex items-end gap-3">
                  <div className="space-y-2 flex-1">
                    <Label>Güncel Dolar Kuru (USD/TRY)</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">₺</span>
                      <Input 
                        className="pl-8 font-mono" 
                        placeholder="Örn: 32.50" 
                        value={localUsdRate} 
                        onChange={(e) => setLocalUsdRate(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="shrink-0 h-10 w-10 border-success/30 hover:bg-success/5 hover:text-success"
                    onClick={fetchAutoRate}
                    disabled={fetchingApi}
                    title="Otomatik kur getir"
                  >
                    {fetchingApi ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}
                  </Button>
                </div>

                {apiError && (
                  <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/10 flex items-center gap-2 text-[11px] text-destructive font-medium">
                    <Shield className="h-3 w-3" />
                    {apiError}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Button 
                    className="flex-1"
                    onClick={handleSaveUsdRate} 
                    disabled={loading || localUsdRate === usdRate.toString()}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Ayarları Kaydet
                  </Button>
                </div>

                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Bu kur, tüm raporlamalarda ve işlem ekranlarında TL değerinin USD karşılığını göstermek için kullanılır. 
                  <span className="block mt-1 font-medium text-foreground/70 italic">* Mavi buton ile güncel piyasa kurunu çekebilirsiniz.</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}