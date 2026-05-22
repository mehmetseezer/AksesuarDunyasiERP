'use client';

import { useState, useEffect } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown, ChevronUp, RotateCcw, Smartphone, BatteryMedium, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface FilterOption {
  value: string;
  label: string;
}

export interface InventoryFilterBarProps {
  // Main Search
  search?: string;
  onSearch?: (v: string) => void;
  searchPlaceholder?: string;

  // IMEI
  imei?: string;
  onImei?: (v: string) => void;

  // Status
  status?: string;
  onStatus?: (v: string) => void;
  hideStatus?: boolean;

  // Condition
  condition?: string;
  onCondition?: (v: string) => void;

  // Supplier (Searchable)
  supplierId?: string;
  onSupplierId?: (v: string) => void;
  suppliers: FilterOption[];

  // Battery Health
  minBattery?: string;
  onMinBattery?: (v: string) => void;
  maxBattery?: string;
  onMaxBattery?: (v: string) => void;

  // Metadata
  activeFilterCount?: number;
  onReset?: () => void;
  actionButton?: React.ReactNode;
  onCameraClick?: () => void;

  className?: string;
}

export function InventoryFilterBar({
  search = '',
  onSearch,
  searchPlaceholder = 'Cihaz adı veya IMEI ara...',
  imei = '',
  onImei,
  status = 'all',
  onStatus,
  hideStatus = false,
  condition = 'all',
  onCondition,
  supplierId = 'all',
  onSupplierId,
  suppliers = [],
  minBattery = '',
  onMinBattery,
  maxBattery = '',
  onMaxBattery,
  activeFilterCount = 0,
  onReset,
  actionButton,
  onCameraClick,
  className,
}: InventoryFilterBarProps) {
  // Local state for buffered filters
  const [localSearch, setLocalSearch] = useState(search);
  const [localImei, setLocalImei] = useState(imei);
  const [localStatus, setLocalStatus] = useState(status);
  const [localCondition, setLocalCondition] = useState(condition);
  const [localSupplierId, setLocalSupplierId] = useState(supplierId);
  const [localMinBattery, setLocalMinBattery] = useState(minBattery);
  const [localMaxBattery, setLocalMaxBattery] = useState(maxBattery);
  
  const [expanded, setExpanded] = useState(false);
  const [supplierSearch, setSupplierSearch] = useState('');

  // Sync with parent
  useEffect(() => setLocalSearch(search), [search]);
  useEffect(() => setLocalImei(imei), [imei]);
  useEffect(() => setLocalStatus(status), [status]);
  useEffect(() => setLocalCondition(condition), [condition]);
  useEffect(() => setLocalSupplierId(supplierId), [supplierId]);
  useEffect(() => setLocalMinBattery(minBattery), [minBattery]);
  useEffect(() => setLocalMaxBattery(maxBattery), [maxBattery]);

  const handleSearchChange = (v: string) => {
    setLocalSearch(v);
    onSearch?.(v); // Search usually fires immediately
  };

  const applyFilters = () => {
    onImei?.(localImei);
    onStatus?.(localStatus);
    onCondition?.(localCondition);
    onSupplierId?.(localSupplierId);
    onMinBattery?.(localMinBattery);
    onMaxBattery?.(localMaxBattery);
    setExpanded(false);
  };

  const handleReset = () => {
    setLocalSearch('');
    setLocalImei('');
    setLocalStatus('all');
    setLocalCondition('all');
    setLocalSupplierId('all');
    setLocalMinBattery('');
    setLocalMaxBattery('');
    onSearch?.('');
    onReset?.();
    setExpanded(false);
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.label.toLowerCase().includes(supplierSearch.toLowerCase())
  );

  const selectedSupplierLabel = suppliers.find(s => s.value === localSupplierId)?.label || 'Tüm Tedarikçiler';

  return (
    <div
      className={cn(
        'sticky top-0 z-20 w-full',
        'bg-card/80 backdrop-blur-md',
        'border border-border/40 rounded-2xl shadow-sm',
        'transition-all duration-200',
        className
      )}
    >
      {/* ── Main Row ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3">
        {/* Left side: Search & filters */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0 w-full">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder={searchPlaceholder}
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9 pr-10 h-10 rounded-xl border-border/40 bg-background/60 text-sm"
            />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
              {localSearch && (
                <button
                  onClick={() => handleSearchChange('')}
                  className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              {onCameraClick && (
                <button
                  onClick={onCameraClick}
                  className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                  title="Barkod Tara"
                >
                  <Camera className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Active Badge */}
          {activeFilterCount > 0 && (
            <Badge variant="default" className="h-10 px-3 text-xs gap-1.5 rounded-xl bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {activeFilterCount} Filtre
            </Badge>
          )}

          {/* Toggle Button */}
          <Button
            variant="outline"
            size="sm"
            className={cn(
              'h-10 gap-2 rounded-xl border-border/40 text-sm font-medium transition-all duration-200',
              expanded && 'bg-primary/10 border-primary/30 text-primary'
            )}
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filtreler</span>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>

          {/* Reset Button */}
          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-10 gap-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/5"
              onClick={handleReset}
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Sıfırla</span>
            </Button>
          )}
        </div>

        {/* Action Button */}
        {actionButton && (
          <div className="w-full sm:w-auto shrink-0 flex items-center justify-end">
            {actionButton}
          </div>
        )}
      </div>

      {/* ── Expanded Panel ──────────────────────────────────── */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-border/30 pt-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 items-end">
            
            {/* IMEI */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">IMEI / Seri No</label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="IMEI giriniz..."
                  value={localImei}
                  onChange={(e) => setLocalImei(e.target.value)}
                  className="pl-9 h-10 rounded-xl border-border/40 bg-background/60 font-mono text-sm"
                />
              </div>
            </div>

            {/* Status */}
            {!hideStatus && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Stok Durumu</label>
                <Select value={localStatus} onValueChange={setLocalStatus}>
                  <SelectTrigger className="h-10 rounded-xl border-border/40 bg-background/60 text-sm">
                    <SelectValue placeholder="Tümü" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tümü</SelectItem>
                    <SelectItem value="IN_STOCK">Stokta</SelectItem>
                    <SelectItem value="SOLD">Satıldı</SelectItem>
                    <SelectItem value="RETURNED">İade Edildi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Condition */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Kozmetik Durum</label>
              <Select value={localCondition} onValueChange={setLocalCondition}>
                <SelectTrigger className="h-10 rounded-xl border-border/40 bg-background/60 text-sm">
                  <SelectValue placeholder="Tümü" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="NEW">Sıfır</SelectItem>
                  <SelectItem value="USED">İkinci El</SelectItem>
                  <SelectItem value="DISPLAY">Teşhir</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Supplier (Searchable Dropdown) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Tedarikçi</label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="h-10 w-full justify-between rounded-xl border-border/40 bg-background/60 text-sm font-normal px-3">
                    <span className="truncate">{selectedSupplierLabel}</span>
                    <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)] p-0" align="start">
                  <div className="p-2 border-b border-border/40 sticky top-0 bg-popover z-10">
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                      <Input
                        placeholder="Tedarikçi ara..."
                        value={supplierSearch}
                        onChange={(e) => setSupplierSearch(e.target.value)}
                        className="h-8 pl-7 text-xs rounded-lg"
                        onKeyDown={(e) => e.stopPropagation()} // Prevent closing
                      />
                    </div>
                  </div>
                  <div className="max-h-60 overflow-y-auto p-1">
                    <DropdownMenuItem 
                      onSelect={() => { setLocalSupplierId('all'); setSupplierSearch(''); }}
                      className={cn("text-xs rounded-lg", localSupplierId === 'all' && "bg-accent")}
                    >
                      Tüm Tedarikçiler
                    </DropdownMenuItem>
                    {filteredSuppliers.map((s) => (
                      <DropdownMenuItem 
                        key={s.value} 
                        onSelect={() => { setLocalSupplierId(s.value); setSupplierSearch(''); }}
                        className={cn("text-xs rounded-lg", localSupplierId === s.value && "bg-accent")}
                      >
                        {s.label}
                      </DropdownMenuItem>
                    ))}
                    {filteredSuppliers.length === 0 && (
                      <div className="p-4 text-center text-xs text-muted-foreground italic">Sonuç bulunamadı</div>
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Battery Health Range */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Batarya Sağlığı (%)</label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <BatteryMedium className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="Min"
                    value={localMinBattery}
                    onChange={(e) => setLocalMinBattery(e.target.value)}
                    className="h-10 pl-7 rounded-xl border-border/40 bg-background/60 text-sm"
                  />
                </div>
                <span className="text-muted-foreground text-xs">—</span>
                <div className="relative flex-1">
                  <Input
                    type="number"
                    placeholder="Max"
                    value={localMaxBattery}
                    onChange={(e) => setLocalMaxBattery(e.target.value)}
                    className="h-10 rounded-xl border-border/40 bg-background/60 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <div className="flex-1 hidden xl:block" />
            <div className="lg:col-span-full xl:col-span-1 flex justify-end">
              <Button
                onClick={applyFilters}
                className="h-10 w-full xl:w-auto gap-2 rounded-xl shadow-lg shadow-primary/20 px-6 text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Search className="h-4 w-4" />
                Sonuçları Uygula
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
