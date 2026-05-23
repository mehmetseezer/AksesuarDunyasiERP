'use client';

import { useState, useEffect } from 'react';
import { Settings, Shield, DollarSign, Save, Loader2, Database, Trash2, RefreshCw, AlertTriangle, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { PageHeader, ConfirmDialog } from '@/components/shared';

export default function SettingsPage() {
  const { isPrivacyMode, togglePrivacyMode, usdRate, setUsdRate } = useSettings();
  const { isAdmin, isManager, checkAuth } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [fetchingApi, setFetchingApi] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [localUsdRate, setLocalUsdRate] = useState(usdRate.toString());

  // Yedekleme state'leri
  const [backups, setBackups] = useState<any[]>([]);
  const [backupsLoading, setBackupsLoading] = useState(false);
  const [backupCreating, setBackupCreating] = useState(false);
  const [selectedBackupForRestore, setSelectedBackupForRestore] = useState<string | null>(null);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [confirmDowntime, setConfirmDowntime] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [deleteBackupTarget, setDeleteBackupTarget] = useState<string | null>(null);
  const [isBackupDeleting, setIsBackupDeleting] = useState(false);

  // Pagination state'leri
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const totalPages = Math.ceil(backups.length / itemsPerPage);
  const displayedBackups = backups.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const fetchBackups = async () => {
    if (!isAdmin) return;
    setBackupsLoading(true);
    try {
      const res = await api.get('/backups');
      setBackups(res.data);
    } catch (err) {
      console.error('Yedekler yüklenirken hata oluştu:', err);
      toast.error('Yedek dosyaları yüklenemedi.');
    } finally {
      setBackupsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchBackups();
    }
  }, [isAdmin]);

  const handleCreateBackup = async () => {
    setBackupCreating(true);
    try {
      const res = await api.post('/backups');
      toast.success('Yedek başarıyla oluşturuldu.');
      setBackups(prev => [res.data, ...prev]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Yedek oluşturulurken bir hata oluştu.');
    } finally {
      setBackupCreating(false);
    }
  };

  const handleDeleteBackup = async () => {
    if (!deleteBackupTarget) return;
    setIsBackupDeleting(true);
    try {
      await api.delete(`/backups/${deleteBackupTarget}`);
      toast.success('Yedek dosyası silindi.');
      setBackups(prev => prev.filter(b => b.filename !== deleteBackupTarget));
      setDeleteBackupTarget(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Yedek silinirken bir hata oluştu.');
    } finally {
      setIsBackupDeleting(false);
    }
  };

  const handleDownloadBackup = async (filename: string) => {
    try {
      const res = await api.get(`/backups/${filename}/download`, {
        responseType: 'blob',
      });
      
      const blob = new Blob([res.data], { type: 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Yedek başarıyla indirildi.');
    } catch (err: any) {
      console.error('Yedek indirilirken hata:', err);
      toast.error('Yedek indirilirken bir hata oluştu.');
    }
  };

  const handleRestoreBackup = async () => {
    if (!selectedBackupForRestore) return;
    if (!confirmRestore || !confirmDowntime) {
      toast.error('Geri yükleme yapabilmek için tüm onay kutularını işaretlemelisiniz.');
      return;
    }
    setRestoreLoading(true);
    try {
      await api.post(`/backups/${selectedBackupForRestore}/restore`, {
        confirmRestore,
        confirmDowntime,
      });
      toast.success('Veritabanı yedekten başarıyla geri yüklendi.');
      setSelectedBackupForRestore(null);
      setConfirmRestore(false);
      setConfirmDowntime(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Geri yükleme sırasında bir hata oluştu.');
    } finally {
      setRestoreLoading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('tr-TR');
  };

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

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  interface BackupItem {
    filename: string;
    createdAt: string;
    size: number;
  }

  const columns: ColumnDef<BackupItem>[] = [
    {
      key: 'filename',
      header: 'Dosya Adı',
      className: 'font-mono text-xs max-w-[280px] truncate',
      render: (row) => (
        <span title={row.filename}>{row.filename}</span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Oluşturulma Tarihi',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'size',
      header: 'Boyut',
      className: 'text-muted-foreground',
      render: (row) => formatSize(row.size),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'text-right pr-4',
      className: 'text-right space-x-2 pr-4',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 border-primary/30 text-primary hover:bg-primary/5 hover:text-primary"
            onClick={() => handleDownloadBackup(row.filename)}
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            İndir
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 border-warning/30 text-warning hover:bg-warning/5 hover:text-warning"
            onClick={() => setSelectedBackupForRestore(row.filename)}
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Geri Yükle
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
            onClick={() => setDeleteBackupTarget(row.filename)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container max-w-3xl">
      <PageHeader
        title="Sistem Ayarları"
        description="Uygulama tercihlerinizi ve sistem yapılandırmalarını buradan yönetin."
        icon={<Settings className="h-5 w-5 text-primary" />}
      />

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="flex w-full overflow-x-auto justify-start md:grid md:grid-cols-2 max-w-md gap-2 h-auto p-1 bg-muted/20 border border-border/40 scrollbar-hide mb-6">
          <TabsTrigger value="general" className="flex items-center justify-center gap-2 py-2 rounded-lg">
            <Settings className="h-4 w-4" />
            <span>Genel Ayarlar</span>
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="backups" className="flex items-center justify-center gap-2 py-2 rounded-lg">
              <Database className="h-4 w-4 text-warning" />
              <span>Veritabanı Yedekleri</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="general" className="space-y-6">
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
        </TabsContent>

        {isAdmin && (
          <TabsContent value="backups">
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-primary" />
                    <CardTitle>Veritabanı Yedekleme ve Kurtarma</CardTitle>
                  </div>
                  <Button 
                    onClick={handleCreateBackup} 
                    disabled={backupCreating}
                    size="sm"
                  >
                    {backupCreating ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Database className="h-4 w-4 mr-2" />
                    )}
                    Yeni Yedek Oluştur
                  </Button>
                </div>
                <CardDescription>
                  Sistem veritabanını yedekleyin veya eski bir yedeğe geri dönün. Yedekler sunucuda güvenli şekilde saklanır.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <DataTable
                  columns={columns}
                  data={displayedBackups}
                  isLoading={backupsLoading}
                  emptyText="Henüz veritabanı yedeği alınmamış."
                  emptyIcon={<Database className="h-8 w-8 text-muted-foreground/40" />}
                  rowKey={(r) => r.filename}
                  tableId="database_backups"
                  page={currentPage}
                  limit={itemsPerPage}
                  showIndex={true}
                />

                {backups.length > 0 && (
                  <div className="pt-2 border-t border-border/40">
                    <PaginationBar
                      page={currentPage}
                      totalPages={totalPages}
                      onPageChange={(p) => setCurrentPage(p)}
                      limit={itemsPerPage}
                      onLimitChange={(l) => {
                        setItemsPerPage(l);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Yedek Geri Yükleme Modal */}
      <Dialog open={!!selectedBackupForRestore} onOpenChange={(open) => {
        if (!open) {
          setSelectedBackupForRestore(null);
          setConfirmRestore(false);
          setConfirmDowntime(false);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-warning mb-1">
              <AlertTriangle className="h-5 w-5" />
              <DialogTitle>Veritabanı Geri Yükleme Onayı</DialogTitle>
            </div>
            <DialogDescription className="text-foreground/90">
              <span className="font-semibold text-destructive">{selectedBackupForRestore}</span> yedek dosyasından veritabanı geri yüklenecektir. Bu işlem geri alınamaz!
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-2">
            <div className="flex items-start gap-3 p-3 bg-warning/5 border border-warning/10 rounded-xl text-xs text-warning-foreground">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>ÖNEMLİ UYARI:</strong> Geri yükleme sırasında mevcut veriler tamamen silinecek ve seçilen yedek dosyasındaki veriler yazılacaktır.
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3.5">
                <Checkbox
                  id="confirm-restore"
                  checked={confirmRestore}
                  onCheckedChange={(checked) => setConfirmRestore(!!checked)}
                  className="mt-1"
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="confirm-restore" className="text-sm font-medium cursor-pointer">
                    Veritabanı Geri Yükleme Onayı
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Veritabanını seçilen yedeğe geri döndürmek istediğimi onaylıyorum.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Checkbox
                  id="confirm-downtime"
                  checked={confirmDowntime}
                  onCheckedChange={(checked) => setConfirmDowntime(!!checked)}
                  className="mt-1"
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="confirm-downtime" className="text-sm font-medium cursor-pointer">
                    Yedek Geri Yükleme Sırasında Kesinti Onayı
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Bu işlem sırasında sistemde kesinti (downtime) yaşanacağını, aktif kullanıcıların bağlantısının kesileceğini ve işlem yarıda kalırsa veri kaybı olabileceğini anlıyorum ve onaylıyorum.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedBackupForRestore(null);
                setConfirmRestore(false);
                setConfirmDowntime(false);
              }}
              disabled={restoreLoading}
            >
              İptal Et
            </Button>
            <Button
              variant="destructive"
              onClick={handleRestoreBackup}
              disabled={restoreLoading || !confirmRestore || !confirmDowntime}
            >
              {restoreLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Yedeği Geri Yükle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteBackupTarget}
        onOpenChange={(open) => !open && setDeleteBackupTarget(null)}
        title="Yedek dosyasını sil?"
        description={
          <>
            Yedek dosyasını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
          </>
        }
        confirmLabel="Sil"
        onConfirm={handleDeleteBackup}
        isLoading={isBackupDeleting}
      />
    </div>
  );
}