import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, value, onChange, onFocus, ...props }: React.ComponentProps<"input">) {
  // type number ise ve value string ise baştaki gereksiz sıfırları kaldır ama tek başına 0'ı bırak
  const processedValue = type === "number" && typeof value === "string"
    ? value.replace(/^0+(?=\d)/, "")  // "09" -> "9", "0.5" -> "0.5", "0" -> "0"
    : value;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (type === "number") {
      let newValue = e.target.value;
      // Sadece sayı başındaki sıfırları temizle, ondalık kısmı ve tek 0'ı bozma
      if (newValue.length > 1 && newValue.startsWith("0") && !newValue.startsWith("0.")) {
        newValue = newValue.replace(/^0+(?=\d)/, "");
        e.target.value = newValue;
      }
    }
    onChange?.(e);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (type === "number" || props.placeholder?.includes("₺") || props.placeholder?.includes("0")) {
      e.target.select();
    }
    onFocus?.(e);
  };

  return (
    <input
      type={type}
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
      value={processedValue}
      onChange={handleChange}
      onFocus={handleFocus}
      {...props}
    />
  )
}

export { Input }