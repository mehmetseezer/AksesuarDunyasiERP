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
}

export function Money({ amount, sub, className, valueClassName, iconClassName, specificRate }: MoneyProps) {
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
  
  const isHidden = isPrivacyMode && !peek;

  return (
    <span className={cn("relative group/money inline-block", className)}>
      <span className="flex items-center justify-between gap-1.5">
        <span className={cn(
          valueClassName || "text-sm font-semibold tracking-normal",
          isHidden && "text-muted-foreground/50 tracking-[0.1em]"
        )}>
          {isHidden ? "••••••" : (
            <span className="flex items-center gap-1.5">
              <span>{tlStr}</span>
              {!isNaN(val) && usdRate > 0 && (
                <>
                  <span className="text-muted-foreground/40 font-normal">/</span>
                  <span>
                    ${(val / usdRate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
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
