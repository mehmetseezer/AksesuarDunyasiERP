'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, Plus, User, Loader2, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { Supplier } from '@/lib/types';
import { SupplierFormModal } from './supplier-form-modal';
import { cn } from '@/lib/utils';

interface SupplierSearchInlineProps {
  selectedSupplier: Supplier | null;
  onSelect: (supplier: Supplier | null) => void;
}

export function SupplierSearchInline({ selectedSupplier, onSelect }: SupplierSearchInlineProps) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const debouncedSearch = useDebounce(search, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const {
    data: suppliers,
    isLoading,
    refetch
  } = usePagination<Supplier>('/suppliers', { 
    search: debouncedSearch || undefined,
    limit: 5
  }, { initialLimit: 5 });

  const handleSelect = (supplier: Supplier) => {
    onSelect(supplier);
    setSearch('');
    setIsOpen(false);
  };

  return (
    <div className={cn("relative w-full", isOpen && "z-[60]")} ref={containerRef}>
      {selectedSupplier ? (
        <div className="flex items-center justify-between bg-muted/20 border rounded-lg p-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-foreground truncate">
                {selectedSupplier.name}
              </span>
              <span className="text-[10px] text-muted-foreground">{selectedSupplier.phone || 'Telefon Yok'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right flex flex-col mr-2">
              <span className="text-[9px] font-semibold text-muted-foreground uppercase leading-none">Bakiye</span>
              <Money amount={selectedSupplier.total_debt} valueClassName="text-[11px] font-bold" />
            </div>
            <Button size="sm" variant="ghost" onClick={() => onSelect(null)} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tedarikçi ara..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            className="pl-8 pr-10 h-10 text-sm font-medium"
          />
          <Button
            size="sm"
            variant="ghost"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
            onClick={() => setShowAddModal(true)}
            title="Yeni Tedarikçi Ekle"
          >
            <Plus className="h-4 w-4" />
          </Button>

          {isOpen && (
            <div className="absolute z-[70] w-full mt-1 bg-white rounded-lg border shadow-xl max-h-[300px] overflow-y-auto ring-1 ring-black/5">
              {isLoading ? (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              ) : suppliers.length === 0 ? (
                <div className="p-4 text-center flex flex-col items-center gap-2">
                  <p className="text-xs text-muted-foreground">Tedarikçi bulunamadı.</p>
                  <Button size="sm" variant="outline" className="h-8 text-xs w-full" onClick={() => { setIsOpen(false); setShowAddModal(true); }}>
                    <Plus className="h-3 w-3 mr-2" /> Yeni Ekle
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col">
                  {suppliers.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSelect(s)}
                      className="flex items-center justify-between p-3 border-b last:border-0 hover:bg-muted/50 transition-colors text-left w-full"
                    >
                      <div>
                        <p className="text-xs font-bold">{s.name}</p>
                        <p className="text-[10px] text-muted-foreground">{s.phone || 'Telefon yok'}</p>
                      </div>
                      <Money amount={s.total_debt} valueClassName="text-xs font-bold" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showAddModal && (
        <SupplierFormModal
          supplier={null}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}
