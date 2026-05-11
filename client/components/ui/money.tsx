'use client';

import React, { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSettings } from '@/contexts/SettingsContext';

interface MoneyProps {
  amount: number | string;
  sub?: string | null;
  className?: string;
  valueClassName?: string;
  iconClassName?: string;
  specificRate?: string | number;
  hideUsd?: boolean;
  layout?: 'horizontal' | 'vertical';
  currency?: 'TL' | 'USD';
}

export function Money({ amount, sub, className, valueClassName, iconClassName, specificRate, hideUsd, layout = 'horizontal', currency = 'TL' }: MoneyProps) {
  const { isPrivacyMode, usdRate: globalUsdRate } = useSettings();
  const [mounted, setMounted] = useState(false);
  
  // Local override state (if global privacy is ON, you can still peek)
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const val = Number(amount);
  const usdRate = Number(specificRate || globalUsdRate);
  const isHidden = isPrivacyMode && !peek;
  const tlStr = isNaN(val) ? '₺0,00' : `₺${val.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
  const usdStr = isNaN(val) ? '$0.00' : `$${val.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  const showUsd = !isNaN(val) && usdRate > 1 && !hideUsd && currency === 'TL';

  return (
    <span className={cn("relative group/money inline-block", className)}>
      <span className={cn(
        "flex gap-1.5",
        layout === 'vertical' ? "flex-col items-start" : "items-center justify-between"
      )}>
        <span className={cn(
          valueClassName || "text-sm font-semibold tracking-normal",
          isHidden && "text-muted-foreground/50 tracking-[0.1em]",
          "tabular-nums"
        )}>
          {isHidden ? "••••••" : (
            <span className={cn(
              "flex gap-1.5",
              layout === 'vertical' ? "flex-col items-start" : "items-center"
            )}>
              <span>{currency === 'USD' ? usdStr : tlStr}</span>
              {currency === 'TL' && showUsd && (
                <>
                  {layout === 'horizontal' ? (
                    <>
                      <span className="text-muted-foreground/40 font-normal">/</span>
                      <span className="font-medium text-muted-foreground/80">
                        ${(val / usdRate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-medium text-muted-foreground/60 -mt-1 leading-none">
                      ≈ ${(val / usdRate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  )}
                </>
              )}
              {currency === 'USD' && usdRate > 1 && !hideUsd && (
                <>
                  {layout === 'horizontal' ? (
                    <>
                      <span className="text-muted-foreground/40 font-normal">/</span>
                      <span className="font-medium text-muted-foreground/80">
                        ₺{(val * usdRate).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-medium text-muted-foreground/60 -mt-1 leading-none">
                      ≈ ₺{(val * usdRate).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  )}
                </>
              )}
            </span>
          )}
        </span>
        
        {/* Sadece gizlilik modu açıksa göz ikonunu göster */}
        {isPrivacyMode && (
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn("h-5 w-5 shrink-0 text-muted-foreground hover:text-foreground", iconClassName)}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setPeek(!peek);
            }}
            title={peek ? "Gizle" : "Göster"}
          >
            {peek ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </Button>
        )}
      </span>
      
      {sub && (
        <span className={cn(
          "block text-[10px] font-medium mt-0.5",
          isHidden ? "text-muted-foreground/30 blur-[2px]" : "text-muted-foreground"
        )}>
          {isHidden ? "••••••••••" : sub}
        </span>
      )}
    </span>
  );
}
