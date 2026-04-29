'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { Plus, Bell, Edit2, Trash2, Megaphone } from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ title: '', content: '', is_active: true });

  const fetchAnnouncements = async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get('/super-admin/announcements');
      setAnnouncements(data);
    } catch (error) {
      toast.error('Duyurular yüklenemedi');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/super-admin/announcements/${editingId}`, formData);
        toast.success('Duyuru güncellendi');
      } else {
        await api.post('/super-admin/announcements', formData);
        toast.success('Duyuru oluşturuldu');
      }
      setIsDialogOpen(false);
      fetchAnnouncements();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu duyuruyu silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/super-admin/announcements/${id}`);
      toast.success('Duyuru silindi');
      fetchAnnouncements();
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    }
  };

  const columns: ColumnDef<any>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-xs text-slate-500">{new Date(row.created_at).toLocaleDateString('tr-TR')}</span>,
    },
    {
      key: 'title',
      header: 'Başlık',
      render: (row) => <span className="font-bold text-slate-900">{row.title}</span>,
    },
    {
      key: 'content',
      header: 'İçerik',
      render: (row) => <span className="text-xs text-slate-500 truncate max-w-xs block">{row.content}</span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => (
        <Badge variant={row.is_active ? "secondary" : "outline"} className={cn(
          "font-bold uppercase tracking-wider",
          row.is_active && "bg-emerald-50 text-emerald-700 border-emerald-100"
        )}>
          {row.is_active ? "Yayında" : "Taslak"}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg"
            onClick={() => {
              setEditingId(row.id);
              setFormData({ title: row.title, content: row.content, is_active: row.is_active });
              setIsDialogOpen(true);
            }}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
            onClick={() => handleDelete(row.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">Sistem Duyuruları</h1>
          <p className="text-slate-500 font-medium">Tüm şirketlere gönderilen global bildirimleri yönetin.</p>
        </div>
        <Button 
          className="rounded-2xl px-6 h-12 font-bold shadow-lg shadow-primary/20"
          onClick={() => {
            setEditingId(null);
            setFormData({ title: '', content: '', is_active: true });
            setIsDialogOpen(true);
          }}
        >
          <Plus className="h-5 w-5 mr-2" /> Yeni Duyuru
        </Button>
      </div>

      <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden bg-white">
        <DataTable 
          columns={columns} 
          data={announcements} 
          isLoading={isLoading} 
        />
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden max-w-lg">
          <form onSubmit={handleSave}>
            <DialogHeader className="p-8 bg-slate-50 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary">
                  <Megaphone className="h-6 w-6" />
                </div>
                <DialogTitle className="text-xl font-black text-slate-900">
                  {editingId ? 'Duyuruyu Düzenle' : 'Yeni Duyuru Oluştur'}
                </DialogTitle>
              </div>
            </DialogHeader>
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase text-slate-500 ml-1">Başlık</Label>
                <Input 
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Duyuru başlığını girin..."
                  className="rounded-xl border-slate-200 focus:ring-primary/20 h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase text-slate-500 ml-1">İçerik</Label>
                <Textarea 
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Duyuru içeriğini buraya yazın..."
                  className="rounded-xl border-slate-200 focus:ring-primary/20 min-h-[150px] resize-none"
                  required
                />
              </div>
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl">
                <input 
                  type="checkbox" 
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="h-5 w-5 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <Label htmlFor="is_active" className="text-sm font-bold text-slate-700 cursor-pointer">
                  Hemen yayına al
                </Label>
              </div>
            </div>
            <DialogFooter className="p-8 bg-slate-50 border-t border-slate-100 gap-3">
              <Button type="button" variant="ghost" className="rounded-xl font-bold" onClick={() => setIsDialogOpen(false)}>İptal</Button>
              <Button type="submit" className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20">
                {editingId ? 'Güncelle' : 'Yayınla'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
