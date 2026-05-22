'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, Image as ImageIcon, Link as LinkIcon, MoveUp, MoveDown, Loader2, LayoutPanelLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import api from '@/lib/axios';
import Image from 'next/image';

interface CarouselSlide {
  id: number;
  title: string | null;
  description: string | null;
  image_url: string;
  link_url: string | null;
  order: number;
  is_active: boolean;
}

export default function CarouselPage() {
  const [slides, setSlides] = useState<CarouselSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingSlide, setEditingSlide] = useState<Partial<CarouselSlide> | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fetchSlides = async () => {
    try {
      const { data } = await api.get('/carousel');
      setSlides(data);
    } catch (error) {
      toast.error('Slaytlar yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const handleSave = async () => {
    if (!editingSlide?.id && !selectedFile) {
      toast.error('Lütfen bir resim seçin.');
      return;
    }

    setSaving(true);
    const formData = new FormData();
    if (editingSlide?.title) formData.append('title', editingSlide.title);
    if (editingSlide?.description) formData.append('description', editingSlide.description);
    if (editingSlide?.link_url) formData.append('link_url', editingSlide.link_url);
    if (editingSlide?.order !== undefined) formData.append('order', editingSlide.order.toString());
    if (editingSlide?.is_active !== undefined) formData.append('is_active', editingSlide.is_active.toString());
    if (selectedFile) formData.append('image', selectedFile);

    try {
      if (editingSlide?.id) {
        await api.put(`/carousel/${editingSlide.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Slayt güncellendi.');
      } else {
        await api.post('/carousel', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Yeni slayt eklendi.');
      }
      setEditingSlide(null);
      setSelectedFile(null);
      fetchSlides();
    } catch (error) {
      toast.error('Kaydedilirken bir hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu slaytı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/carousel/${id}`);
      toast.success('Slayt silindi.');
      fetchSlides();
    } catch (error) {
      toast.error('Silinirken bir hata oluştu.');
    }
  };

  const toggleStatus = async (slide: CarouselSlide) => {
    try {
      await api.put(`/carousel/${slide.id}`, { is_active: !slide.is_active });
      fetchSlides();
    } catch (error) {
      toast.error('Durum güncellenirken hata oluştu.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="page-container max-w-5xl">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl text-primary shrink-0">
            <LayoutPanelLeft className="h-6 w-6" />
          </div>
          <div>
            <h1 className="page-title">Carousel Yönetimi</h1>
            <p className="page-description">Ana sayfada görünecek kampanya ve duyuru slaytlarını yönetin.</p>
          </div>
        </div>
        <Button onClick={() => setEditingSlide({ order: 0, is_active: true })} className="w-full sm:w-auto h-11 rounded-xl font-bold shadow-sm">
          <Plus className="h-4 w-4 mr-2" />
          Yeni Slayt
        </Button>
      </div>

      {editingSlide && (
        <Card className="border-primary/20 shadow-lg bg-primary/5">
          <CardHeader>
            <CardTitle>{editingSlide.id ? 'Slaytı Düzenle' : 'Yeni Slayt Ekle'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Başlık (Opsiyonel)</Label>
                <Input 
                  value={editingSlide.title || ''} 
                  onChange={(e) => setEditingSlide({ ...editingSlide, title: e.target.value })}
                  placeholder="Kampanya Başlığı"
                />
              </div>
              <div className="space-y-2">
                <Label>Link URL (Opsiyonel)</Label>
                <Input 
                  value={editingSlide.link_url || ''} 
                  onChange={(e) => setEditingSlide({ ...editingSlide, link_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Açıklama (Opsiyonel)</Label>
                <Input 
                  value={editingSlide.description || ''} 
                  onChange={(e) => setEditingSlide({ ...editingSlide, description: e.target.value })}
                  placeholder="Kısa bir açıklama"
                />
              </div>
              <div className="space-y-2">
                <Label>Resim</Label>
                <Input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="space-y-2">
                <Label>Sıralama</Label>
                <Input 
                  type="number" 
                  value={editingSlide.order || 0} 
                  onChange={(e) => setEditingSlide({ ...editingSlide, order: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={() => setEditingSlide(null)}>İptal</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                Kaydet
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {slides.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-[30px] border-2 border-dashed">
            <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
            <p className="text-muted-foreground">Henüz slayt eklenmemiş.</p>
          </div>
        ) : (
          slides.map((slide) => (
            <Card key={slide.id} className="overflow-hidden group border-border/60 hover:border-primary/40 transition-all shadow-sm">
              <div className="flex flex-col md:flex-row">
                <div className="relative h-48 md:h-auto md:w-64 shrink-0 overflow-hidden">
                  <Image 
                    src={slide.image_url.startsWith('http') 
                      ? slide.image_url 
                      : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${slide.image_url}`}
                    alt={slide.title || ''} 
                    fill 
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold text-foreground">{slide.title || 'Başlıksız Slayt'}</h3>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${slide.is_active ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                          {slide.is_active ? 'Aktif' : 'Pasif'}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">Sıra: {slide.order}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{slide.description || 'Açıklama yok.'}</p>
                    {slide.link_url && (
                      <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
                        <LinkIcon className="h-3 w-3" />
                        {slide.link_url}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-6">
                    <Switch 
                      checked={slide.is_active} 
                      onCheckedChange={() => toggleStatus(slide)}
                    />
                    <div className="w-px h-4 bg-border mx-2" />
                    <Button variant="ghost" size="icon" onClick={() => setEditingSlide(slide)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(slide.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
