import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, value, onChange, onFocus, ...props }: React.ComponentProps<"input">) {
  // Görünür değeri formatla (1000 -> 1.000)
  const formatDisplay = (val: string | number | readonly string[] | undefined): string => {
    if (val === undefined || val === null) return "";
    const s = String(val);
    if (type !== "number" || s === "") return s;
    
    // Ondalık kısmı ayır
    const [intPart, decimalPart] = s.split(".");
    // Tam sayı kısmına nokta ekle
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return decimalPart !== undefined ? `${formattedInt},${decimalPart}` : formattedInt;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (type === "number") {
      let rawValue = e.target.value.replace(/\./g, "").replace(/,/g, ".");
      
      // Geçersiz karakterleri temizle (Sadece rakam ve bir tane nokta)
      if (isNaN(Number(rawValue)) && rawValue !== "" && rawValue !== "-") {
        return;
      }

      // Baştaki gereksiz sıfırları temizle
      if (rawValue.length > 1 && rawValue.startsWith("0") && !rawValue.startsWith("0.")) {
        rawValue = rawValue.replace(/^0+(?=\d)/, "");
      }

      // Orijinal onChange'e "raw" halini gönder (1234.56 gibi)
      const syntheticEvent = {
        ...e,
        target: {
          ...e.target,
          value: rawValue,
        },
      } as React.ChangeEvent<HTMLInputElement>;
      
      onChange?.(syntheticEvent);
    } else {
      onChange?.(e);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (type === "number" || props.placeholder?.includes("₺") || props.placeholder?.includes("0")) {
      e.target.select();
    }
    onFocus?.(e);
  };

  return (
    <input
      type={type === "number" ? "text" : type} // Binlik ayracı için text'e çeviriyoruz
      inputMode={type === "number" ? "decimal" : undefined}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-xl border border-input/60 bg-background/50 px-3 py-2 text-base shadow-sm transition-all outline-none",
        "placeholder:text-muted-foreground/60",
        "focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/10",
        "md:text-sm dark:bg-input/20",
        className
      )}
      value={formatDisplay(value)}
      onChange={handleChange}
      onFocus={handleFocus}
      {...props}
    />
  )
}

export { Input }