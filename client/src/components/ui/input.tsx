import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-field border border-line bg-rose-50 px-3.5 text-[15px] text-ink transition-colors placeholder:text-faint focus:border-blossom-400 focus:bg-paper focus:outline-none disabled:opacity-60 aria-[invalid=true]:border-danger";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input ref={ref} type={type} className={cn(fieldClass, "h-11", className)} {...props} />
  )
);
Input.displayName = "Input";

export { Input };
