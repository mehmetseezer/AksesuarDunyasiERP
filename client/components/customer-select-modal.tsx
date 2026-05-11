'use client';

import { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, UserPlus, User, Phone, CheckCircle2, Loader2 } from 'lucide-react';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { Customer } from '@/lib/types';
import { Money } from '@/components/ui/money';
import { cn } from '@/lib/utils';
import { CustomerFormModal } from './customer-form-modal';

interface CustomerSelectModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (customer: Customer) => void;
}

export default function CustomerSelectModal({
  open,
  onClose,
  onSelect,
}: CustomerSelectModalProps) {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const {
    data: customers,
    isLoading,
    refetch
  } = usePagination<Customer>('/customers', { 
    search: debouncedSearch || undefined,
    limit: 10
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-2xl font-black tracking-tighter flex items-center justify-between">
              Müşteri Seç
              <Button 
                size="sm" 
                onClick={() => setShowAddModal(true)}
                className="rounded-xl h-9 px-4 font-bold gap-2 shadow-lg shadow-primary/10"
              >
                <UserPlus className="h-4 w-4" /> Yeni Ekle
              </Button>
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 pt-4 flex flex-col gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder="İsim veya telefon ile ara..."
                className="pl-9 h-12 bg-muted/30 border-border/40 focus:bg-white transition-all rounded-xl font-medium"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 scrollbar-hide">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
                </div>
              ) : customers.length === 0 ? (
                <div className="py-12 text-center flex flex-col items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground">
                    <User className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Müşteri bulunamadı.</p>
                </div>
              ) : (
                customers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelect(c)}
                    className="w-full flex items-center justify-between p-4 rounded-2xl border border-border/40 bg-white hover:border-primary/40 hover:shadow-md hover:shadow-primary/5 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-primary/5 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                        <User className="h-5 w-5" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-foreground leading-none mb-1">{c.name}</p>
                        <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {c.phone}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Bakiye</p>
                      <Money amount={c.balance} valueClassName="text-sm font-black text-foreground" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {showAddModal && (
        <CustomerFormModal
          customer={null}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            refetch();
          }}
        />
      )}
    </>
  );
}
