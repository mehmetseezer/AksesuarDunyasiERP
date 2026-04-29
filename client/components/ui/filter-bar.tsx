'use client';

import { useState, useEffect } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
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

export interface FilterBarOption {
  value: string;
  label: string;
}

export interface FilterBarProps {
  // Search
  search?: string;
  onSearch?: (v: string) => void;
  searchPlaceholder?: string;

  // IMEI
  imei?: string;
  onImei?: (v: string) => void;

  // Single select (e.g. Employee / Supplier)
  selectLabel?: string;
  selectValue?: string;
  onSelect?: (v: string) => void;
  selectOptions?: FilterBarOption[];

  // Second select (e.g. Status)
  select2Label?: string;
  select2Value?: string;
  onSelect2?: (v: string) => void;
  select2Options?: FilterBarOption[];

  // Date range
  startDate?: string;
  onStartDate?: (v: string) => void;
  endDate?: string;
  onEndDate?: (v: string) => void;

  // Amount range
  minAmount?: string;
  onMinAmount?: (v: string) => void;
  maxAmount?: string;
  onMaxAmount?: (v: string) => void;

  // Active filter count badge
  activeFilterCount?: number;

  // Reset callback
  onReset?: () => void;

  // Custom action button (e.g. "İade Oluştur")
  actionButton?: React.ReactNode;

  className?: string;
}

