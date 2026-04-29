import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, value, onChange, onFocus, ...props }, ref) => {
    // Görünür değeri formatla (1000 -> 1.000)
    const formatDisplay = (val: string | number | readonly string[] | undefined): string => {
      if (val === undefined || val === null) return "";
      const s = String(val);
      if (type !== "number" || s === "") return s;
      
      const [intPart, decimalPart] = s.split(".");
      const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return decimalPart !== undefined ? `${formattedInt},${decimalPart}` : formattedInt;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (type === "number") {
        let rawValue = e.target.value.replace(/\./g, "").replace(/,/g, ".");
        if (isNaN(Number(rawValue)) && rawValue !== "" && rawValue !== "-") return;
        if (rawValue.length > 1 && rawValue.startsWith("0") && !rawValue.startsWith("0.")) {
          rawValue = rawValue.replace(/^0+(?=\d)/, "");
        }
        const syntheticEvent = {
          ...e,
          target: { ...e.target, value: rawValue },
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

    const isControlled = value !== undefined;

    return (
      <input
        type={type === "number" ? "text" : type}
        inputMode={type === "number" ? "decimal" : undefined}
        ref={ref}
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
        value={isControlled ? formatDisplay(value) : undefined}
        onChange={handleChange}
        onFocus={handleFocus}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input }