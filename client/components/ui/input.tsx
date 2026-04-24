import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, value, onChange, ...props }: React.ComponentProps<"input">) {
  // type number ise ve value string ise başındaki sıfırları kaldır
  const processedValue = type === "number" && typeof value === "string"
    ? value.replace(/^0+(?!\.)/, "")  // "09" -> "9", "0.5" -> "0.5"
    : value;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (type === "number") {
      let newValue = e.target.value;
      // Baştaki sıfırları temizle (sadece sayı başındaki, ondalık kısmı bozma)
      if (newValue.startsWith("0") && newValue.length > 1 && !newValue.startsWith("0.")) {
        newValue = newValue.replace(/^0+/, "");
        e.target.value = newValue;
      }
    }
    onChange?.(e);
  };

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      value={processedValue}
      onChange={handleChange}
      {...props}
    />
  )
}

export { Input }