export function FilterBar({
  search = '',
  onSearch,
  searchPlaceholder = 'Ara...',
  imei,
  onImei,
  selectLabel,
  selectValue,
  onSelect,
  selectOptions,
  select2Label,
  select2Value,
  onSelect2,
  select2Options,
  startDate = '',
  onStartDate,
  endDate = '',
  onEndDate,
  minAmount = '',
  onMinAmount,
  maxAmount = '',
  onMaxAmount,
  activeFilterCount = 0,
  onReset,
  actionButton,
  className,
}: FilterBarProps) {
  // Local temporary state – applied only when user clicks "Uygula"
  const [localSearch, setLocalSearch] = useState(search);
  const [localImei, setLocalImei] = useState(imei ?? '');
  const [localSelect, setLocalSelect] = useState(selectValue ?? 'all');
  const [localSelect2, setLocalSelect2] = useState(select2Value ?? 'all');
  const [localStart, setLocalStart] = useState(startDate);
  const [localEnd, setLocalEnd] = useState(endDate);
  const [localMin, setLocalMin] = useState(minAmount);
  const [localMax, setLocalMax] = useState(maxAmount);
  const [expanded, setExpanded] = useState(false);

  // Sync local state when parent resets
  useEffect(() => { setLocalSearch(search); }, [search]);
  useEffect(() => { setLocalImei(imei ?? ''); }, [imei]);
  useEffect(() => { setLocalSelect(selectValue ?? 'all'); }, [selectValue]);
  useEffect(() => { setLocalSelect2(select2Value ?? 'all'); }, [select2Value]);
  useEffect(() => { setLocalStart(startDate); }, [startDate]);
  useEffect(() => { setLocalEnd(endDate); }, [endDate]);
  useEffect(() => { setLocalMin(minAmount); }, [minAmount]);
  useEffect(() => { setLocalMax(maxAmount); }, [maxAmount]);

  // Search fires immediately (debounce is handled by usePagination)
  const handleSearchChange = (v: string) => {
    setLocalSearch(v);
    onSearch?.(v);
  };

  // Apply all buffered advanced filters
  const applyFilters = () => {
    onImei?.(localImei);
    onSelect?.(localSelect);
    onSelect2?.(localSelect2);
    onStartDate?.(localStart);
    onEndDate?.(localEnd);
    onMinAmount?.(localMin);
    onMaxAmount?.(localMax);
    setExpanded(false);
  };

  const handleReset = () => {
    setLocalSearch('');
    setLocalImei('');
    setLocalSelect('all');
    setLocalSelect2('all');
    setLocalStart('');
    setLocalEnd('');
    setLocalMin('');
    setLocalMax('');
    onSearch?.('');
    onReset?.();
    setExpanded(false);
  };

  const hasAdvanced = !!(onImei || onSelect || onSelect2 || onStartDate || onEndDate || onMinAmount || onMaxAmount);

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
      {/* ── Main row ─────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2 p-3">

        {/* Search */}
        {onSearch !== undefined && (
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder={searchPlaceholder}
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-8 h-9 rounded-xl border-border/40 bg-background/60 text-sm"
            />
            {localSearch && (
              <button
                onClick={() => handleSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1 hidden sm:block" />

        {/* Active filter badge */}
        {activeFilterCount > 0 && (
          <Badge variant="default" className="h-7 px-2.5 text-xs gap-1.5 rounded-lg animate-in zoom-in duration-200">
            <SlidersHorizontal className="h-3 w-3" />
            {activeFilterCount} filtre aktif
          </Badge>
        )}

        {/* Toggle advanced filters */}
        {hasAdvanced && (
          <Button
            variant="outline"
            size="sm"
            className={cn(
              'h-9 gap-2 rounded-xl border-border/40 text-sm transition-all duration-200',
              expanded && 'bg-primary/10 border-primary/30 text-primary'
            )}
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filtreler</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </Button>
        )}

        {/* Reset */}
        {onReset && activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9 gap-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 text-sm"
            onClick={handleReset}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Temizle</span>
          </Button>
        )}

        {/* Custom action button slot */}
        {actionButton}
      </div>

      {/* ── Advanced filters panel ──────────────────────────── */}
      {hasAdvanced && expanded && (
        <div className="px-3 pb-3 border-t border-border/30 pt-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-wrap gap-3 items-end">

            {/* IMEI */}
            {onImei && (
              <div className="flex flex-col gap-1 min-w-[160px]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-0.5">IMEI</label>
                <Input
                  placeholder="IMEI numarası..."
                  value={localImei}
                  onChange={(e) => setLocalImei(e.target.value)}
                  className="h-9 rounded-xl border-border/40 bg-background/60 font-mono text-sm"
                />
              </div>
            )}

            {/* Select 1 */}
            {onSelect && selectOptions && (
              <div className="flex flex-col gap-1 min-w-[160px]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-0.5">
                  {selectLabel ?? 'Filtre'}
                </label>
                <Select value={localSelect} onValueChange={setLocalSelect}>
                  <SelectTrigger className="h-9 rounded-xl border-border/40 bg-background/60 text-sm">
                    <SelectValue placeholder={`Tüm ${selectLabel ?? ''}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tümü</SelectItem>
                    {selectOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Select 2 */}
            {onSelect2 && select2Options && (
              <div className="flex flex-col gap-1 min-w-[160px]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-0.5">
                  {select2Label ?? 'Filtre 2'}
                </label>
                <Select value={localSelect2} onValueChange={setLocalSelect2}>
                  <SelectTrigger className="h-9 rounded-xl border-border/40 bg-background/60 text-sm">
                    <SelectValue placeholder={`Tüm ${select2Label ?? ''}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tümü</SelectItem>
                    {select2Options.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Date range */}
            {(onStartDate || onEndDate) && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-0.5">Tarih Aralığı</label>
                <div className="flex items-center gap-2">
                  <Input
                    type="date"
                    value={localStart}
                    onChange={(e) => setLocalStart(e.target.value)}
                    className="h-9 w-36 rounded-xl border-border/40 bg-background/60 text-sm"
                  />
                  <span className="text-muted-foreground text-xs">—</span>
                  <Input
                    type="date"
                    value={localEnd}
                    onChange={(e) => setLocalEnd(e.target.value)}
                    className="h-9 w-36 rounded-xl border-border/40 bg-background/60 text-sm"
                  />
                </div>
              </div>
            )}

            {/* Amount range */}
            {(onMinAmount || onMaxAmount) && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-0.5">Tutar Aralığı (₺)</label>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-bold">₺</span>
                    <Input
                      type="number"
                      placeholder="Min"
                      value={localMin}
                      onChange={(e) => setLocalMin(e.target.value)}
                      className="h-9 w-24 pl-6 rounded-xl border-border/40 bg-background/60 text-sm"
                    />
                  </div>
                  <span className="text-muted-foreground text-xs">—</span>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-bold">₺</span>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={localMax}
                      onChange={(e) => setLocalMax(e.target.value)}
                      className="h-9 w-24 pl-6 rounded-xl border-border/40 bg-background/60 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Spacer + Apply button */}
            <div className="flex-1 hidden sm:block" />
            <Button
              onClick={applyFilters}
              size="sm"
              className="h-9 gap-2 rounded-xl shadow-sm shadow-primary/20 px-5 text-sm font-semibold"
            >
              <Search className="h-3.5 w-3.5" />
              Sonuçları Göster
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
